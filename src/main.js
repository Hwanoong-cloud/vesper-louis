import {HallAudio} from './sound.js'
import {Output} from './hdr.js'
import {loadLouis} from './louis.js'
import {Engine} from './engine.js'
import {Walk,limit} from './walk.js'
import {views,rooms} from './plan.js'
const $=id=>document.getElementById(id),canvas=$('scene'),params=new URLSearchParams(location.search)
const sound=new HallAudio(),output=new Output($('wide'),sdr)
function sdr(){
 $('wide').hidden=true;$('hdr').checked=false;engine.u.hdr.value=0;$('format').textContent='16-bit scene · SDR output'
}
let engine,player,state='intro',last=performance.now(),start=0,drag,opts={},lastHint=0
const coarse=matchMedia('(pointer:coarse)').matches
function hint(text,duration=2500){$('hint').textContent=text;$('hint').hidden=!text;lastHint=performance.now()+duration}
for(let [i,v] of views.entries())$('location').add(new Option(i?v[0]:'Les Bains de Belrive',String(i)))
function frameEntrance(){
 if(!player||start!==0||state!=='intro')return
 const aspect=innerWidth/innerHeight
 if(params.get('npc')==='louis'){
  // Same playable hall, a closer arrival angle for reviewing the caretaker.
  player.x=.61-.885;player.z=12.92
  player.yaw=-.834;player.pitch=-.207
  return
 }
 const shift=limit((1.65-aspect)*1.5,0,1.16)
 player.x=views[0][2]+shift
 player.z=views[0][3]+shift*.32
 player.yaw=views[0][4]-Math.max(0,.82-aspect)*.75
}
function resize(){
 $('res').textContent=engine.resize($('quality').selectedIndex)+' · '+$('quality').value
 frameEntrance()
}
function preferences(){
 for(let id of ['flash','gi','shafts','reflects','sound','people'])opts[id]=$(id).checked
 for(let id of ['lens','motion','sharp','exposure'])opts[id]=+$(id).value
 $('ev').textContent=opts.exposure+' EV'
}
function mode(next){
 state=next;opts.playing=next==='walk';$('dialogue').hidden=true;$('capture').hidden=true
 $('welcome').hidden=$('veil').hidden=next!=='intro'
 $('settings').hidden=next==='pause'||(next==='walk'&&!coarse&&!!document.pointerLockElement)
 $('panel').hidden=next!=='pause';$('touch').hidden=next!=='walk'||!coarse
 $('hint').hidden=true;player.keys.clear();player.joy=[0,0];drag=null
 if(next==='walk'){
  canvas.focus()
  if(opts.sound)sound.open().catch(()=>hint('Sound unavailable'))
  if(!coarse&&canvas.requestPointerLock&&!document.pointerLockElement){
   try{canvas.requestPointerLock()?.catch(()=>hint('Drag to look · WASD to walk'))}catch{hint('Drag to look · WASD to walk')}
  }
 }else if(document.pointerLockElement)document.exitPointerLock()
}
function startOver(){player.start(start);mode('intro');frameEntrance()}
function save(){
 const hdr=engine.u.hdr.value
 engine.u.hdr.value=0;engine.draw(0,opts,player);engine.u.hdr.value=hdr
 canvas.toBlob(blob=>{
  if(!blob){hint('Capture unavailable');return}
  const a=$('stillFile');a.download='Vesper-'+player.room.type+'-'+Date.now()+'.jpg'
  if(a.hasAttribute('href'))URL.revokeObjectURL(a.href)
  a.href=URL.createObjectURL(blob);a.querySelector('img').src=a.href
  a.querySelector('span').textContent='Download JPEG · '+Math.ceil(blob.size/1024)+' KB'
  $('capture').hidden=false;a.click()
 },'image/jpeg',.97)
}
function toggle(id){$(id).checked=!$(id).checked;preferences()}
function interact(){
 if(!engine.people.chat&&player.near()&&player.climb()){lastHint=0;return}
 if(!engine.people.interact(player)&&!player.climb())hint('Move closer to a person or ladder')
 else lastHint=0
}
function conversation(now){
 const box=$('dialogue'),{chat}=engine.people
 box.hidden=!chat
 if(chat){
  $('hint').hidden=true
  const p=chat.person
  box.children[0].textContent=p.name
  box.children[1].textContent=p.script[chat.index]
  box.children[2].textContent=chat.index+1===p.script.length?'E  ·  닫기':'E  ·  다음'
 }else if(now>lastHint){
  const p=player.near()?null:engine.people.nearest(player)
  hint(p?'E  ·  '+p.name+'  /  대화':player.near()?'E · Use ladder':'',120)
 }
}
function input(){
 if(!output.available){$('hdr').disabled=true;$('format').textContent='16-bit scene · SDR output · HDR unavailable'}
 $('hdr').onchange=async()=>{
  if(!$('hdr').checked){sdr();return}
  try{await output.enable()
   if($('hdr').checked){engine.u.hdr.value=1;$('format').textContent='16-bit scene · HDR output'}
  }catch{ sdr();$('format').textContent='HDR unavailable · SDR output' }
 }
 $('location').onchange=e=>{start=+e.target.value;startOver()}
 $('quality').onchange=resize;$('panel').oninput=preferences
 $('explore').onclick=$('resume').onclick=()=>mode('walk')
 $('settings').onclick=()=>mode('pause');$('close').onclick=()=>mode('walk')
 $('dismiss').onclick=()=>{$('capture').hidden=true}
 $('restart').onclick=startOver;$('save').onclick=save
 $('torch').onclick=()=>toggle('flash');$('climb').onclick=interact
 window.addEventListener('resize',resize)
 document.addEventListener('pointerlockchange',()=>{
  if(state==='walk'){if(!document.pointerLockElement)mode('pause');else $('settings').hidden=true}
 })
 document.addEventListener('keydown',e=>{
  if(e.code==='Escape'&&!e.repeat){mode(state==='pause'?'walk':'pause');return}
  if(state!=='walk')return
  player.keys.add(e.code)
  if(e.repeat)return
  if(e.code==='KeyF'){
   if(e.shiftKey)(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>hint('Full screen unavailable'))
   else toggle('flash')
  }
  if(e.code==='KeyG'){toggle('gi');hint('Bounced light '+(opts.gi?'on':'off'),1100)}
  if(e.code==='KeyE')interact()
 })
 document.addEventListener('keyup',e=>player.keys.delete(e.code))
 window.addEventListener('blur',()=>{if(state==='walk')mode('pause')})
 canvas.onpointerdown=e=>{if(state==='walk'){drag=e.pointerId;canvas.setPointerCapture(e.pointerId)}}
 canvas.onlostpointercapture=()=>{drag=null}
 document.addEventListener('pointermove',e=>{
  if(state==='walk'&&(document.pointerLockElement===canvas||drag===e.pointerId))player.turn(e.movementX*.00225,e.movementY*.00225)
 })
 let stick=$('stick')
 stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);stick.onpointermove(e)}
 stick.onpointermove=e=>{
  if(!stick.hasPointerCapture(e.pointerId))return
  let a=stick.getBoundingClientRect(),dx=e.clientX-a.x-a.width/2,dy=e.clientY-a.y-a.height/2,m=Math.max(38,Math.hypot(dx,dy))
  player.joy=[dx/m,dy/m];stick.firstChild.style.transform='translate('+38*dx/m+'px,'+38*dy/m+'px)'
 }
 stick.onlostpointercapture=()=>{player.joy=[0,0];stick.firstChild.style.transform=''}
}
function loop(now){
 const dt=limit((now-last)/1000,0,.065);last=now
 if(state==='walk'){
  player.update(dt,opts.motion)
  conversation(now)
 }
 sound.update(player,opts.sound&&state==='walk')
 engine.draw(state==='pause'?0:dt,opts,player)
 if(engine.u.hdr.value)try{output.show(canvas)}catch{sdr()}
 requestAnimationFrame(loop)
}
function fail(e){$('loading').hidden=false;$('status').textContent=String(e);document.querySelector('progress').hidden=true;console.error(e)}
async function init(){
 const embedded=$('baked')
 let data=embedded?Uint8Array.from(atob(embedded.textContent),v=>v.charCodeAt(0)):new Uint8Array(await (await fetch('./gi.bin')).arrayBuffer())
 if(data.byteLength!==137472)throw Error('Light data incomplete. Reload the page.')
 engine=new Engine(canvas,data,await loadLouis())
 engine.onFoot=(wet,distance,pan)=>{
  const level=.23/(1+distance*.45)
  sound.envelope(wet?1580:520,level,.31,0,limit(pan,-1,1))
  if(wet)sound.envelope(870,level*.18,.12,.08,limit(pan,-1,1),true)
 }
 player=new Walk(engine,wet=>sound.step(wet),id=>{if(state==='walk')hint(rooms[id].name)})
 if(coarse)$('quality').selectedIndex=1
 start=limit(parseInt(params.get('view'))||0,0,views.length-1);$('location').value=start
 preferences();resize();startOver();input()
 engine.draw(.016,opts,player)
 $('loading').hidden=true
 requestAnimationFrame(loop)
}
init().catch(fail)
