import * as T from "three";
import { useEffect, useRef, useState } from "react";

function kit(invalidate: () => void) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(38, 1, 0.08, 250);
  const cube = new T.BoxGeometry(),
    orb = new T.SphereGeometry(0.5, 16, 12),
    tube = new T.CylinderGeometry(0.5, 0.5, 1, 24);
  const palette = new Map<string, T.Material>();
  function material(color: string) {
    let m = palette.get(color);
    if (!m) {
      m = color.startsWith("!")
        ? new T.MeshBasicMaterial({ color: color.slice(1) })
        : new T.MeshStandardMaterial({ color, roughness: 0.73 });
      palette.set(color, m);
    }
    return m;
  }
  function add(
    geometry: T.BufferGeometry,
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    parent: T.Object3D = scene,
  ) {
    const m = new T.Mesh(geometry, material(color));
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    m.castShadow = !color.startsWith("!");
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  function box(...args: Parameters<typeof add> extends [unknown, ...infer Rest] ? Rest : never) {
    return add(cube, ...args);
  }
  function ball(...args: Parameters<typeof box>) {
    return add(orb, ...args);
  }
  function disk(...args: Parameters<typeof box>) {
    return add(tube, ...args);
  }
  // Batch repeated static geometry by material. Animated objects live outside the batch.
  function batch(group: T.Group) {
    group.updateMatrixWorld(true);
    const batches = new Map<string, T.Mesh[]>();
    group.traverse((obj) => {
      if (!(obj instanceof T.Mesh)) return;
      const id = obj.material.uuid + obj.geometry.uuid;
      if (!batches.has(id)) batches.set(id, []);
      batches.get(id)!.push(obj);
    });
    for (const meshes of batches.values()) {
      const first = meshes[0],
        instances = new T.InstancedMesh(first.geometry, first.material, meshes.length);
      meshes.forEach((m, i) => instances.setMatrixAt(i, m.matrixWorld));
      instances.castShadow = first.castShadow;
      instances.receiveShadow = true;
      scene.add(instances);
    }
  }
  return { box, ball, disk, batch, scene, camera, invalidate };
}
export type Kit = ReturnType<typeof kit>;
export type Tick = { w: number; h: number; dt: number; t: number };
type Frame<S> = (state: S, time: Tick) => void;
export function useStage<S extends { paused: boolean }>(
  build: (tools: Kit) => Frame<S>,
  state: S,
  shadows = true,
) {
  const host = useRef<HTMLDivElement>(null);
  const [failed, fail] = useState(false);
  const latest = useRef(state);
  useEffect(() => {
    latest.current = state;
  });
  useEffect(() => {
    const node = host.current!;
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
    if (!gl) {
      const f = requestAnimationFrame(() => fail(true));
      return () => cancelAnimationFrame(f);
    }
    const renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true });
    renderer.shadowMap.enabled = shadows;
    renderer.shadowMap.type = T.PCFShadowMap;
    node.prepend(canvas);
    let w = 1,
      h = 1,
      last = 0,
      frame = 0,
      t = 0,
      dirty = true,
      previous: S | undefined;
    const tools = kit(() => {
        dirty = true;
      }),
      update = build(tools);
    const size = () => {
      w = node.clientWidth || 1;
      h = node.clientHeight || 1;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65, 1800 / Math.max(w, h)));
      renderer.setSize(w, h, false);
      tools.camera.aspect = w / h;
      tools.camera.updateProjectionMatrix();
      dirty = true;
    };
    const resize = new ResizeObserver(size);
    resize.observe(node);
    size();
    function render(now: number) {
      frame = requestAnimationFrame(render);
      if (now - last < 24) return;
      const s = latest.current;
      if (!dirty && s.paused && s === previous) return;
      const dt = s.paused ? 0 : Math.min(0.06, (now - last) / 1000);
      previous = s;
      dirty = false;
      t += dt;
      last = now;
      update(s, { w, h, dt, t });
      renderer.render(tools.scene, tools.camera);
    }
    frame = requestAnimationFrame(render);
    return () => {
      resize.disconnect();
      cancelAnimationFrame(frame);
      const disposed = new Set<T.Material>();
      tools.scene.traverse((o) => {
        if (o instanceof T.Mesh || o instanceof T.Points || o instanceof T.Sprite) {
          o.geometry.dispose();
          if (!disposed.has(o.material)) {
            o.material.map?.dispose();
            o.material.dispose();
            disposed.add(o.material);
          }
          if (o instanceof T.InstancedMesh) o.dispose();
        }
        if (o instanceof T.DirectionalLight) o.shadow.dispose();
      });
      renderer.dispose();
      canvas.remove();
    };
  }, [build, shadows]);
  return { host, failed };
}
