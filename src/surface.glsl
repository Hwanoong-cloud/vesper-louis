varying vec3 P,N,C;
varying vec2 UV;
varying float K;
uniform sampler2D painting;
uniform float label;
uniform vec2 gaze;
#ifdef WORKWEAR
uniform sampler2D clothNormal,nameTape;
#endif
vec3 bounced(vec3 normal){
 vec3 v=texture(volumeGI,(P+normal*.42+vec3(10,2,16))/vec3(20,14,32)).rgb;
 vec2 u=P.xz/vec2(20.,32.)+.5;float f=-1.;
 if(abs(P.y)<.1||abs(P.y+1.46)<.08)f=0.;
 if(abs(P.x)>9.4&&abs(normal.x)>.9){f=P.x<0.?1.:2.;u=vec2(P.y/8.5,P.z/32.+.5);}
 if(abs(P.z)>15.66&&abs(normal.z)>.92){f=P.z<0.?3.:4.;u=vec2(P.x/20.+.5,P.y/12.);}
 if(abs(abs(P.x)-6.)<.06&&P.y<0.){f=5.;u=vec2((P.y+1.45)/2.9+step(0.,P.x)*.5,P.z/23.+.5);}
 if(f>=0.&&decay>.5){
  u=clamp(u,vec2(.013),vec2(.987));u.y=(u.y+f)/6.;
  vec2 t=vec2(.011,.0013);
  v=mix(v,texture(surfaceGI,u).rgb*.52+.12*(texture(surfaceGI,u+t).rgb+texture(surfaceGI,u-t).rgb+texture(surfaceGI,u+vec2(t.x,-t.y)).rgb+texture(surfaceGI,u+vec2(-t.x,t.y)).rgb),.86);
 }
 return v*v*1.5;
}
void main(){
 int k=int(K+.45);
 if(mirrorPass>.5&&P.y<mirrorY+.002)discard;
 vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
 vec3 V=normalize(cameraPosition-P);
 if(k==15){
  vec3 c=pow(texture(trees,UV).rgb,vec3(2.2));
  gl_FragColor=vec4(mix(c*3.16+sky(-V)*(.044+c.r*.26),vec3(.01,.023,.065)+c*.055,night),1);return;
 }
 if(k==14){gl_FragColor=vec4(rose(vec2((P.z+16.)/4.,abs(P.x)>9.?(P.y-1.425)/6.35:P.x/4.))*3.,1);return;}
 if(k==19){gl_FragColor=vec4(film(UV,clock),1.);return;}
 if(k==20){gl_FragColor=vec4(phosphor(UV,clock+floor(P.z),C),1.);return;}
 if(k==9||k==17){gl_FragColor=vec4(C*(k==9?3.:9.),1);return;}
 if(k==10&&length((UV-.5)*vec2(2.5,2.))>.89)discard;
 if(k==18&&fract(P.y*2.+clock*4.+P.x*7.)>.69)discard;
 vec3 an=abs(n);
 vec2 st=an.y>.7?P.xz:an.x>an.z?P.zy:P.xy;
 vec3 c=C;
 if(k==16||label==1.)c=pow(texture(painting,UV).rgb,vec3(2.2));
 if(label>=2.){
  vec4 swatch=texture(painting,UV);
  if(label==6.&&swatch.a<.45)discard;
  c=swatch.rgb;
  if(label==2.){
   // Stubble follows bind-space cheeks, chin and upper lip through speech.
   vec3 b=vec3(abs(C.x),C.y,C.z);
   float grain=texture(noiseTex,UV*6.).r;
   float cheek=1.597+.064*smoothstep(.021,.089,b.x)+.007*(grain-.5);
   float beard=(1.-smoothstep(cheek-.014,cheek+.012,b.y))*smoothstep(1.54,1.568,b.y)*smoothstep(.035,.074,b.z);
   float lip=length((b.xy-vec2(.009,1.622-b.x*.24))*vec2(39.,138.));
   beard=max(beard,(1.-smoothstep(.29,1.26,lip))*smoothstep(.144,.153,b.z)*smoothstep(.0,.006,b.x)*.76);
   beard*=smoothstep(.007,.016,length(vec2(max(.0,b.x-.016),b.y-1.613)));
   float socket=length((b.xy-vec2(.032,1.683))*vec2(26.,53.));
   c*=1.-.21*(1.-smoothstep(.38,1.4,socket))*step(.085,b.z);
   c*=1.-.28*smoothstep(1.70,1.727,b.y);
   c*=mix(vec3(1.),vec3(.096,.11,.129)+.32*grain,beard*.78);
  }
  if(label==5.){
   // The high-resolution cornea covers the inner iris. Shade it on the outer shell.
   vec2 pupil=C.xy-vec2(sign(C.x)*.0302,1.6811)-gaze;
   float radius=length(pupil);
   float aa=clamp(fwidth(radius),.00018,.0019);
   float fibre=sin(32.*atan(pupil.y,pupil.x)+radius*510.);
   vec3 iris=vec3(.145,.075,.032)*(.88+.16*fibre);
   iris*=1.-.82*smoothstep(.0042,.006,radius);
   iris=mix(vec3(.006,.005,.004),iris,smoothstep(.0023-aa,.0023+aa,radius));
   c=mix(iris,vec3(.61,.53,.47),smoothstep(.006-aa,.006+aa,radius));
   c*=1.-.4*smoothstep(.0,.005,pupil.y);
  }
  if(label==6.)c+=vec3(.022,.014,.01);
  if(label==3.){
   float denim=smoothstep(.012,.09,c.b-c.r);
   vec3 uniformColor=mix(c*vec3(.062,.124,.147),vec3(2.1,.407,.045)*dot(c,vec3(.12,.53,.35)),denim);
   float band=abs(abs(C.y-.245)-.026);
   #ifdef WORKWEAR
    vec3 d1=dFdx(P),d2=dFdy(P);
    vec2 t1=dFdx(UV),t2=dFdy(UV);
    vec3 ax=cross(d2,n),ay=cross(n,d1);
    vec3 T=ax*t1.x+ay*t2.x,B=ax*t1.y+ay*t2.y;
    vec3 bump=texture(clothNormal,UV).rgb*2.-1.;
    n=normalize(n+.69*(bump.x*T+bump.y*B)*inversesqrt(max(1.e-18,max(dot(T,T),dot(B,B)))));
    vec2 tag=(C.xy-vec2(.034,1.317))/vec2(.092,.025)+.5;
    vec3 lettering=pow(texture(nameTape,tag).rgb,vec3(2.2));
    if(C.z>.144&&all(lessThan(abs(tag-.5),vec2(.5))))uniformColor=lettering;
   #endif
   c=mix(uniformColor,vec3(.69,.64,.45),denim*(1.-smoothstep(.008,.01,band)));
  }
 }
 float scale=1.,rough=.78,metal=0.,ao=1.;
 float weather=fb(st*1.8+vec2(71,32));
 float grunge=fb(st*11.);
 float streak=fb(st*vec2(24.,.8));
 vec4 micro=texture(noiseTex,st*.197);
 float grit=micro.r-.5;
 float stain=smoothstep(.49,.82,weather*.6+grunge*.22+streak*.18+grit*.14);
 float rust=0.;
 vec2 tilt=vec2(0.);
 if(k==1||k==5||k==12){
  vec2 lattice=st*(k==1?3.5:k==12?1.2:5.)+.017;
  vec2 tile=floor(lattice),f=fract(lattice);
  float tint=rand(tile+34.21);
  vec2 edges=min(f,1.-f);
  float seam=min(edges.x,edges.y);
  float aa=min(.16,fwidth(seam)*.76);
  float joint=smoothstep(.011-aa,.034+aa,seam);
  tilt+=(1.-smoothstep(.0001,.065,edges))*(sign(f-.5))*.18;
  tilt+=vec2(tint-.5,rand(tile+2.11)-.5)*.031;
  float chipped=decay*smoothstep(.68,.8,weather*.56+grunge*.27+tint*.21+grit*.14+.12*(1.-joint));
  if(k==5){
   if(an.y>.7&&abs(P.x)<5.5&&abs(P.z)<pool.y-1.){
    float a=abs(mod(P.x+1.1,2.2)-1.1);
    if(a<.114||(abs(abs(P.z)-pool.y+1.45)<.105&&a<.55))c=vec3(.011,.042,.045);
   }
   if(an.y<.6){
    if(abs(P.y+.33)<.099)c*=vec3(.11,.28,.3);
    c*=mix(vec3(.94,.91,.74),vec3(.44,.73,.71),smoothstep(.65,1.37,-P.y));
    c*=1.-.42*decay*smoothstep(.45,.68,streak)*exp(-abs(P.y+.58)*1.82);
   }
  }
  if(k==12){c*=.74+.22*sin(14.*weather+st.y*2.+st.x);joint=1.;}
  c*=.73+.37*tint;
  c=mix(vec3(.116,.104,.084),c,joint);
  c=mix(c,vec3(.092,.082,.06)*(.37+grunge),chipped);
  rough=mix(.17,.66,max(chipped,1.-joint))+.16*grunge;
  ao*=.59+.41*joint;
 }else if(k==2||k==6){
  rust=decay*smoothstep(.34,.68,grunge*.76+streak*.24+.25*grit);
  c=mix(c,vec3(.27,.069,.014)*grunge,rust);metal=1.-rust*.82;rough=.22+rust*.54;
 }else if(k==3||k==7){
  c*=.66+.55*n2(st*vec2(7.,134.))+.12*sin(st.y*163.);
  if(k==7)c*=.46+.54*smoothstep(.01,.13,fract(st.y*5.+st.x*2.));
 }else if(k==11)rough=.37;
 if(k<21&&k!=10&&label<.5){
  if(k==0||k==1||k==5||k==7){
   float runoff=fb(st*vec2(45.,1.4)+streak*.71);
   float rain=smoothstep(.49,.71,runoff*.72+weather*.38)*decay;
   if(abs(n.y)<.8)c*=1.-rain*vec3(.48,.56,.68);
   float chip=decay*smoothstep(.64,.72,.54*grunge+.21*weather+.25*micro.w);
   c=mix(c,vec3(.085,.071,.05),chip*.68);
  }
  float damp=decay*(.76*stain+.27*smoothstep(.6,.77,streak));
  c*=mix(vec3(1),vec3(.24,.16,.091),damp);
  c*=.94+(grit*.46+(grunge-.5)*.74+weather*.25-.085)*(.38+decay*.73);
  c=max(c,vec3(.004));
 }
 if(k>=21){
  rough=k==23?.43:k==24?.58:.88;
  if(k==21)c*=(.78+.18*micro.g+.12*weather)*(1.-.27*stain);
 }
 vec3 tangent=normalize(cross(n,abs(n.y)>.92?vec3(0,0,1):vec3(0,1,0)));
 tilt+=(micro.gb-.5)*(.034+.067*rough);
 vec3 normal=normalize(n+tilt.x*tangent+tilt.y*cross(n,tangent));
 if(k<21&&n.y>.7){
  for(int i=0;i<2;i++)if(i<peopleCount){
   vec3 d=feet[i]-P;
   ao*=1.-.79*exp(-dot(d.xz,d.xz)*10.-abs(d.y)*9.);
  }
 }
 float floorAO=smoothstep(0.,.47,abs(P.y));
 if(abs(n.y)<.7)ao*=.52+.48*floorAO;
 ao*=.55+.45*smoothstep(.0,1.23,min(10.-abs(P.x),16.-abs(P.z))+.11);
 if(P.y<-.9&&n.y>.8)ao*=.58+.42*smoothstep(.0,.46,min(pool.x-abs(P.x),pool.y-abs(P.z)));
 vec3 ambient=vec3(.045,.062,.11)*(.41+.49*sat(normal.y)+.4*sat(-normal.x));
 ambient+=vec3(.076,.099,.13)*sat(-normal.x)*exp(-.17*(P.x+10.));
 vec3 indirect=bounced(n)*gi;
 vec3 result=(ambient+indirect*.99)*ao;
 float ndl=sat(dot(normal,sun)),nv=sat(dot(normal,V));
 float vis=sunlit(P,n);
 vec3 sunlight=vec3(7.,4.68,2.39)*incoming(P)*vis;
 if(P.y<pool.z&&abs(P.x)<pool.x&&abs(P.z)<pool.y)sunlight*=vec3(.9,.87,.79)*(.85+caustics(P.xz)*.46);
 vec3 H=normalize(V+sun);float nh=sat(dot(normal,H));
 float a2=pow(rough,4.);
 float spec=a2/max(.00009,pow(nh*nh*(a2-1.)+1.,2.));
 vec3 F=mix(vec3(.044),c,metal);F+=(1.-F)*pow(1.-sat(dot(V,H)),5.);
 result=(result*c+sunlight*ndl*(c*(1.-.56*metal)+spec*F*.56))*(1.-night*.987);
 if(cinema>.5){
  float range=length(P-vec3(0,4.,-11.));
  result+=c*(vec3(.046,.079,.144)+vec3(1.,.66,.31)*(1.7+.13*sin(clock*4.))/(1.+.021*range*range));
  result+=c*vec3(.86,.054,.013)*smoothstep(3.,8.,abs(P.x))*.4;
 }else if(night>.01){
  result+=c*(vec3(.09,.18,.48)*(.4+sat(n.y))+.34*gi*indirect);
  for(int i=0;i<2;i++){
   vec2 a=vec2((i==0?-7.24:7.24)-P.x,3.12-P.y);
   result+=c*(i==0?vec3(.03,2.8,6.):vec3(6.,.09,1.7))*(.3+.7*sat(dot(normal,normalize(vec3(a,0.)))))/(1.+dot(a,a)*.22);
  }
 }
 if(k>=21){
  vec3 edge=vec3(.77,.57,.35)*pow(1.-nv,3.)*(.12+.48*sat(dot(n,sun)));
  float key=sat(dot(normal,normalize(vec3(-1.,.77,.37))));
  float top=sat(normal.y*.5+.5);
  float occlusion=mix(.38,1.,top);
  result*=occlusion;
  result+=c*(vec3(.043,.046,.062)*top+vec3(.36,.288,.174)*key*key)+edge*.32;
  if(label==5.)result+=vec3(.6,.58,.47)*pow(sat(dot(n,normalize(V+vec3(-.39,.57,.78)))),84.);
  if(k==22)result+=c*vec3(.18,.111,.087)*(.28+.72*sat(nv))*(.22+.78*top);
  if(k==23)result+=vec3(.26,.214,.161)*pow(sat(dot(normal,normalize(V+vec3(-.7,.6,.31)))),28.);
  if(k==21)result+=vec3(.085,.074,.071)*pow(1.-nv,2.)*top;
 }
 if(flash>.5){
  vec3 delta=eye-P;float cone=dot(normalize(-delta),dir);
  float strength=45.*(smoothstep(.86,.962,cone)*.28+.72*smoothstep(.947,.995,cone))/(1.+dot(delta,delta)*.21);
  result+=c*strength*sat(dot(normal,normalize(delta)))*vec3(1.,.91,.75);
  vec3 from=bouncePos-P;
  result+=c*bounceColor*gi*(.15+.85*sat(dot(normal,normalize(from))))/(1.+dot(from,from));
 }
 if(k==8&&abs(P.z)>15.6&&P.y>3.2&&P.y<4.2)result+=c*.28;
 if(k==10)result+=c*vec3(.41,.32,.09)*vis;
 if(k==18)result+=vec3(.2,.29,.32);
 gl_FragColor=vec4(result,1.);
}
