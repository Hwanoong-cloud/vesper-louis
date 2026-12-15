import * as T from 'three'
import {stepHeight} from './plan.js'
const pi=Math.PI,oak=0x956338,rust=0x87411d,dark=0x243431,cream=0xe1cfaa,red=0xc44b29,gold=0xe89b3f
function bench(k,x,z){
 let b=k.box.bind(k)
 for(let i=0;i<5;i++)b(x+i*.108-.216,.48,z,.097,.052,2.56,oak,3)
 for(let d of [-1,1]){
  for(let a of [-1,1])b(x+d*.19,.23,z+a,.064,.46,.074,dark,2)
  b(x,.41,z+d,.56,.09,.12,rust,2)
 }
 k.block(x,z,.55,2.56)
}
function tower(k,x,z,h=2.5){
 for(let d of [-.47,.47]){
  k.line([x-.42,0,z+d],[x-.42,h+.73,z+d],.036,rust)
  k.line([x+1,0,z+d],[x+.12,h+.77,z+d],.039,rust)
  k.line([x-.42,h+.7,z+d],[x+.12,h+.7,z+d],.03,rust)
 }
 for(let i=1;i<h/.27;i++)k.box(x+1-.88*i*.27/(h+.77),i*.27,z,.21,.05,.94,oak,3)
 k.box(x-.14,h,z,.96,.1,1.14,cream,3)
 k.box(x-.49,h+.45,z,.07,.92,.95,0x315651,3)
 k.block(x+.3,z,1.56,1.13)
 k.ring(x+.025,1.46,z+.51,.35,.094,red,11)
 for(let j=0;j<4;j++)k.box(x+.025+Math.cos(j*1.57)*.35,1.46+Math.sin(j*1.57)*.35,z+.51,.205,.138,.203,cream,11,[0,0,j*1.57])
}
function litter(k){
 const R=k.R,r=k.room,b=k.box.bind(k)
 for(let i=0;i<225;i++){
  let x=R()*19.3-9.65,z=R()*31-15.5,s=R()**3
  for(let j=0;j<18;j++){
   let u=x+(R()-.5)*1.63,v=z+R()*1.64-.82,q=(.016+.16*s)*(.16+R()**3)
   let y=stepHeight(r,u,v)
   if(y<0&&y>-1.4)continue
   b(u,y+q*.133+.002,v,q*(1+R()),.28*q,q,[0x544736,0xac8e65,0x4e5744,0x8b8877,0xc1b89c][Math.floor(R()*5)],4,[R()*.44,R()*6,R()*.32])
  }
 }
 for(let i=0;i<235;i++){
  let x=R()*18-9,z=R()*30-15,y=stepHeight(r,x,z)
  if(y<0)continue
  b(x,y+.011,z,.13+R()*.15,.009,.16+R()*.16,R()>.3?0xbda776:0x986038,3,[R()*.05,R()*6,.044])
 }
 for(let [x,z] of [[-5,12.5],[-7,7],[4,-13],[7,11],[-8,-9]]){
  for(let i=0;i<5;i++){
   let u=x+R(),v=z+R()
   for(let d of [-1,1])b(u+i*.06,.19+i*.013,v+d*.31,.73,.38,.036,oak,3)
   for(let d of [-1,1])b(u+i*.06+d*.34,.19+i*.013,v,.04,.38,.65,oak,3)
   b(u+i*.06,.02,v,.72,.04,.63,dark,3)
  }
  k.block(x+.6,z+.5,1.3,1.3)
 }
 for(let i=0;i<15;i++)b(-4.9+R()*.7,.06+i*.012,12+R(),.06,.036,1+R(),rust,2,[0,R()*2,.04])
 for(let i=0;i<7;i++){
  let x=R()*9-4.5,z=R()*20-10
  b(x,-1.26,z,.145,.12,.76+R()*1.03,oak,3,[.11,R()*pi,.28])
 }
 k.ring(1.3,.124,12.9,.49,.12,red,11,[pi/2,.08,.13])
}
function plants(k,x,z,top=0){
 const R=k.R
 for(let j=0;j<11;j++){
  let h=1.1+R()*2.33,dx=R()*2-1,dz=R()*2-1
  k.line([x,top,z],[x+dx,h+top,z+dz],.018,0x574a1a)
  for(let i=1;i<14;i++){
   let a=i/14
   k.plane(x+dx*a,top+h*a,z+dz*a,.25,.54,R()>.5?0x789339:0x395931,10,[R()*2,R()*6,R()*2])
  }
 }
}
function flags(k,z){
 let R=k.R,h=x=>4.15+x*x*.012
 for(let i=0;i<27;i++){
  let x=i*.63-8.85
  k.line([x,h(x),z],[x+.63,h(x+.63),z],.013,dark)
  if(i===8||i===12)continue
  let shape=new T.Shape();shape.moveTo(-.27,0);shape.lineTo(.27,0);shape.lineTo(.04,-.67);shape.closePath()
  k.add(new T.ShapeGeometry(shape),[x+.31,h(x+.31),z],[1,1,1],[red,cream,0x2d6868,gold][i%4],11,[R()*.36,R()*.53,Math.atan(.024*x)])
 }
}
export function dress(k){
 const r=k.room,{type:t,w,l,color:C,night}=r,R=k.R,b=k.box.bind(k)
 if(['ruin','sport','play','dive'].includes(t)){
  for(let z of [-7.5,5.5])flags(k,z)
  tower(k,-8.1,5.76)
  for(let i=-2;i<=2;i++){
   let x=i*2.19
   b(x,.21,-l-.72,.38,.42,.38,dark,2)
   b(x,.46,-l-.72,.69,.088,.73,cream,1)
   k.label(x,.25,-l-.51,.32,.3,String(i+3),'#c7b483','#201708')
  }
 }
 if(t==='ruin'){
  litter(k)
  for(let z of [-12,-1,10])plants(k,-9.1,z)
  for(let z of [-10,2,10])bench(k,8.93,z)
  for(let z of [-10,0,10]){
   k.ring(7.42,1.85,z,.43,.108,red,11,[0,pi/2,0])
   k.label(7.4,2.76,z,1.27,.4,'1,50 m','#153635','#e4d9b8',-pi/2)
  }
  for(let patch=0;patch<21;patch++){
   let x=-9.41+R()*.22,z=R()*29-14.5,y=4+R()*4.1
   for(let strand=0;strand<6;strand++){
    let h=R()*2.12,offset=R()*.77
    k.line([x,y,z+offset],[x+.12,y-h,z+offset+.13],.007,0x4e5521)
    for(let j=0;j<h/.064;j++){
     let l=.062+R()*.118
     k.plane(x+.17+R()*.12,y-j*.064,z+offset+R()*.32,l,l*1.36,R()>.5?0x7c873f:0x51613a,10,[R()*3,pi/2+R(),R()*2])
    }
   }
  }
  for(let i=0;i<35;i++){
   let z=R()*28-14,x=R()*15-7.5,y=8.1+R()*1.1
   k.path([[x,y,z],[x-.23,y-.86,z],[x+.12,y-1.79,z-.16],[x+.52,y-2.65,z-.58]],.015,dark)
  }
 }
 if(t==='pumps'||t==='shower'){
  for(let s of [-1,1])for(let i=-12;i<=12;i+=4){
   let x=5.8*s
   if(t==='pumps'){
    k.line([x,.21,i],[x,3.79,i],1.48,0x49635b,2)
    for(let y of [.21,1.29,2.68,3.77])k.line([x,y,i],[x,y+.12,i],1.54,rust)
    k.ball(x,3.82,i,1.5,.71,1.5,0x536859,2)
    k.path([[x,4.22,i],[x,5.69,i],[x*.74,6.01,i],[x*.3,6.01,i],[0,5.8,i]],.18,rust)
    k.ring(x-1.53*s,1.77,i,.32,.049,red,2,[0,pi/2,0])
    k.block(x,i,3,3)
   }else{
    b(x,1.56,i,4,3.12,.12,0x97dacc,1);k.block(x,i,4,.11)
    k.path([[x,0,i+.12],[x,2.57,i+.12],[x,2.7,i+.3],[x,2.61,i+.76]],.04,cream)
    k.ball(x,2.57,i+.76,.18,.056,.18,dark,2)
    for(let j=0;j<14;j++)b(x+R()*.28-.14,1.27,i+.62+R()*.28,.01,2.55,.01,0xc6e4ec,18)
   }
  }
  for(let s of [-1,1])k.line([s*.8,6,-16],[s*.8,6,16],.29,rust)
 }
 if(['sport','play','night','ocean'].includes(t)){
  for(let j=0;j<14;j++)k.floaters.push([R()*w*1.58-.79*w,R()*l*1.56-.78*l,[gold,red,0x3378d3,0xfa7b9f,cream][j%5],j%3===0])
  if(t==='sport')for(let i=-2;i<=2;i++)for(let z=-l;z<l;z+=.3)b(i*2.22,r.water+.018,z,.1,.1,.25,Math.floor(z/2)%2?red:cream,11)
  if(t==='play')for(let j=0;j<3;j++){
   let x=-4+j*4
   k.path([[x,0,-10],[x,2,-10],[x,2.5,-8],[x,.56,-5],[x,.35,-3]],.59,[gold,red,0x539bd2][j],11)
  }
 }
 if(t==='ocean'){
  for(let s of [-1,1])for(let z=-13;z<15;z+=4){
   for(let i=0;i<5;i++)b(s*8.44,.81,z+i*.21,.14,1.62,.14,oak,3)
   k.ring(8.2*s,1.09,z+.52,.44,.118,red,11,[0,pi/2,0])
   k.block(s*8.44,z+.44,.22,1.12)
  }
  for(let i=-5;i<=5;i++){
   let x=i*1.33
   k.path([[x,0,-13.4],[x,1.14,-13.4],[x,1.5,-13.1],[x,1.41,-12.6]],.088,cream)
  }
 }
 if(t==='dive'){
  for(let i=0;i<3;i++){
   let x=i*3-3,h=3+i*2
   b(x,h/2,-12.7,.65,h,1.07,cream,4);b(x,h,-11.51,1.31,.29,4.3,C,1);k.block(x,-12.7,.65,1.07)
  }
 }
 if(['glass','foyer','garden','gallery'].includes(t)){
  for(let s of [-1,1])for(let z=-12;z<=12;z+=4){
   let x=s*(w+1.2)
   if(t==='garden'||t==='gallery'){
    k.line([x,0,z],[x,.82,z],.73,0xb27654,4);plants(k,x,z,.8);k.block(x,z,1.4,1.4)
   }else{
    k.line([x,.12,z],[x,8.12,z],.38,cream,12)
    for(let y of [.11,.29,7.92,8.04])k.line([x,y,z],[x,y+.16,z],.57,gold,6)
    k.block(x,z,.96,.96)
   }
  }
  if(t==='foyer')for(let i=0;i<4;i++)k.line([0,0,0],[0,1+i*.69,0],1.4/(i+1),cream,12)
 }
 if(['film','booth','stage'].includes(t)){
  b(0,4,-11.66,13,6.8,.25,dark,2);k.plane(0,4,-11.5,12.5,6.4,cream,19)
  k.block(0,-11.66,13,.25)
  for(let s of [-1,1])for(let i=0;i<11;i++)k.line([s*(6.32+i*.23),0,-11.4],[s*(6.32+i*.23),8,-11.4],.23,0x911c26,11)
  if(t==='film')for(let z=-7;z<12;z+=1.62)for(let s of [-1,1]){
   for(let i=0;i<7;i++){
    let x=s*(i+.96);b(x,.54,z,.82,.26,.78,C,11);b(x,.85,z+.32,.82,1.1,.19,0x963c28,11);b(x,.21,z,.2,.42,.19,dark,2)
   }
   k.block(4*s,z,6.88,.8)
  }
  if(t==='booth')for(let s of [-1,1]){
   let x=s*3
   b(x,.14,0,1.2,.28,2.37,dark,2);b(x,.97,0,.51,1.73,.53,0x847964,2)
   b(x,1.86,0,1.22,.14,2.06,0xba8355,6);b(x,2.43,0,1,1.1,1.98,0x74887e,2)
   k.block(x,0,1,2)
   for(let z of [-.8,.8]){
    k.ring(x,3.62,z,.65,.054,0xd4b579,6,[0,pi/2,0])
    k.line([x-.115,3.62,z],[x+.115,3.62,z],.13,0xd1bb94,6)
    for(let j=0;j<6;j++)k.line([x,3.62,z],[x,3.62+.65*Math.cos(pi*j/3),z+.65*Math.sin(pi*j/3)],.035,0x997d58,6)
   }
   for(let side of [-1,1]){
    for(let j=0;j<9;j++)b(x+side*.51,2.52,-.82+j*.09,.04,.51,.042,dark,2)
    k.label(x+side*.53,2.56,.51,.69,.28,'BELRIVE 35','#222822','#edd5a4',side*pi/2)
    for(let j=0;j<3;j++)k.ball(x+side*.52,2.18,.21+.23*j,.043,.055,.055,j===0?red:cream,9)
   }
   for(let j=0;j<8;j++)b(x,2.35+j*.058,1,.76,.022,.03,dark,2)
   k.line([x,2.5,-1],[x,2.5,-1.68],.29,0xbeb99c,6)
   k.line([x,2.5,-1.68],[x,2.5,-1.71],.23,cream,9)
  }
 }
 if(night){
  for(let s of [-1,1]){
   for(let y of [2.95,3.15,5.9])b(s*7.24,y,0,.054,.044,31,s>0?0xff2996:0x28e3ff,17)
   for(let z=-12;z<=12;z+=3){
    if(t==='arcade'){
     let x=s*5
     b(x,1.33,z,1.5,2.66,1.4,dark,2);k.plane(x-s*.781,1.79,z,1.13,.91,R()>.5?0xff44ae:0x25dafa,20,[0,-s*pi/2,0])
     k.line([x-s*1.16,1.29,z+.24],[x-s*1.16,1.43,z+.24],.023,cream)
     k.ball(x-s*1.16,1.46,z+.24,.055,.055,.055,red,11)
     for(let j=1;j<4;j++)k.ball(x-s*1.11,1.34,z-j*.14,.057,.03,.057,gold,6)
     b(x-s*.9,1.2,z,.58,.24,1.4,C,2);k.block(x,z,1.8,1.45)
     k.label(x-.87*s,2.45,z,1.41,.35,['GALAXIE','RALLYE','ORBITAL'][Math.abs(z/3)%3],'#521f72','#ffffff',-s*pi/2)
    }else if(t==='diner'){
     let x=s*5
     b(x,1,z,3,.14,1.1,cream,1)
     k.line([x,1.04,z],[x,1.61,z],.033,cream)
     k.ball(x,1.64,z,.23,.14,.23,0xffb86a,9)
     for(let j of [-1,1]){
      k.line([x+j*.64,1.06,z],[x+j*.64,1.095,z],.268,cream,1)
      k.line([x+j*.88,1.06,z+.36],[x+j*.88,1.28,z+.36],.079,red,11)
      k.line([x+j*.88,1.28,z+.36],[x+j*.91,1.42,z+.36],.009,cream)
     }
     b(x,.51,z,.22,.98,.21,dark,2);k.block(x,z,3,1.2)
     for(let d of [-1,1]){b(x,.37,z+d,3,.74,.52,C,11);b(x,.89,z+d*1.32,3,1.2,.21,C,11);k.block(x,z+d,3,.7)}
    }
   }
  }
 }
}
