import * as T from 'three'
import {random} from './plan.js'
function paint(w,h,fn){
 let canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;fn(canvas.getContext('2d'),w,h)
 let t=new T.CanvasTexture(canvas);t.anisotropy=8;return t
}
const tau=Math.PI*2
function circle(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
export function enamel({text,bg,fg,w,h}){
 return paint(768,Math.round(768*h/w),(c,W,H)=>{
 c.fillStyle=bg;c.fillRect(0,0,W,H);c.strokeStyle=fg;c.lineWidth=3;c.strokeRect(6,6,W-12,H-12)
 c.translate(W/2,H/2);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle'
 if(text==='clock'){
  circle(c,0,0,375,fg);circle(c,0,0,349,bg)
  for(let i=0;i<60;i++){c.fillStyle=fg;c.fillRect(-5,274,10,i%5?15:50);c.rotate(tau/60)}
  c.rotate(.39);c.fillRect(-8,-286,16,328);c.rotate(-1.72);c.fillRect(-13,-187,26,227);circle(c,0,0,27,fg)
 }else{c.font='bold '+H*.5+'px Arial';c.fillText(text,0,H*.04,W-45)}
 })
}
export function mural(r){
 return paint(1536,680,(c,w,h)=>{
  let R=random(71)
  c.fillStyle='#918670';c.fillRect(0,0,w,h);c.translate(768,350)
  for(let j=0;j<58;j++){
   c.rotate(tau/58);c.fillStyle=j%2?'#b29669':'#cca979';c.beginPath();c.moveTo(0,0);c.lineTo(1000,0);c.lineTo(1000,110);c.fill()
  }
  circle(c,0,-69,192,'#ebc781');circle(c,0,-69,177,'#b55636')
  for(let i=0;i<6;i++){
   c.fillStyle=['#476760','#bc9768','#355453','#719080','#28454a','#142e31'][i]
   c.beginPath();c.moveTo(-770,355)
   for(let x=-770;x<780;x+=3)c.lineTo(x,49+i*43+45*Math.sin(i+x*.009)+22*Math.sin(x*.017-i*.4))
   c.lineTo(780,355);c.fill()
  }
  for(let i=0;i<9;i++){
   c.save();c.translate((i%2?1:-1)*(64+69*i),-95-83*Math.sin(i*2.1));c.rotate(Math.sin(i)*.21);c.scale(1-i*.044,1-i*.044)
   c.fillStyle=i%3?'#fff0cb':'#273f40'
   c.beginPath();c.moveTo(-112,-29);c.quadraticCurveTo(-34,-20,0,23);c.quadraticCurveTo(36,-28,106,-32);c.quadraticCurveTo(30,-2,0,55);c.quadraticCurveTo(-28,6,-112,-29);c.fill();c.restore()
  }
  c.strokeStyle='#49382c40';c.lineWidth=1
  for(let x=-768;x<768;x+=11){c.beginPath();c.moveTo(x,-350);c.lineTo(x,340);c.stroke()}
  for(let y=-350;y<340;y+=11){c.beginPath();c.moveTo(-768,y);c.lineTo(768,y);c.stroke()}
  c.strokeStyle='#d4af69';c.lineWidth=12;c.strokeRect(-746,-330,1492,636)
  c.fillStyle='#f4d8a3';c.font='bold 48px Georgia';c.textAlign='center';c.fillText('•    '+r.name.toUpperCase().split('').join(' ')+'    •',0,254,1290)
  for(let i=0;i<24000;i++){c.fillStyle=R()>.5?'#26211129':'#efc9ad3a';c.fillRect(R()*1540-770,R()*680-350,R()*7,R()*5)}
 })
}
export function rough(){
 const R=random(562),size=1024,data=new Uint8Array(size*size*4)
 for(let i=0;i<data.length;i++)data[i]=R()*256
 let t=new T.DataTexture(data,size,size);t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.needsUpdate=true;return t
}
export function orchard(){
 return paint(3072,1024,(c,w,h)=>{
 const R=random(480),g=c.createLinearGradient(0,0,0,h)
 g.addColorStop(0,'#89a8bb');g.addColorStop(.56,'#fff8de');g.addColorStop(1,'#b4a282');c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let i=0;i<24;i++){
  let x=R()*w,y=630+R()*180,ww=120+R()*220
  c.fillStyle=R()>.5?'#7c7968':'#bb9e7f';c.fillRect(x,y,ww,440)
  for(let a=x+12;a<x+ww-19;a+=33)for(let b=y+25;b<h;b+=54){c.fillStyle='#403e37';c.fillRect(a,b,18,35);c.fillStyle='#968974';c.fillRect(a+8,b,2,35)}
 }
 const leaves=['#9c9d3a','#656f28','#aa9031','#e1b842','#4f5926','#948633','#f1d470']
 function branch(x,y,l,t,n){
  let a=x+Math.sin(t)*l,b=y-Math.cos(t)*l
  c.lineWidth=n*n*.58+.35;c.strokeStyle=n>=3?'#41372b':'#645032'
  c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
  if(n){for(let i=-1;i<=1;i++)branch(a,b,l*(.58+.21*R()),t+i*.51+R()*.65-.32,n-1)}
  else for(let j=0;j<32;j++){
   c.fillStyle=leaves[Math.floor(R()*7)]
   c.beginPath();c.ellipse(a+R()*37-18,b+R()*31-15,1+R()*5,1+R()*2,R()*5,0,tau);c.fill()
  }
 }
 for(let i=0;i<18;i++)branch(i*177,1040,140+R()*146,R()*.6-.3,5)
 })
}
