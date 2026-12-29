import * as T from "three";
import type { Builder } from "./build";

const skin = "#b66e4d",
  hair = "#211918",
  shirt = "#36868b",
  jeans = "#213143",
  sole = "#ebdcc0";
export function resident(b: Builder) {
  const { group, ball, post } = b;
  const body = group(0, 0, -5);
  const hips = group(0, 0.91, 0, body);
  const torso = group(0, 0, 0, hips);
  post(shirt, 0, 0.269, 0, 0.194, 0.485, 0.249, torso, 32).scale.z = 0.615;
  ball(shirt, 0, 0.49, 0, 0.494, 0.178, 0.273, torso);
  post("#185962", 0, 0.54, 0, 0.109, 0.04, 0.11, torso);
  post(skin, 0, 0.581, 0, 0.073, 0.12, 0.068, torso);
  ball(jeans, 0, 0.023, 0, 0.379, 0.202, 0.234, hips);
  const head = group(0, 0.739, 0.016, torso);
  const face = ball(skin, 0, 0.001, 0, 0.263, 0.335, 0.269, head);
  const shape = face.geometry.attributes.position;
  for (let i = 0; i < shape.count; i++) {
    const y = shape.getY(i);
    if (y < 0) shape.setX(i, shape.getX(i) * (1 + y * 0.37));
  }
  face.geometry.computeVertexNormals();
  ball(hair, 0, 0.047, -0.052, 0.284, 0.306, 0.244, head);
  for (let i = 0; i < 8; i++) {
    const lock = ball(
      hair,
      -0.111 + 0.032 * i,
      0.124 + 0.02 * Math.sin(i * 0.75),
      0.066,
      0.094,
      0.142,
      0.112,
      head,
    );
    lock.rotation.z = 0.65 - i * 0.024;
  }
  ball(skin, 0, -0.021, 0.131, 0.038, 0.044, 0.039, head);
  const smile = ball("#5e2f2a", 0, -0.066, 0.123, 0.079, 0.013, 0.015, head);
  const teeth = ball("#fff4dd", 0, -0.064, 0.129, 0.06, 0.009, 0.009, head);
  const limbs = [-1, 1].map((s) => {
    ball(skin, s * 0.124, -0.012, 0, 0.036, 0.072, 0.054, head);
    const eye = group(s * 0.052, 0.012, 0.122, head);
    ball("#fff0dc", 0, 0, 0, 0.049, 0.028, 0.017, eye);
    ball(hair, 0, 0, 0.008, 0.023, 0.025, 0.012, eye);
    ball("#ffffff", 0.004, 0.004, 0.015, 0.006, 0.006, 0.004, eye);
    ball(hair, s * 0.052, 0.045, 0.121, 0.063, 0.012, 0.014, head).rotation.z = -s * 0.12;
    const thigh = group(s * 0.091, 0, 0, hips);
    post(jeans, 0, -0.194, 0, 0.071, 0.417, 0.091, thigh);
    const knee = group(0, -0.403, 0, thigh);
    ball(jeans, 0, 0, 0, 0.145, 0.146, 0.145, knee);
    post(jeans, 0, -0.203, 0, 0.053, 0.405, 0.072, knee);
    const foot = group(0, -0.419, 0.026, knee);
    ball("#302520", 0, -0.016, 0.012, 0.139, 0.137, 0.258, foot);
    ball(sole, 0, -0.062, 0.013, 0.142, 0.06, 0.264, foot);
    const arm = group(s * 0.223, 0.46, 0, torso);
    ball(shirt, 0, 0, 0, 0.165, 0.176, 0.157, arm);
    post(shirt, 0, -0.123, 0, 0.067, 0.241, 0.083, arm);
    post("#246669", 0, -0.24, 0, 0.071, 0.042, 0.071, arm);
    const elbow = group(0, -0.272, 0, arm);
    ball(skin, 0, 0, 0, 0.119, 0.124, 0.118, elbow);
    post(skin, 0, -0.142, 0, 0.038, 0.292, 0.061, elbow);
    if (s > 0) post("#202d31", 0, -0.252, 0, 0.046, 0.036, 0.046, elbow);
    ball(skin, 0, -0.344, 0.012, 0.076, 0.156, 0.096, elbow);
    ball(skin, -s * 0.029, -0.323, 0.042, 0.042, 0.067, 0.054, elbow);
    return { s, arm, elbow, thigh, knee, foot, eye };
  });
  const shade = b.mesh(new T.CircleGeometry(0.37, 28), "#19100d", 0, 0.035, 0, body);
  shade.rotation.x = -Math.PI / 2;
  shade.material.transparent = true;
  shade.material.opacity = 0.37;
  shade.scale.y = 0.64;
  let cycle = 0;
  function pose(t: number, dist: number, motion: number, wave: number, voice: number) {
    cycle += dist * 5.45;
    const stride = Math.sin(cycle) * motion;
    hips.position.y = 0.91 + Math.cos(cycle * 2) * motion * 0.023;
    torso.rotation.y = -stride * 0.105;
    torso.scale.y = 1 + 0.009 * Math.sin(2.8 * t);
    head.rotation.y = 0.081 * Math.sin(1.54 * t) - torso.rotation.y * 0.6;
    head.rotation.x = 0.046 * Math.sin(3.1 * t) + voice * 0.06;
    smile.scale.y = 0.015 + voice * 0.035;
    teeth.position.y = -0.064 + voice * 0.005;
    for (const { s, arm, elbow, thigh, knee, foot, eye } of limbs) {
      const step = stride * s,
        hello = s === -1 ? wave : 0;
      thigh.rotation.x = -step * 0.365 - 0.08 * motion;
      knee.rotation.x = 0.07 + Math.max(0, -Math.cos(cycle) * s) * motion * 0.58;
      foot.rotation.x = -(thigh.rotation.x + knee.rotation.x) * 0.78;
      arm.rotation.x = step * 0.35 - 0.05 - hello * 0.6;
      arm.rotation.z = s * (0.14 + hello * 1.03);
      elbow.rotation.x = -0.18 - hello * 1.54;
      elbow.rotation.z = s * hello * (0.66 + 0.35 * Math.sin(t * 11));
      eye.scale.y = t % 4.1 < 0.128 ? 0.06 : 1;
    }
  }
  return { body, pose };
}
