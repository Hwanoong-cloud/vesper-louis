varying vec2 uv0;
uniform sampler2D imageTex;
uniform vec2 pixel,sunUV;
uniform float portal,exposure,lens,sharp,hdr,glare;
float hash(vec2 a){return fract(52.982*fract(dot(a,vec2(.06711056,.00583715))));}
vec3 curve(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){
 vec2 p=uv0*2.-1.;float radius=dot(p,p);
 vec2 q=uv0+.5*p*lens*(radius-.98)*.035;
 vec2 shift=lens*radius*.00092*p;
 vec3 base=texture(imageTex,q).rgb;
 vec3 soft=.25*(texture(imageTex,q+vec2(pixel.x,0.)).rgb+texture(imageTex,q-vec2(pixel.x,0.)).rgb+texture(imageTex,q+vec2(0.,pixel.y)).rgb+texture(imageTex,q-vec2(0.,pixel.y)).rgb);
 vec3 c=vec3(texture(imageTex,q-shift).r,base.g,texture(imageTex,q+shift).b);
 c+=clamp((base-soft)*sharp,-base*.38,base*.4);
 vec3 bloom=vec3(0);
 for(int j=0;j<4;j++){
  vec3 b=textureLod(imageTex,q,float(j)+2.).rgb;bloom+=max(b-.68,vec3(0))*.024;
 }
 c+=bloom;
 vec2 ray=(q-sunUV)*vec2(pixel.y/pixel.x,1.);
 float angle=atan(ray.y,ray.x),d=length(ray);
 float flare=pow(abs(cos(5.*angle+.68)),100.)*exp(-22.*d)*1.45+exp(-9.*d)*.58+exp(-64.*d)*3.1;
 c+=glare*vec3(1.,.69,.26)*flare;
 c*=exp2(exposure)*(.93-.29*radius*lens);
 c=mix(c,vec3(dot(c,vec3(.25,.69,.06))),.11);
 vec3 outColor=curve(max(vec3(0),c));
 if(hdr>.5)outColor=(outColor+max(vec3(0),c-1.)/(c+3.)*2.5)*.25;
 outColor=pow(outColor,vec3(.45455));
 outColor+=(hash(gl_FragCoord.xy)-.5)*.026;
 outColor*=1.-lens*.96*smoothstep(.994,1.018,max(abs(p.x),abs(p.y))+.008*radius);
 gl_FragColor=vec4(outColor*portal,1.);
}
