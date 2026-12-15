import * as T from 'three'
import {random} from './plan.js'
export function motes(uniforms){
 const g=new T.BufferGeometry(),r=random(381)
 const p=new Float32Array(4200*3)
 for(let i=0;i<p.length;i+=3){p[i]=r()*19-9.5;p[i+1]=r()*9;p[i+2]=r()*31-15.5}
 g.setAttribute('position',new T.BufferAttribute(p,3))
 const shader=new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
   uniform float clock,night,flash,shafts;
   uniform vec3 dir;uniform sampler2D shadowTex;uniform mat4 sunVP;
   varying float alpha;
   void main(){
    vec3 p=position+.21*sin(clock*vec3(.31,.5,.42)+position.zxy);
    vec4 v=modelViewMatrix*vec4(p,1.);
    vec3 q=(sunVP*vec4(p,1.)).xyz*.5+.5;
    float lit=step(q.z-.0001,texture2D(shadowTex,q.xy).r);
    float cone=smoothstep(.9,.998,dot(dir,normalize(p-cameraPosition)));
    alpha=(lit*(1.-night)*.48+flash*cone*.55)*shafts*smoothstep(.1,1.,-v.z);
    gl_Position=projectionMatrix*v;gl_PointSize=clamp(16./max(-v.z,.1),1.,4.);
   }`,
  fragmentShader:`varying float alpha;
   void main(){gl_FragColor=vec4(1.,.77,.43,alpha*(1.-smoothstep(.05,.5,length(gl_PointCoord-.5))));}`
 })
 return new T.Points(g,shader)
}
