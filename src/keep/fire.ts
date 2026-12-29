import * as T from "three";

// Two layers of rising turbulence break the flame tips apart. The hearth light
// illuminates the masonry independently of this small, transparent flame bed.
export function flames() {
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { time: { value: 0 } },
    vertexShader: `
 varying vec2 coord;
 void main(){coord=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}
 `,
    fragmentShader: `
 varying vec2 coord;
 uniform float time;
 float hash(vec2 p){
   vec3 v=fract(vec3(p.xyx)*.1031);
   v+=dot(v,v.yzx+33.33);
   return fract((v.x+v.y)*v.z);
 }
 float noise(vec2 v){
   vec2 p=floor(v), f=fract(v);
   f=f*f*(3.-2.*f);
   return mix(mix(hash(p),hash(p+vec2(1.,0.)),f.x),
     mix(hash(p+vec2(0.,1.)),hash(p+1.),f.x),f.y);
 }
 void main(){
   vec2 p=vec2(coord.x*10.,coord.y*3.-time*3.3);
   p.x+=1.4*coord.y*(noise(p*.65)-.5);
   float fuel=.6*noise(p)+.27*noise(2.2*p)+.13*noise(4.6*p);
   float v=fuel+.22-coord.y*.93-pow(abs(2.*coord.x-1.),3.)*.88;
   vec3 c=mix(vec3(.98,.14,.01),vec3(1.,.67,.08),smoothstep(.06,.38,v));
   c=mix(c,vec3(1.,.98,.74),smoothstep(.34,.72,v));
   gl_FragColor=vec4(c,smoothstep(.0,.22,v)*smoothstep(0.,.14,coord.y)*(1.-smoothstep(.84,1.,coord.y)));
 }
 `,
  });
  const plane = new T.Mesh(new T.PlaneGeometry(2.21, 1.22), material);
  plane.position.set(0, 0.7, -8.49);
  return plane;
}
