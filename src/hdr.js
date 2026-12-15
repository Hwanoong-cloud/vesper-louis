// Copy gamma-encoded quarter-range RGB out of WebGL. Expand in the last pass only.
export class Output{
 constructor(canvas,onLoss){
  this.canvas=canvas;this.onLoss=onLoss
  this.available=!!navigator.gpu&&matchMedia('(dynamic-range: high)').matches
 }
 async enable(){
  if(!this.available)throw Error('HDR display and WebGPU required')
  if(!this.device){
   let adapter=await navigator.gpu.requestAdapter();if(!adapter)throw Error('No GPU adapter')
   let device=await adapter.requestDevice(),ctx=this.canvas.getContext('webgpu')
   device.pushErrorScope('validation')
   ctx.configure({device,format:'rgba16float',toneMapping:{mode:'extended'},alphaMode:'opaque'})
   let code=`
   @vertex fn vs(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{
    let p=array<vec2f,3>(vec2f(-1,-1),vec2f(3,-1),vec2f(-1,3));
    return vec4f(p[i],0,1);
   }
   @group(0) @binding(0) var src:texture_2d<f32>;
   @fragment fn fs(@builtin(position) p:vec4f)->@location(0) vec4f {
    let c=textureLoad(src,vec2i(p.xy),0).rgb;
    return vec4f(pow(c,vec3f(2.2))*4.,1.);
   }`
   let module=device.createShaderModule({code})
   this.pipeline=await device.createRenderPipelineAsync({layout:'auto',vertex:{module,entryPoint:'vs'},fragment:{module,entryPoint:'fs',targets:[{format:'rgba16float'}]}})
   const problem=await device.popErrorScope()
   if(problem||ctx.getConfiguration?.()?.toneMapping?.mode!=='extended')throw Error('Extended output unavailable')
   this.ctx=ctx;this.device=device
   device.lost.then(()=>{this.device=null;this.texture=null;this.onLoss()})
   device.onuncapturederror=()=>this.onLoss()
  }
 }
 show(src){
  let d=this.device
  if(!this.texture||this.canvas.width!==src.width||this.canvas.height!==src.height){
   this.texture?.destroy()
   this.canvas.width=src.width;this.canvas.height=src.height
   this.size=[src.width,src.height,1]
   this.texture=d.createTexture({size:this.size,format:'rgba8unorm',usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.COPY_DST|GPUTextureUsage.TEXTURE_BINDING})
   this.bind=d.createBindGroup({layout:this.pipeline.getBindGroupLayout(0),entries:[{binding:0,resource:this.texture.createView()}]})
  }
  d.queue.copyExternalImageToTexture({source:src},{texture:this.texture},this.size)
  const encoder=d.createCommandEncoder(),pass=encoder.beginRenderPass({colorAttachments:[{view:this.ctx.getCurrentTexture().createView(),loadOp:'clear',storeOp:'store'}]})
  pass.setPipeline(this.pipeline);pass.setBindGroup(0,this.bind);pass.draw(3);pass.end();d.queue.submit([encoder.finish()])
  this.canvas.hidden=false
 }
}
