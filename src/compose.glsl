varying vec2 uv0;
uniform mat4 invVP,mirrorVP,deckVP;uniform sampler2D deckTex;
uniform sampler2D airTex;
uniform sampler2D frame,depth,mirror;
uniform vec2 pixel;
uniform float shafts,reflects;
uniform vec3 impacts[6];
vec3 world(vec2 uv,float z){
 vec4 p=invVP*vec4(uv*2.-1.,z*2.-1.,1.);return p.xyz/p.w;
}
vec2 waves(vec2 p){
 vec2 a=vec2(clock*.101,-clock*.074);
 vec2 f=texture(noiseTex,p*.0073+a*.041).rg-.5;
 f+=texture(noiseTex,p*.016-a*.071).rg*.47-.235;
 f+=.37*sin(p.yx*8.63+p.xy*3.22+clock*1.16+f);
 for(int j=0;j<6;j++){
  vec2 d=p-impacts[j].xy;float l=length(d);float t=clock-impacts[j].z;
  f+=d/(l+.01)*sin(l*27.-t*39.)*exp(-abs(l-t*1.55)*3.-t*.87)*6.;
 }
 return f+seaside*vec2(sin(p.x*1.7+clock*1.6),cos(p.y*2.33+clock*2.1))*2.4;
}
void main(){
 vec2 uv=uv0;float z=texture(depth,uv).x;
 vec3 P=world(uv,z),ray=normalize(P-eye);
 float dist=min(58.,length(P-eye));
 #ifdef AIR_PASS
 float ds=min(dist,34.)/54.;float v=rand(gl_FragCoord.xy);
 float sum=0.;
 for(int i=0;i<54;i++){
  vec3 p=eye+ray*(float(i)+v)*ds;
  if(abs(p.x)<10.&&abs(p.z)<16.&&p.y<11.5)sum+=visibleSun(p);
 }
 gl_FragColor=vec4(sum*ds,dist,0.,1.);return;
 #else
 vec3 col=texture(frame,uv).rgb;
 if(z>=.999999)col=sky(ray);
 float t=(pool.z-eye.y)/min(ray.y,-.00001);
 vec3 w=eye+ray*t;
 bool water=ray.y<0.&&t>0.&&t<dist&&abs(w.x)<pool.x&&abs(w.z)<pool.y;
 float gloss=0.;
 vec2 wobble=vec2(0.);
 if(water){
  float wet=fb(w.xz*.93);
  float fill=mix(1.,smoothstep(.29,.52,wet+.033),decay);
  if(pool.w>1.3&&t<dist-.46)fill=1.;
  wobble=waves(w.xz)*mix(.017,.003,decay)*fill;
  vec2 shift=uv+wobble*.51;
  float deep=clamp(dist-t,0.,4.);
  vec3 bottom=texture(frame,shift).rgb;
  vec3 trans=exp(-vec3(1.36,.39,.23)*deep);
  col=mix(col,bottom*trans+vec3(.025,.171,.18)*(1.-trans),fill);
  gloss=fill*(.26+.72*pow(1.-sat(-ray.y),2.5));P=w;dist=t;
 }else if(abs(P.y)<.044&&abs(P.x)<10.&&abs(P.z)<16.){
  float s=fb(P.xz*.83);
  gloss=(.19+.79*smoothstep(.45,.56,s))*(.094+.85*pow(1.-sat(-ray.y),2.));
  wobble=(texture(noiseTex,P.xz*.082).rg-.5)*.0061;
 }
 if(gloss>0.&&reflects>.5){
  vec4 a=(water?mirrorVP:deckVP)*vec4(P,1.);vec2 q=a.xy/a.w*.5+.5+wobble;
  vec3 ref=water?texture(mirror,q).rgb:texture(deckTex,q).rgb;
  float edge=min(min(q.x,q.y),1.-max(q.x,q.y));
  col=mix(col,ref,gloss*smoothstep(0.,.025,edge));
 }
 float fog=1.-exp(-dist*.0066);
 col=mix(col,mix(vec3(.089,.094,.124),vec3(.022,.033,.09),night),fog);
 if(seaside>.5&&water){
   float surf=sin(w.z*2.8+1.43*clock+2.8*fb(w.xz));
   col+=vec3(.56,.67,.69)*smoothstep(.67,.98,surf)*smoothstep(4.3,7.,abs(w.x))*smoothstep(.4,.69,fb(w.xz*12.));
 }
 if(shafts>.5){
  float sum=0.,norm=0.;
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
   vec2 air=texture(airTex,uv+vec2(i,j)*pixel*3.).rg;
   float k=1./(1.+abs(air.y-dist)*.26);
   sum+=air.x*k;norm+=k;
  }
  float cosine=sat(dot(sun,ray));
  col+=vec3(1.,.74,.41)*sum/norm*(.0033+.041*pow(cosine,12.))*(1.-night);
  col+=vec3(.115,.109,.086)*flash*pow(sat(dot(dir,ray)),24.)*min(1.,dist*.093);
 }
 gl_FragColor=vec4(col,1.);
 #endif
}
