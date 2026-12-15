uniform sampler2D noiseTex, shadowTex, surfaceGI, trees;
uniform highp sampler3D volumeGI;
uniform mat4 sunVP;
uniform sampler2D peopleMap;
uniform vec3 feet[2];
uniform int peopleCount;
uniform vec3 sun,eye,dir,bouncePos,bounceColor;
uniform vec4 pool;
uniform float cinema,seaside,clock,night,decay,gi,flash,stained,buoy,mirrorY,mirrorPass;
float sat(float x){return clamp(x,0.,1.);}
float rand(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float n2(vec2 st){return textureLod(noiseTex,(st+.5)/1024.,0.).r;}
float fb(vec2 st){return n2(st)*.5+n2(st*2.14)*.26+n2(st*4.22)*.14+n2(st*8.52)*.07+n2(st*16.93)*.03;}
float visibleSun(vec3 p){
 vec3 q=(sunVP*vec4(p,1.)).xyz*.5+.5;
 return step(q.z-.00035,texture(shadowTex,q.xy).r);
}
float sunlit(vec3 p,vec3 N){
 vec3 q=(sunVP*vec4(p+.024*N,1.)).xyz*.5+.5;
 vec2 pix=1./vec2(textureSize(shadowTex,0));
 float sum=0.;
 for(int i=0;i<8;i++){
  float a=float(i)*2.4;vec2 uv=q.xy+pix*vec2(cos(a),sin(a))*sqrt(float(i)+.4)*.76;
  sum+=step(q.z-.00011,texture(shadowTex,uv).r);
 }
 if(peopleCount>0){
  float clear=0.;
  vec2 t=1./vec2(textureSize(peopleMap,0));
  for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)
   clear+=step(q.z-.0004,texture(peopleMap,q.xy+vec2(x,y)*t*.69).r);
  sum*=clear/9.;
 }
 return sum*.125;
}
vec3 rose(vec2 st){
 st=fract(st)-.5;float a=atan(st.y,st.x),d=length(st);
 float f=sin(a*8.)*.08+.25;float line=min(abs(d-f),min(abs(d-.41),abs(d-.095)));
 vec3 col=mix(vec3(.01,.37,.78),vec3(.04,.81,.51),step(0.,sin(a*16.)));
 if(d<f)col=mix(vec3(1.,.38,.03),vec3(.81,.021,.096),step(.12,d));
 if(d>.41)col=vec3(.42,.065,.71);
 return col*mix(.054,1.,smoothstep(.002,.012,line));
}
vec3 incoming(vec3 p){
 vec2 q=p.zy+sun.zy*(10.+p.x);
 return mix(vec3(1.),rose(vec2((q.x+16.)/4.,(q.y-1.425)/6.35))*2.,stained);
}
vec3 sky(vec3 d){
 vec3 skyCol=mix(vec3(1.1,1.,.84),vec3(.31,.58,.88),smoothstep(-.05,1.,d.y));
 float a=max(dot(d,sun),0.);
 return (skyCol*2.4+vec3(1.,.70,.34)*(pow(a,12.)*3.1+pow(a,540.)*13.+pow(a,62000.)*390.))*mix(vec3(1),vec3(.008,.013,.046),night);
}
float caustics(vec2 uv){
 vec2 a=uv*4.+clock*.62;
 for(int i=0;i<3;i++)a+=sin(a.yx*1.51+clock*.7+float(i));
 return pow(.5+.5*cos(a.x+a.y*.46),5.)*.67+pow(.5+.5*sin(a.y),8.)*.38;
}
