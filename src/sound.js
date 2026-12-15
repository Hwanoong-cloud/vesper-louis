// Synthetic field recordings. All sources are constructed in memory.
export class HallAudio{
 async open(){
  if(this.ctx){await this.ctx.resume();return}
  const c=this.ctx=new AudioContext()
  const master=this.master=c.createGain();master.gain.value=0;master.connect(c.destination)
  this.bus=c.createGain();this.bus.gain.value=.66;this.bus.connect(master)
  const echo=this.echo=c.createConvolver()
  const ir=c.createBuffer(2,c.sampleRate*3,c.sampleRate)
  for(let j=0;j<2;j++){
   const data=ir.getChannelData(j)
   for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.exp(-i*2.6/c.sampleRate)*(i<.024*c.sampleRate?0:1)
  }
  echo.buffer=ir;this.reverb=c.createGain();this.reverb.gain.value=.53
  this.bus.connect(echo).connect(this.reverb).connect(master)
  const noise=this.noise=c.createBuffer(1,c.sampleRate*4,c.sampleRate)
  const data=noise.getChannelData(0)
  for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1
  const channel=(hz,quality,type='bandpass')=>{
   let a=c.createBufferSource();a.buffer=noise;a.loop=true
   let f=c.createBiquadFilter();f.type=type;f.frequency.value=hz;f.Q.value=quality
   let pan=c.createStereoPanner(),gain=c.createGain();gain.gain.value=0
   a.connect(f).connect(pan).connect(gain).connect(this.bus);a.start(0,Math.random()*3)
   return {pan,gain}
  }
  this.wind=channel(340,.8,'lowpass');this.shower=channel(3120,.59);this.pool=channel(1260,1.8)
  this.motor=c.createGain();this.motor.gain.value=0;this.motor.connect(this.bus)
  for(let hz of [48,96.6,145.1]){
   const osc=c.createOscillator();osc.frequency.value=hz
   osc.connect(this.motor);osc.start()
  }
  this.next=0
  await c.resume()
 }
 envelope(freq,volume,length,offset,pan=0,drop=false){
  if(!this.ctx)return
  const c=this.ctx,t=c.currentTime+offset
  const g=c.createGain(),stereo=c.createStereoPanner()
  stereo.pan.value=pan;g.connect(stereo).connect(this.bus)
  g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(volume,t+.006);g.gain.exponentialRampToValueAtTime(.00001,t+length)
  if(drop){
   let a=c.createOscillator();a.frequency.setValueAtTime(freq,t);a.frequency.exponentialRampToValueAtTime(freq*1.56,t+.063)
   a.connect(g);a.start(t);a.stop(t+length)
  }else{
   let a=c.createBufferSource(),f=c.createBiquadFilter();a.buffer=this.noise;f.type='lowpass';f.frequency.value=freq
   a.connect(f).connect(g);a.start(t,Math.random()*3);a.stop(t+length)
  }
 }
 step(wet){
  this.envelope(275,.74,.33,0);this.envelope(wet?2330:1270,.175,.24,.046)
  if(wet)for(let i=0;i<7;i++)this.envelope(430+Math.random()*1160,.028,.14,.063+i*.019,Math.random()-.5,true)
 }
 update(p,on){
  let c=this.ctx;if(!c)return
  let t=c.currentTime,id=p.room.id
  const slew=(param,x)=>param.setTargetAtTime(x,t,.13)
  slew(this.master.gain,on?.64:0)
  let z=p.z,x=p.x,local=id===2
  let water=local?.2/(1+Math.abs(Math.abs(x)-5.8)*.23):.007+.046*Math.exp(-Math.abs((2-id)*40+z)*.056)
  slew(this.shower.gain.gain,water)
  slew(this.shower.pan.pan,local?Math.sin(p.yaw+1.4)*Math.sign(x)*.62:Math.sin(p.yaw)*.77)
  slew(this.motor.gain,.036*Math.exp(-Math.abs((1-id)*40+z)*.085)+.0012)
  slew(this.wind.gain.gain,.125+.045*Math.sin(t*.39))
  slew(this.wind.pan.pan,-Math.cos(p.yaw)*.52)
  slew(this.pool.gain.gain,p.room.w?(.019+.008*Math.sin(t*1.42))*(id===13?4.4:1):0)
  slew(this.reverb.gain,Math.abs(z)>15?.23:p.room.w?.77:.42)
  if(on&&t>this.next){
   this.next=t+1.2+Math.random()*6.1
   this.envelope(605+Math.random()*260,.05,.28,.05,Math.sin(t),true)
   if(Math.random()<.24)this.envelope(550,.23,.23,.43,-.8)
  }
 }
}
