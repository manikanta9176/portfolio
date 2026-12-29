import * as T from "three";
import type { Habitat } from "../lib/habitat";
import type { Climate } from "../lib/weather";
import { clouds } from "../lib/sky";
import type { Builder } from "./build";

// Keep seasonal colour and wind on the GPU, including for the combined
// vegetation meshes. Vertical UV gives a bend weight of zero at the roots.
export function landscape(b: Builder) {
  const climate = { value: new T.Vector4() },
    air = { value: new T.Vector4() };
  for (const id of ["#92b75a", "pine", "vine", "bush", "grass", "path", "slate", "stone"]) {
    const tree = ["#92b75a", "pine", "vine", "bush"].includes(id);
    const material = b.material(id);
    material.customProgramCacheKey = () => id;
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { garden: climate, breeze: air });
      const head = "uniform vec4 garden,breeze; varying vec3 site; varying float exposure;\n";
      shader.vertexShader =
        head +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          `
      #include <begin_vertex>
      site=position;
      exposure=max(0.,normal.y);
      ${
        tree
          ? `
        float pulse=sin(breeze.x*2.5-position.x*.67+position.z*.43);
        float gust=breeze.y*(.46+.36*pulse+.18*sin(breeze.x*5.4+position.z));
        transformed.z+=uv.y*uv.y*breeze.z*(.05+.025*pulse);
        transformed.x+=uv.y*uv.y*gust*${id === "pine" || id === "#92b75a" ? ".24" : id === "vine" ? ".042" : ".077"};
      `
          : ""
      }
     `,
        );
      shader.fragmentShader =
        head +
        shader.fragmentShader.replace(
          "#include <map_fragment>",
          `
      #include <map_fragment>
      vec3 plantColor=diffuseColor.rgb;
      float luma=dot(plantColor,vec3(.21,.71,.08));
      float patchiness=.5+.25*sin(site.x*5.+site.z*3.)+.25*sin(site.y*17.+site.x*2.);
      ${
        tree
          ? `
        float leaf=smoothstep(-.018,.02,plantColor.g-plantColor.r);
        vec3 amber=mix(vec3(2.7,.28,.042),vec3(2.35,1.08,.09),patchiness);
        plantColor=mix(plantColor,amber*(luma+.042),garden.x*leaf*${id === "pine" ? ".27" : "1."});
        plantColor=mix(plantColor,vec3(1.,.42,.61),garden.y*patchiness*smoothstep(.14,.38,luma)*${id === "pine" ? "0." : "1."});
        float snowMask=smoothstep(.07,.35,luma+.16*patchiness)*.94;
      `
          : `
        float snowMask=smoothstep(.11,.64,exposure)*(.73+.27*patchiness);
        ${id === "grass" ? "plantColor=mix(plantColor,vec3(1.8,.79,.22)*luma,max(.77*garden.x,breeze.w));" : ""}
        ${id === "stone" ? "if(site.y<4. && site.z<0. && site.z>-10. && abs(site.x)<10.)snowMask=0.;" : ""}
      `
      }
      plantColor*=1.-.27*garden.w;
      diffuseColor.rgb=mix(plantColor,vec3(.72,.86,1.)*(.87+.25*luma),garden.z*snowMask);
     `,
        );
    };
  }
  const flock = wingMesh(b.scene);
  const leaves = new T.InstancedMesh(
    new T.PlaneGeometry(0.104, 0.054),
    new T.MeshLambertMaterial({ side: T.DoubleSide }),
    110,
  );
  const leaf = new T.Object3D(),
    petal = new T.Color("#ffb9da"),
    amber = new T.Color("#ec7624");
  leaves.frustumCulled = false;
  b.scene.add(leaves);
  const banks = clouds().map((image, i) => {
    const map = new T.CanvasTexture(image);
    map.colorSpace = T.SRGBColorSpace;
    const cloud = new T.Sprite(new T.SpriteMaterial({ map, depthWrite: false, fog: false }));
    cloud.scale.set(32 + i * 5, 10 + i * 1.6, 1);
    b.scene.add(cloud);
    return cloud;
  });
  return (h: Habitat, c: Climate, indoors: boolean) => {
    const { wet, snow } = h.water;
    climate.value.set(h.autumn, h.blossom, snow, wet);
    air.value.set(
      h.time,
      h.wind,
      h.depthWind,
      Math.max(0, Math.min(1, (c.temperature - 29) / 9)) * (1 - wet),
    );
    flock(h);
    banks.forEach((bank, i) => {
      const a = i * 2.4 + h.drift * (0.008 + i * 0.001);
      bank.position.set(58 * Math.sin(a), 13 + (i % 3) * 6, 58 * Math.cos(a));
      bank.material.opacity = (0.14 + c.cloud * 0.65) * (c.phase === "night" ? 0.29 : 1);
      bank.material.color.set(
        c.sky === "storm" ? "#647088" : c.phase === "sunset" ? "#ffbb86" : "#ffffff",
      );
    });
    leaves.visible = !indoors && snow < 0.19 && h.leaves.length > 0;
    if (!leaves.visible) return;
    leaves.count = h.leaves.length;
    for (const [i, a] of h.leaves.entries()) {
      leaf.position.set(a.x, a.y, a.z);
      leaf.rotation.set(
        a.landed ? -Math.PI / 2 : a.turn,
        a.landed ? 0 : a.turn * 0.83,
        a.turn * 1.2,
      );
      leaf.scale.setScalar(a.size * Math.min(1, 4 * a.fade));
      leaf.updateMatrix();
      leaves.setMatrixAt(i, leaf.matrix);
      leaves.setColorAt(i, a.petal ? petal : amber);
    }
    if (leaves.instanceColor) leaves.instanceColor.needsUpdate = true;
    leaves.instanceMatrix.needsUpdate = true;
  };
}

// One dynamic mesh for the entire flock. Each wing hinges at the shoulder
// and the tip trails its elbow as the bird banks into a turn.
function wingMesh(scene: T.Scene) {
  const geo = new T.BufferGeometry(),
    vertices = new Float32Array(8 * 10 * 9);
  const positions = new T.BufferAttribute(vertices, 3).setUsage(T.DynamicDrawUsage);
  geo.setAttribute("position", positions);
  const mesh = new T.Mesh(
    geo,
    new T.MeshLambertMaterial({ color: "#364052", side: T.DoubleSide, flatShading: true }),
  );
  mesh.frustumCulled = false;
  scene.add(mesh);
  return (h: Habitat) => {
    let k = 0;
    for (const a of h.birds) {
      const yaw = Math.atan2(a.vx, a.vz),
        cs = Math.cos(yaw),
        sn = Math.sin(yaw);
      const bank = Math.sin(a.bank),
        flat = Math.cos(a.bank);
      function pt(x: number, y: number, z: number) {
        x *= 1 - 0.87 * a.fold;
        y *= 1 - 0.93 * a.fold;
        const side = x * flat - y * bank;
        vertices[k++] = a.x + side * cs + z * sn;
        vertices[k++] = a.y + x * bank + y * flat;
        vertices[k++] = a.z - side * sn + z * cs;
      }
      const lift = 0.035 + 0.13 * Math.sin(a.flap) * (1 - a.glide);
      const tip = 0.06 + 0.31 * Math.sin(a.flap - 0.59) * (1 - a.glide);
      for (const s of [-1, 1]) {
        pt(0, 0.05, 0.29);
        pt(0.068 * s, 0, -0.04);
        pt(0, -0.045, -0.26);
        pt(0, 0, -0.11);
        pt(s * 0.11, 0.036, -0.37);
        pt(0, 0.01, -0.29);
        pt(0, 0, 0.11);
        pt(s * 0.27, lift, 0.052);
        pt(0, 0, -0.13);
        pt(0, 0, -0.13);
        pt(s * 0.27, lift, 0.052);
        pt(s * 0.28, lift, -0.1);
        pt(s * 0.28, lift, -0.1);
        pt(s * 0.27, lift, 0.052);
        pt(s * 0.58, tip, -0.18);
      }
    }
    geo.setDrawRange(0, k / 3);
    positions.needsUpdate = true;
  };
}
