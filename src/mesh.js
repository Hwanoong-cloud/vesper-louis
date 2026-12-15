import * as T from 'three'
import {random,ladder,rooms} from './plan.js'
const cube=new T.BoxGeometry(), sheet=new T.PlaneGeometry(), rod=new T.CylinderGeometry(1,1,1,10), sphere=new T.SphereGeometry(1,14,10)
const v=(...a)=>new T.Vector3(...a)
export const M={lime:0,tile:1,steel:2,wood:3,stone:4,basin:5,gold:6,roof:7,sign:8,lamp:9,leaf:10,silk:11,marble:12,waterline:13,stained:14,outside:15,art:16,neon:17,drop:18}
export class Kit{
 constructor(room){this.room=room;this.R=random(416+room.id);this.parts=[];this.blocks=[];this.labels=[];this.floaters=[]}
 add(g,p,s,c,m=0,e=[0,0,0]){
  let q=e.isQuaternion?e:new T.Quaternion().setFromEuler(new T.Euler(...e))
  this.parts.push([g,new T.Matrix4().compose(v(...p),q,v(...s)),new T.Color(c),m])
 }
 box(x,y,z,w,h,d,c,m,e){this.add(cube,[x,y,z],[w,h,d],c,m,e)}
 ball(x,y,z,w,h,d,c,m){this.add(sphere,[x,y,z],[w,h,d],c,m)}
 plane(x,y,z,w,h,c,m,e){this.add(sheet,[x,y,z],[w,h,1],c,m,e)}
 line(a,b,r,c,m=2){
  let A=v(...a),B=v(...b),u=B.clone().sub(A),h=u.length()
  this.add(rod,A.lerp(B,.5).toArray(),[r,h,r],c,m,new T.Quaternion().setFromUnitVectors(v(0,1,0),u.normalize()))
 }
 path(points,r,c,m=2){
  this.add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>v(...p))),points.length*4,r,8),[0,0,0],[1,1,1],c,m)
 }
 ring(x,y,z,r,t,c,m=2,e=[0,0,0]){
  this.add(new T.TorusGeometry(r,t,8,36),[x,y,z],[1,1,1],c,m,e)
 }
 block(x,z,w,d){this.blocks.push([x,z,w*.5+.24,d*.5+.24])}
 label(x,y,z,w,h,text,bg,fg,rot=0){this.labels.push({x,y,z,w,h,text,bg,fg,rot})}
 finish(){
  let count=0,len=0
  for(let [g] of this.parts){count+=g.attributes.position.count;len+=g.index?.count??g.attributes.position.count}
  const out=new T.BufferGeometry(),pos=new Float32Array(3*count),normal=new Float32Array(3*count),colors=new Float32Array(3*count),kind=new Float32Array(count),uv=new Float32Array(2*count),indices=new Uint32Array(len)
  let j=0,k=0,a=v(),n=new T.Matrix3()
  for(let [g,t,c,m] of this.parts){
   let b=g.attributes,l=b.position.count
   n.getNormalMatrix(t)
   for(let i=0;i<(g.index?.count??l);i++)indices[k++]=j+(g.index?g.index.array[i]:i)
   for(let i=0;i<l;i++,j++){
    a.fromBufferAttribute(b.position,i).applyMatrix4(t).toArray(pos,j*3)
    a.fromBufferAttribute(b.normal,i).applyNormalMatrix(n).toArray(normal,j*3)
    c.toArray(colors,j*3);kind[j]=m;uv[j*2]=b.uv.getX(i);uv[j*2+1]=b.uv.getY(i)
   }
  }
  for(let [name,arr,size] of [['position',pos,3],['normal',normal,3],['tint',colors,3],['kind',kind,1],['uv',uv,2]])out.setAttribute(name,new T.BufferAttribute(arr,size))
  out.setIndex(new T.BufferAttribute(indices,1));this.parts=[]
  return out
 }
}
const pi=Math.PI, iron=0x514e42,brass=0xc58847,ivory=0xdfcfb2,teal=0x214946
function basin(k){
 const r=k.room,{w,l,deep:D,color:C}=r
 const box=k.box.bind(k)
 if(!w){box(0,-.17,0,20,.34,32,ivory,1);return}
 for(let side of [-1,1]){
  box(side*(w+10)/2,-.17,0,10-w,.34,32,ivory,1)
  box(0,-.17,side*(l+16)/2,2*w,.34,16-l,ivory,1)
  box(side*(w+.15),-D*.5,0,.3,D-.025,2*l,C,5)
  box(0,-D*.5,side*(l+.15),2*w,D-.025,.3,C,5)
  box(side*(w+.103),.022,0,.31,.068,2*l+.56,0xffe6be,1)
  box(0,.022,side*(l+.103),2*w,.068,.31,0xffe6be,1)
  box(side*(w+.49),.005,0,.19,.01,2*l,0x45453c,2)
  for(let j=-l;j<l;j+=.085)box(side*(w+.49),.015,j,.195,.012,.024,0xa1855c,2)
  for(let i=-1;i<=1;i++){
   let z=l*.8*i
   box(side*(w-.025),-.57,z,.05,.89,.1,0x183330,2)
  }
  const [x,z]=ladder(r,side)
  for(let d of [-.34,.34]){
   k.path([[x+side*.45,.02,z+d],[x+side*.41,.68,z+d],[x+side*.24,.8,z+d],[x-side*.06,.8,z+d],[x-side*.25,.66,z+d],[x-side*.27,-.02,z+d],[x-side*.27,-D+.13,z+d]],.034,brass,6)
   k.line([x+side*.45,0,z+d],[x+side*.45,.075,z+d],.089,iron)
  }
  for(let y=-D+.21;y<0;y+=.27)box(x-side*.27,y,z,.11,.042,.73,brass,6)
  let x1=-2+side*1.58
  k.path([[x1,0,l+.86],[x1,.77,l+.86],[x1,.91,l+.65],[x1,.9,l+.17],[x1,.7,l-.3],[x1,.91-D,l-3],[x1,.75-D,l-3.18],[x1,-D,l-3.18]],.034,brass,6)
  k.line([x1,-D/2,l-1.5],[x1,.85-D/2,l-1.5],.031,brass,6)
 }
 box(0,-D-.12,0,w*2,.24,l*2,0xa8cbb8,5)
 for(let s=0;s<8;s++){
  box(-2,-D*(s+1)/8-.11,l-(s+.5)*.375,3.3,.22,.375,ivory,1)
  box(-2,-D*(s+1)/8+.003,l-(s+1)*.375+.04,3.29,.007,.065,teal,2)
 }
 for(let d of [-1,1])box(-2+1.65*d,-D/2-.04,l-1.5,.045,D-.15,3,C,5)
}
function arch(k,z){
 const box=k.box.bind(k),x=-10,c=0x998469
 box(x,.68,z,.44,1.36,4,k.room.color,1)
 box(x+.12,1.39,z,.68,.14,3.5,ivory,4)
 const a=new T.Shape()
 a.moveTo(-1.61,6.1);a.lineTo(-1.61,8.65);a.lineTo(1.61,8.65);a.lineTo(1.61,6.1);a.absarc(0,6.1,1.61,0,pi,false)
 k.add(new T.ExtrudeGeometry(a,{depth:.36,bevelEnabled:false}),[x-.18,0,z],[1,1,1],0xb5a384,0,[0,pi/2,0])
 for(let s of [-1,1])box(x,4.3,z+s*1.8,.47,8.6,.4,0xbda687,0)
 for(let j=0;j<=16;j++){
  let t=pi*(j+.5)/17
  box(x+.21,6.1+1.73*Math.sin(t),z+1.73*Math.cos(t),.28,.316,.217,c,4,[t,0,0])
 }
 for(let i=-2;i<=2;i++)box(x,3.78,z+.537*i,.064,4.7,i===0?.064:.029,iron,2)
 for(let i=1;i<=6;i++)box(x,1.43+.78*i,z,.062,i===6?.071:.028,3.24,iron,2)
 for(let i=1;i<8;i++)k.line([x,6.1,z],[x,6.1+1.63*Math.sin(i*pi/8),z+1.63*Math.cos(i*pi/8)],.019,iron)
 k.add(new T.TorusGeometry(.83,.025,6,20,pi),[x,6.1,z],[1,1,1],iron,2,[0,pi/2,0])
 if(k.room.type==='glass')k.plane(x-.12,4.6,z,3.25,6.35,0xffffff,14,[0,pi/2,0])
 for(let j=-1;j<=1;j++)box(x+.25,.62,z+j*.69,.28,.79,.63,0x7f735c,2)
 for(let j=-12;j<=12;j++)box(x+.42,.61,z+j*.083,.175,.78,.028,0x786f59,2)
 k.line([x+.52,.89,z-1.63],[x+.52,.89,z+1.63],.04,brass)
}
function shell(k){
 const box=k.box.bind(k),r=k.room,C=r.color,R=k.R
 const marble=r.type==='glass'||r.type==='foyer',stone=marble?12:0
 for(let i=-14;i<=14;i+=4)arch(k,i)
 box(10.12,4.4,0,.26,8.8,32,0xac8668,stone)
 box(9.94,1,0,.16,2,32,C,1)
 box(8.83,4.03,0,2.4,.41,32,0xbc9e77,stone)
 for(let y of [3.73,4.08,4.33,5.34,5.42,8.43])box(7.59,y,0,.15,.09,32,brass,6)
 for(let i=-16;i<=16;i+=.2)box(7.61,4.85,i,.035,1.05,.04,iron,2)
 for(let z=-16;z<=16;z+=4){
  for(let side of [-1,1]){
   const x=side<0?-9.49:7.72
   box(x,4.28,z,.41,8.56,.49,0xc2a880,stone)
   for(let y of [.28,.64,3.34,3.62,7.83,8.21,8.44]){
    const a=y===.28?.56:.11
    box(x,y,z,.72,a,.74,y===.28?C:ivory,y===.28?1:4)
   }
   k.line([x,3.72,z],[x-side*1.32,4.06,z],.04,iron)
   if(side===1)k.block(x,z,.59,.62)
  }
  for(let j=0;j<20;j++){
   let u=pi*j/20,b=pi*(j+1)/20
   for(let dy of [0,-.47]){
    let pt=t=>[9.99*Math.cos(t),8.48+3.88*Math.sin(t)+dy,z]
    k.line(pt(u),pt(b),.073,0x2d3937)
    k.line(pt(u),[9.99*Math.cos(b),8.24+3.88*Math.sin(b),z],.027,0x483a2b)
   }
  }
  if(z===16)continue
  box(9.836,1.37,z+2,.13,2.74,1.52,teal,3)
  for(let j=0;j<8;j++)box(9.75,1.8+j*.092,z+2,.055,.039,1.22,0x937556,3)
  box(9.73,1.21,z+1.51,.14,.1,.12,brass,6)
  k.line([7.72,3.1,z],[7.72,3.76,z+.76],.09,iron)
  k.line([7.72,3.1,z+4],[7.72,3.76,z+3.24],.09,iron)
  for(let y of [1.06,1.53]){
   box(8.87,y+4.45,z+2,.11,.06,3.7,brass,6)
  }
 }
 for(let j=0;j<36;j++){
  let t=pi*(j+.5)/36,x=10*Math.cos(t),y=8.54+3.89*Math.sin(t)
  let a=Math.atan2(3.89*Math.cos(t),10*Math.sin(t)),sz=Math.hypot(10*Math.sin(t),3.89*Math.cos(t))*pi/36
  const open=r.type==='garden'||r.type==='gallery'?j%5<3:r.type==='glass'?j>=13&&j<23:j===25||j===26||j===9
  if(!open)box(x,y,0,sz+.014,.115,32,0x9a8066,7,[0,0,-a])
  else {
   for(let z=-16;z<16;z+=.64)box(x,y,z,sz+.02,.11,.046,iron,2,[0,0,-a])
   if(r.type==='glass')box(x,y+.13,0,sz+.014,.04,32,0xffffff,14,[0,0,-a])
  }
  k.line([x,y-.08,-16],[x,y-.08,16],.052,iron)
 }
 for(let s of [-1,1]){
  const z=16*s,open=s<0?r.id<rooms.length-1:r.id>0
  for(let side of [-1,1]){
   box(side*5.78,2,z,8.44,4,.35,0xaa9272,stone)
   box(side*5.78,1.12,z-s*.18,8.44,2.24,.095,C,1)
   box(side*5.78,2.27,z-s*.21,8.44,.1,.15,brass,6)
   box(side*1.66,1.68,z-s*.21,.19,3.36,.21,teal,3)
  }
  if(!open)box(0,1.7,z,3.24,3.4,.25,C,3)
  box(0,8,z,20,9.5,.36,0xbf9c77,stone)
  box(0,3.28,z-s*.24,3.55,.2,.19,teal,3)
  k.label(0,3.7,z-s*.28,3.7,.57,open?rooms[r.id-s].name.toUpperCase()+'   ›':'SORTIE', '#173637','#fce9b4',s>0?pi:0)
  for(let j=0;j<4;j++)box(0,4.25+j*.14,z-s*.24,20,.065,.11,j%2?teal:brass,4)
 }
 for(let z=-12;z<16;z+=8){
  for(let x of [-4,4]){
   k.line([x,11.4,z],[x,7.04,z],.018,iron)
   k.add(new T.CylinderGeometry(.09,.48,.32,18),[x,6.91,z],[1,1,1],iron,2)
   k.ball(x,6.75,z,.31,.083,.31,r.night?0xff9c5a:ivory,r.night?9:4)
  }
 }
 k.plane(0,7.81,-15.77,13.4,5.93,0xffffff,16)
 k.label(0,6.78,15.72,2.65,2.65,'clock','#ddd2ad','#243432',pi)
}
export function buildRoom(room,decor){
 let k=new Kit(room);basin(k);shell(k);decor(k)
 return {geometry:k.finish(),blocks:k.blocks,labels:k.labels,floaters:k.floaters}
}
