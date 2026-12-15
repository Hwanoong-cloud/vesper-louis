// Film loop and phosphor graphics drawn in the materials' own coordinates.
vec3 film(vec2 uv,float time){
 float t=floor(time*18.)/18.;
 vec2 p=uv*2.-1.;
 p.x+=.002*(rand(vec2(t,1.))-.5);
 float sea=step(p.y,-.21);
 float v=mix(p.y,-p.y-.42,sea);
 vec2 a=vec2(p.x*1.91,v);
 float flicker=sin(183.*p.y+sin(p.x*32.+t)*1.7+t*3.+n2(uv*vec2(33.,315.))*5.);
 a.x+=sea*(.031*flicker+.017*sin(177.*p.y+5.*t));
 float sunDisk=1.-smoothstep(.295,.303,length(a-vec2(.56,.33)));
 float fog=.61+.13*sin(.36*t+4.*p.x+v*.3);
 vec3 c=mix(vec3(.97,.6,.22),vec3(.094,.18,.33),smoothstep(-.2,.94,v));
 c+=vec3(1.,.73,.42)*sunDisk*2.;
 for(int j=0;j<4;j++){
  float i=float(j);
  float x=a.x*1.54+t*(.08+.05*i)+2.83*i;
  float h=sin(x)*.24+sin(x*2.83)*.084+cos(x*6.9)*.03+cos(x*17.)*.018;
  if(v<h+.27-.188*i)c=mix(vec3(.02,.06,.12),vec3(.55,.44,.3),fog*(1.-.294*i));
 }
 c*=mix(1.,.48+.082*flicker,sea);
 float dust=rand(floor(uv*vec2(580,310))+t);
 c*=.84+dust*.27;
 c+=step(.998,dust)*.17;
 c+=.134*step(.999,rand(vec2(floor(p.x*560.),floor(t*2.))));
 return c*(1.-.27*dot(p,p))*(1.12+rand(vec2(t,1.))*.09);
}
vec3 phosphor(vec2 uv,float time,vec3 dye){
 vec2 p=uv*2.-1.;
 vec2 cell=floor((p+1.)*44.)/44.-1.;
 float road=1.-smoothstep(.023,.047,abs(abs(cell.x-.18*sin(6.*cell.y+time))-mix(.77,.01,cell.y+1.)));
 float lines=step(.92,fract(1./max(.024,-cell.y)*1.3+time*1.65));
 float horizon=step(0.,cell.y)*step(cell.y,.03);
 float star=step(.995,rand(floor(cell*80.)))*step(0.,cell.y);
 vec3 c=dye*(horizon+star+step(cell.y,0.)*(.4*lines+road));
 if(length(cell-vec2(.12,.36))<.315&&fract(cell.y*14.)>.22)c=vec3(1.,.19,.08);
 return (.31+sin(uv.y*403.)*.13+.46)*c*1.71+vec3(.012,.002,.042);
}
