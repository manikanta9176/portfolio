import * as T from "three";
import { pond, type Habitat } from "../lib/habitat";
import type { Builder } from "./build";
import type { Climate } from "../lib/weather";

// A raised stone spring feeds the pond. The waterline moves independently
// of the rim so the exposed band of stone records the changing level.
export function spring(b: Builder) {
  const { x, z } = pond;
  const { scene, post, box, mesh, objects } = b;
  const r = 2.33;
  objects.push([x, z, 5, 5]);
  for (let i = 0; i < 42; i++) {
    const angle = (i * Math.PI) / 21;
    const px = x + r * Math.sin(angle),
      pz = z + r * Math.cos(angle);
    box("stone", px, 0.285, pz, 0.36, 0.57, 0.27).rotation.y = angle;
    box("stone", px, 0.59, pz, 0.36, 0.095, 0.33).rotation.y = angle;
    if (i % 4 === 0 || i % 7 === 0) {
      for (let j = 0; j < 7; j++) {
        const reed = post(
          j % 2 ? "#687437" : "#a19c47",
          px + 0.21 * Math.sin(angle) + 0.105 * Math.sin(j),
          0.33,
          pz + 0.21 * Math.cos(angle) + 0.1 * Math.cos(j),
          0.029,
          0.62 + 0.25 * Math.cos(i + j),
          0.001,
        );
        reed.rotation.z = 0.42 * Math.cos(13 * i + j);
        reed.rotation.x = 0.31 * Math.sin(i + j);
      }
    }
  }
  for (let i = -3; i <= 3; i++) {
    const h = 1.76 - 0.12 * i * i;
    const rock = mesh(
      new T.DodecahedronGeometry(1),
      "stone",
      x + i * 0.47,
      h * 0.44,
      z - 2.1 + 0.06 * i * i,
    );
    rock.scale.set(0.59, h * 0.64, 0.57);
    rock.rotation.y = i;
  }
  box("bark", x, 1.4, z - 1.7, 1.29, 0.18, 0.74);
  box("#243439", x, 1.52, z - 1.59, 1.08, 0.15, 0.5);
  for (const s of [-1, 1]) box("stone", x + s * 0.61, 1.59, z - 1.71, 0.18, 0.27, 0.76);
  const uniforms = {
    t: { value: 0 },
    flow: { value: 0 },
    ice: { value: 0 },
    light: { value: 1 },
    rain: { value: 0 },
    wind: { value: 0 },
  };
  const shared = `
    uniform float t,flow,ice,light,rain,wind;
    varying vec2 st;
    float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
    float noise(vec2 p){
      vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
    }
 `;
  const surface = new T.Mesh(
    new T.CircleGeometry(2.26, 72),
    new T.ShaderMaterial({
      uniforms,
      vertexShader: `varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:
        shared +
        `
    float rings(vec2 p){
      vec2 tile=floor(p);
      float a=fract(t*1.36+hash(tile));
      float d=length(fract(p)-.5)-a*.46;
      return (1.-smoothstep(.0,.055,abs(d)))*(1.-a);
    }
    void main(){
      vec2 p=st*2.-1.;
      vec2 spring=p-vec2(0.,.42);
      float d=length(spring);
      float ridge=sin(d*42.-t*6.);
      float wave=noise(p*vec2(9.,42.)+vec2(-wind*t,t*1.52));
      float eddy=noise(p*vec2(29.,76.)+vec2(t,-t*3.));
      float ripple=.59*wave+.26*eddy+.19*noise(12.*p+t*.45)+.08*ridge*min(flow,1.);
      vec2 reflected=vec2(p.x+(ripple-.55)*.095,p.y+wave*.12);
      float window=1.-smoothstep(.013,.046,abs(reflected.x-.54));
      float wall=smoothstep(-.64,-.24,reflected.x);
      vec3 col=mix(vec3(.032,.185,.225),vec3(.11,.53,.53),clamp(.4*ripple+length(p)*.6,0.,1.));
      float sky=smoothstep(.4,.89,ripple+.10*p.y);
      vec3 mirror=mix(vec3(.52,.76,.92),vec3(.39,.34,.25),wall);
      mirror+=vec3(.86,.46,.13)*window*(.45+wave)*smoothstep(-.38,.28,p.y);
      col=mix(col,mirror,sky*.74);
      float foam=(1.-smoothstep(.025,.21+.045*flow,length(spring*vec2(.77,1.))+eddy*.086))*min(1.,.19+flow);
      col+=vec3(.76,.82,.79)*(foam+.48*smoothstep(.81,.98,ripple)+rain*(rings(p*7.)+rings(p*9.+12.))*.44);
      col*=1.-smoothstep(.88,1.,length(p))*.58;
      float frost=smoothstep(.03,.35,ice*1.62+noise(p*9.)*.26+length(p)*.46-.71);
      col=mix(col,vec3(.62,.79,.87)+.15*noise(p*31.),frost);
      gl_FragColor=vec4(col*light,1.);
    }
 `,
    }),
  );
  surface.rotation.x = -Math.PI / 2;
  surface.position.set(x, 0.28, z);
  const fall = new T.Mesh(
    new T.PlaneGeometry(1, 1, 12, 28),
    new T.ShaderMaterial({
      uniforms,
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
      vertexShader: `
   varying vec2 st;
   void main(){
     st=uv;vec3 p=position;
     float a=1.-uv.y;
     p.y=.5-a*a;
     p.z+=.46*a+.018*sin(uv.x*24.)*a;
     p.x*=1.+.12*a;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
      fragmentShader:
        shared +
        `
   void main(){
     vec2 p=vec2(st.x*28.+.22*sin(st.y*7.+t*3.),st.y*3.+t*(2.9+.97*flow));
     float v=.66*noise(p)+.34*noise(p*vec2(2.2,1.45));
     float edge=smoothstep(0.,.09,min(st.x,1.-st.x)+.14*(v-.6));
     vec3 c=mix(vec3(.18,.42,.47),vec3(.98,1.,1.),smoothstep(.08,.81,v));
     gl_FragColor=vec4(c*light,edge*(.48+.52*v));
   }
 `,
    }),
  );
  fall.position.set(x, 0, z - 1.35);
  scene.add(surface, fall);
  return (h: Habitat, c: Climate) => {
    uniforms.t.value = h.time;
    uniforms.light.value =
      c.phase === "night" ? 0.46 : c.sky === "storm" ? 0.58 : c.phase === "sunset" ? 0.8 : 1;
    uniforms.wind.value = h.wind;
    uniforms.rain.value =
      Math.min(1, c.precipitation * 0.49) * Number(c.sky === "rain" || c.sky === "storm");
    uniforms.ice.value = h.water.ice;
    uniforms.flow.value = h.flow;
    const y = 0.074 + h.water.level * 0.48;
    surface.position.y = y;
    fall.position.y = (y + 1.58) * 0.5;
    fall.scale.set(Math.min(1.04, 0.065 + h.flow * 0.86), 1.62 - y, 1);
  };
}
