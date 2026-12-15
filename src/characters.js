import * as T from 'three'
import {Kit} from './mesh.js'

// All dimensions are in metres. The character looks along local +Z.
const pi=Math.PI, ink=0x182128, brass=0xc89246, leather=0x492e21, sole=0x1b1c1e
const cloth=21, skin=22, trim=23, eye=24
const profiles=[
 {coat:0xec6a16,detail:0xffbd38,pants:0x334651,hair:0x47362c,skin:0xcf8761,hat:0x203843,scale:1.035},
 {coat:0x398478,detail:0xad472f,pants:0x303339,hair:0x2d2221,skin:0xaa674a,hat:0xa53125,scale:.959},
 {coat:0x853746,detail:0xc89e5a,pants:0x29222c,hair:0x302122,skin:0xe1a37b,hat:0x502534,scale:1}
]
function group(parent,x=0,y=0,z=0){
 const node=new T.Group();node.position.set(x,y,z);parent?.add(node);return node
}
// Elliptic sections form contiguous silhouettes. Circumferential variation breaks up fabric folds.
function loft(k,c,m,rings,wrinkle=0){
 const g=new T.BufferGeometry(),p=[],idx=[],uv=[],steps=32
 for(let j=0;j<rings.length;j++){
  const [y,w,d,z=0,x=0]=rings[j]
  for(let i=0;i<steps;i++){
   const a=2*pi*i/steps,v=1+wrinkle*(.68*Math.sin(a*6+j*.72)+.32*Math.sin(a*11-j*.21))
   p.push(x+w*Math.sin(a)*v,y,z+d*Math.cos(a)*v)
   uv.push(i/steps,j/(rings.length-1))
   if(j){
    const n=j*steps+i,b=j*steps+(i+1)%steps
    idx.push(n-steps,b-steps,n,n,b-steps,b)
   }
  }
 }
 let end=(rings.length-1)*steps
 for(let i=1;i<steps-1;i++)idx.push(0,i+1,i,end,end+i,end+i+1)
 g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals()
 k.add(g,[0,0,0],[1,1,1],c,m)
}
function piece(parent,mat,build){
 const k=new Kit({id:0});build(k)
 const mesh=new T.Mesh(k.finish(),mat);parent.add(mesh)
 return mesh
}
function face(k,c,id){
 const s=c.skin,h=c.hair
 loft(k,s,skin,[[-.119,.032,.042,.049],[-.107,.055,.071,.028],[-.078,.075,.086,.016],[-.044,.084,.097,.006],[-.012,.09,.096,.002],[.014,.09,.097],[.05,.09,.102],[.086,.083,.093,-.006],[.115,.053,.067,-.011],[.126,.012,.024,-.018]])
 loft(k,s,skin,[[-.046,.015,.014,.105],[-.036,.017,.022,.109],[-.023,.012,.017,.106],[.01,.009,.011,.096],[.029,.013,.007,.09]])
 for(let a of [-1,1]){
  k.ball(a*.014,-.04,.107,.009,.008,.009,s,skin)
  k.ball(a*.012,-.045,.118,.004,.002,.004,0x64372d,skin)
  k.ball(a*.088,-.02,-.006,.017,.034,.022,s,skin)
  k.ball(a*.097,-.019,.004,.009,.021,.011,0x9a5344,skin)
  k.ball(a*.037,-.019,.087,.034,.025,.012,s,skin)
  k.path([[a*.014,.016,.099],[a*.035,.023,.096],[a*.054,.023,.085],[a*.066,.016,.075]],.0049,h,cloth)
  k.path([[a*.018,-.003,.099],[a*.036,-.01,.099],[a*.054,-.005,.087]],.002,0xa35b45,skin)
  if(id!==1){
   k.ring(.038*a,-.001,.108,.029,.0026,id===0?ink:brass,trim,[0,a*.14,0])
   k.line([a*.067,.004,.104],[a*.091,.007,-.009],.0026,ink,trim)
  }else{
   k.ring(a*.101,-.053,.006,.012,.0023,brass,trim)
   k.ball(a*.082,.006,-.04,.025,.071,.071,h,cloth)
   k.ball(a*.076,.044,.05,.016,.049,.026,h,cloth)
  }
 }
 if(id!==1)k.path([[-.009,.002,.112],[0,.006,.116],[.009,.002,.112]],.0026,ink,trim)
 if(id===0){
  loft(k,h,cloth,[[-.135,.036,.043,.044],[-.124,.061,.075,.026],[-.098,.074,.086,.017],[-.08,.081,.089,.016],[-.067,.079,.084,.015],[-.059,.067,.078,.012]],.043)
  for(let a of [-1,1]){
   k.path([[a*.084,.03,.024],[a*.082,-.032,.034],[a*.066,-.071,.073],[a*.04,-.091,.084]],.013,h,cloth)
   k.path([[a*.004,-.056,.107],[a*.024,-.058,.103],[a*.043,-.068,.093]],.009,h,cloth)
   k.path([[a*.075,-.046,.049],[a*.068,-.068,.072],[a*.054,-.083,.084]],.004,0x756354,cloth)
  }
 }
 k.ball(0,.053,-.023,.099,.091,.101,h,cloth)
 if(id===1){
  k.ball(0,.062,-.119,.069,.067,.064,h,cloth)
  k.ball(0,.033,-.15,.044,.052,.036,h,cloth)
  for(let i=-3;i<=3;i++)k.path([[i*.013,.119,.041],[i*.023-.018,.08,.073-Math.abs(i)*.009],[i*.023-.024,.039,.082-Math.abs(i)*.009]],.016,h,cloth)
 }else{
  loft(k,c.hat,cloth,[[.048,.102,.115,-.003],[.077,.111,.121,-.006],[.113,.107,.114,-.011],[.146,.083,.09,-.021],[.163,.048,.056,-.025],[.169,.012,.014,-.025]],.021)
  loft(k,c.hat,cloth,[[.028,.099,.11],[.034,.11,.119],[.083,.113,.124],[.089,.107,.119]],.014)
  if(id===2)k.ball(0,.032,.087,.099,.009,.093,c.hat,cloth)
  k.box(0,.059,.121,.041,.033,.005,brass,trim)
  k.box(0,.059,.125,.028,.01,.003,ink,trim)
 }
}
function torso(k,c,id){
 loft(k,c.skin,skin,[[.462,.077,.079],[.59,.06,.067,.007],[.651,.068,.068,.017]])
 loft(k,c.coat,cloth,[[-.1,.233,.181],[-.088,.235,.179],[-.068,.231,.173],[.009,.215,.158],[.067,.194,.148],[.093,.186,.146],[.12,.192,.141],[.145,.179,.136],[.225,.178,.132],[.319,.202,.143],[.405,.217,.145],[.448,.22,.131],[.483,.202,.113],[.513,.122,.091],[.52,.085,.08]],.031)
 loft(k,id===0?c.coat:c.detail,cloth,[[.46,.135,.113],[.486,.146,.13],[.528,.126,.122],[.552,.126,.113],[.566,.104,.104]],.026)
 if(id!==2){
  k.ball(0,.409,-.138,.175,.116,.077,c.coat,cloth)
  k.path([[-.143,.473,-.11],[0,.367,-.201],[.143,.473,-.11]],.009,c.detail,cloth)
 }
 if(id===0){
  for(let a of [-1,1]){
   k.path([[a*.047,.509,.108],[a*.086,.472,.119],[a*.105,.39,.138]],.004,leather,trim)
   k.line([.105*a,.388,.138],[.106*a,.368,.144],.006,brass,trim)
   k.path([[a*.203,.397,.044],[a*.17,.29,.074],[a*.161,.154,.077],[a*.183,-.065,.107]],.003,0xae4813,cloth)
  }
  for(let y of [.17,.37])loft(k,0xf7e5ac,trim,[[y,y<.2?.19:.222,.153],[y+.031,y<.2?.19:.22,.154]],.009)
  k.box(.098,.284,.133,.092,.069,.017,ink,cloth)
  for(let i=0;i<3;i++)k.box(.098,.296-i*.012,.144,.058-i*.009,.004,.003,0xffe5a0,trim)
  k.box(-.126,.322,.133,.061,.107,.045,ink,trim)
  k.line([-.15,.36,.139],[-.15,.504,.109],.005,ink,trim)
  for(let i=0;i<6;i++)k.box(-.126,.327-i*.008,.157,.045,.003,.003,0x657172,trim)
  k.ball(-.12,.356,.158,.006,.005,.004,0xff411e,9)
 }
 for(let a of [-1,1]){
  k.box(.098*a,.022,.14,.123,.112,.022,c.coat,cloth,[0,a*.4,0])
  k.box(.098*a,.073,.149,.128,.028,.023,c.coat,cloth,[0,a*.4,0])
  k.ball(.099*a,.068,.162,.007,.007,.004,brass,trim)
 }
 k.path([[0,-.097,.187],[0,.053,.158],[0,.18,.151],[0,.4,.159],[0,.51,.132]],.007,ink,trim)
 k.box(.004,.435,.159,.013,.038,.008,brass,trim)
 if(id===1){
  for(let a of [-1,1])k.path([[a*.09,.51,-.084],[a*.13,.516,.069],[a*.128,.396,.141],[a*.094,.238,.179]],.011,leather,cloth)
  k.box(0,.219,.18,.203,.124,.079,ink,trim);k.box(0,.265,.181,.206,.027,.087,0xabb0aa,trim)
  k.box(0,.288,.18,.07,.03,.053,ink,trim)
  for(let i=0;i<4;i++)k.line([0,.216,.214+.019*i],[0,.216,.233+.019*i],.061,i%2?0x283037:0x464345,trim)
  k.line([0,.216,.288],[0,.216,.296],.046,0x223b48,trim)
  k.ball(.018,.233,.298,.012,.008,.002,0xbdccd1,trim)
 }
 if(id===2){
  for(let i=0;i<4;i++)for(let a of [-1,1])k.ball(a*.062,.12+i*.074,.142,.01,.01,.009,brass,trim)
  k.box(0,.367,.151,.085,.028,.011,brass,trim)
 }
}
function limbs(pelvis,body,mat,c,a){
 const hip=group(pelvis,.102*a),knee=group(hip,0,-.443),ankle=group(knee,0,-.433)
 piece(hip,mat,k=>loft(k,c.pants,cloth,[[-.46,.066,.076],[-.412,.078,.08],[-.387,.083,.087],[-.359,.075,.084],[-.302,.08,.083],[-.14,.084,.091],[0,.082,.104],[.046,.083,.096]],.038))
 piece(knee,mat,k=>{
  loft(k,c.pants,cloth,[[-.36,.056,.062],[-.235,.064,.071],[-.18,.069,.084,-.014],[-.136,.073,.087,-.011],[-.093,.077,.076],[-.064,.072,.08],[-.03,.081,.085],[.022,.075,.083],[.054,.056,.065]],.043)
  loft(k,0x283030,trim,[[-.438,.063,.074],[-.362,.069,.076],[-.163,.084,.09,-.012],[-.147,.086,.092,-.012],[-.142,.085,.094,-.012]])
  loft(k,0x80694a,trim,[[-.176,.086,.091,-.012],[-.161,.087,.093,-.012]])
 })
 piece(ankle,mat,k=>{
  loft(k,sole,trim,[[-.092,.072,.153,.05],[-.062,.075,.156,.05],[-.054,.073,.153,.05]])
  loft(k,0x343835,trim,[[-.054,.072,.151,.05],[-.017,.071,.145,.046],[.008,.068,.111,.021],[.042,.062,.077],[.079,.062,.07]])
  for(let i=0;i<3;i++)k.box(0,.02-i*.007,.104+i*.018,.095,.009,.009,0x1c2021,trim)
 })
 const shoulder=group(body,a*.211,.425),elbow=group(shoulder,0,-.309),hand=group(elbow,0,-.278)
 piece(shoulder,mat,k=>{
  loft(k,c.coat,cloth,[[-.346,.062,.065],[-.301,.073,.082],[-.274,.08,.082],[-.246,.067,.074],[-.194,.079,.084],[-.086,.083,.095],[-.026,.085,.089],[.024,.072,.078],[.059,.04,.05],[.069,.021,.02]],.032)
  loft(k,c.detail,cloth,[[-.181,.082,.089],[-.161,.083,.092]])
 })
 piece(elbow,mat,k=>{
  loft(k,c.coat,cloth,[[-.286,.052,.051],[-.261,.065,.063],[-.238,.069,.07],[-.217,.059,.065],[-.175,.069,.073],[-.114,.071,.078],[-.072,.074,.078],[-.036,.069,.072],[.006,.074,.08],[.044,.054,.059]],.034)
  loft(k,ink,cloth,[[-.299,.051,.05],[-.266,.058,.06]])
  loft(k,c.detail,trim,[[-.225,.067,.071],[-.202,.067,.071]])
 })
 piece(hand,mat,k=>{
  const col=c===profiles[0]?leather:c.skin
  k.ball(0,-.055,.012,.034,.066,.046,col,skin)
  for(let i=0;i<4;i++){
   let z=(i-1.5)*.021+.011
   k.path([[0,-.082,z],[-a*.006,-.126,z+.006],[-a*.023,-.158+Math.abs(1.5-i)*.009,z+.003]],.011,col,skin)
  }
  k.line([-.012*a,-.036,.045],[-a*.036,-.088,.067],.016,col,skin)
 })
 return {a,hip,knee,ankle,shoulder,elbow,hand}
}
export function actor(id,mat){
 const c=profiles[id],root=group(),pelvis=group(root),body=group(pelvis),head=group(body,0,.689,.024)
 root.scale.setScalar(c.scale)
 piece(body,mat,k=>torso(k,c,id));piece(head,mat,k=>face(k,c,id))
 const eyes=group(head,0,-.001,0)
 piece(eyes,mat,k=>{
  for(let a of [-1,1]){
   k.ball(.036*a,0,.092,.018,.007,.008,0xded2bd,eye)
   k.ball(.035*a,0,.099,.006,.006,.003,0x33251e,eye)
   k.ball(.035*a+.002,.002,.102,.0013,.0013,.0007,0xffffff,eye)
   k.path([[.019*a,-.001,.099],[.035*a,.006,.1],[.053*a,.001,.092]],.0021,c.hair,eye)
  }
 })
 const mouth=group(head,0,-.07,.104)
 piece(mouth,mat,k=>k.path([[-.025,.003,-.003],[0,0,.001],[.025,.003,-.003]],.0025,0x632e23,skin))
 const legs=[-1,1].map(a=>limbs(pelvis,body,mat,c,a))
 return {root,pelvis,body,head,legs,eyes,mouth,c}
}
export function animate(rig,person,time){
 const {root,pelvis,body,head,legs,eyes,mouth,c}=rig
 const {x,y,z,heading,look,tilt,talk,speed,travel,greet}=person
 root.position.set(x,y,z);root.rotation.y=heading
 const weight=Math.min(1,speed/.83),phase=travel/(1.22*c.scale),wave=Math.sin(2*pi*phase)
 const breath=Math.sin(time*2.67)
 pelvis.position.set(.021*wave*weight,.961+weight*(-.038-.017*Math.cos(4*pi*phase)),0)
 body.rotation.set(.031+breath*.009+.062*weight,.098*wave*weight+look*.26,-.022*weight*wave+.007*Math.sin(time*1.83))
 head.rotation.set(tilt+.026*Math.sin(time*2.21)+(talk?.036*Math.sin(time*9):0),look*.74+.028*Math.sin(time*.78),.019*Math.sin(2*time))
 eyes.scale.y=1-.96*Math.pow(Math.max(0,Math.cos(time*1.61)),270)
 mouth.scale.y=talk?1+2.2*Math.abs(Math.sin(12*time)):1
 for(let {a,hip,knee,ankle,shoulder,elbow,hand} of legs){
  let t=(phase+(a>0?.5:0))%1
  let swing=Math.max(0,(t-.5)*2),lift=Math.sin(pi*swing)
  let foot=(t<.5?.305-1.22*t:-.305*Math.cos(pi*swing))*weight+a*.049*(1-weight)
  let drop=pelvis.position.y-.092-.116*lift*weight
  let d=Math.min(.87599,Math.hypot(drop,foot))
  // Two-link sagittal IK keeps the support foot planted in world space.
  let thigh=Math.atan2(foot,drop)+Math.acos((.443**2+d*d-.433**2)/(2*.443*d))
  let bend=Math.acos((d*d-.443**2-.433**2)/(2*.443*.433))
  hip.rotation.x=-thigh;knee.rotation.x=bend;ankle.rotation.x=thigh-bend+lift*weight*.23
  let salute=a===-1?greet:0
  shoulder.rotation.order='ZXY'
  shoulder.rotation.set(.17+.37*weight*Math.cos(2*pi*t)-.31*salute,0,a*(.149+.018*breath+.92*salute))
  elbow.rotation.set(-.32-.13*weight-.59*salute,0,a*1.37*salute)
  hand.rotation.z=a*salute*(.4+.37*Math.sin(time*10))
 }
}
