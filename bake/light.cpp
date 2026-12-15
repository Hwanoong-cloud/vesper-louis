// Offline diffuse path tracer. Units are metres, RGB values are linear.
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <stdint.h>
struct V{
 float x,y,z;
 float operator[](int i)const{return i==0?x:i==1?y:z;}
 V operator+(V a)const{return {x+a.x,y+a.y,z+a.z};}
 V operator-(V a)const{return {x-a.x,y-a.y,z-a.z};}
 V operator*(V a)const{return {x*a.x,y*a.y,z*a.z};}
 V operator*(float a)const{return {x*a,y*a,z*a};}
 float dot(V a)const{return x*a.x+y*a.y+z*a.z;}
 V cross(V a)const{return {y*a.z-z*a.y,z*a.x-x*a.z,x*a.y-y*a.x};}
 V unit()const{return *this*(1.f/sqrtf(dot(*this)+1e-20f));}
};
V low(V a,V b){return {fminf(a.x,b.x),fminf(a.y,b.y),fminf(a.z,b.z)};}
V high(V a,V b){return {fmaxf(a.x,b.x),fmaxf(a.y,b.y),fmaxf(a.z,b.z)};}
struct Tri{V a,b,c,col;};
struct Node{V lo,hi;int l,r,start,end;};
Node *nodes;Tri *tris;int nextNode=0;
int build(int start,int end){
 int id=nextNode++;Node &n=nodes[id];n.start=start;n.end=end;n.lo={1e5,1e5,1e5};n.hi=n.lo*-1;
 for(int i=start;i<end;i++){
  Tri t=tris[i];n.lo=low(n.lo,low(t.a,low(t.b,t.c)));n.hi=high(n.hi,high(t.a,high(t.b,t.c)));
 }
 if(end-start<=6)return id;
 V d=n.hi-n.lo;int k=d.y>d.x?1:0;if(d.z>d[k])k=2;
 float cut=(n.lo[k]+n.hi[k])*1.5f;int mid=start;
 for(int i=start;i<end;i++){
  Tri t=tris[i];if((t.a+t.b+t.c)[k]<cut){tris[i]=tris[mid];tris[mid++]=t;}
 }
 if(mid==start||mid==end)mid=(start+end)/2;
 n.l=build(start,mid);n.r=build(mid,end);return id;
}
int hit(V p,V d,float &limit,bool any=false){
 V inv={1/d.x,1/d.y,1/d.z};int stack[112]={0},count=1,result=-1;
 while(count){
  Node &n=nodes[stack[--count]];
  V a=(n.lo-p)*inv,b=(n.hi-p)*inv,i=low(a,b),o=high(a,b);
  if(fmaxf(0,fmaxf(i.x,fmaxf(i.y,i.z)))>fminf(limit,fminf(o.x,fminf(o.y,o.z))))continue;
  if(n.l){stack[count++]=n.r;stack[count++]=n.l;continue;}
  for(int j=n.start;j<n.end;j++){
   Tri &t=tris[j];V e=t.b-t.a,f=t.c-t.a,m=d.cross(f);
   float det=e.dot(m);if(fabsf(det)<1e-9f)continue;
   V offset=p-t.a;float u=offset.dot(m)/det;if(u<0||u>1)continue;
   V q=offset.cross(e);float v=d.dot(q)/det;if(v<0||v+u>1)continue;
   float l=f.dot(q)/det;if(l<.002f||l>=limit)continue;
   if(any)return j;limit=l;result=j;
  }
 }
 return result;
}
uint32_t seed=327;
float rnd(){seed^=seed<<13;seed^=seed>>17;seed^=seed<<5;return (seed>>8)*(1.f/16777216.f);}
V uniform(){float h=rnd()*2-1,t=rnd()*6.2831853f,r=sqrtf(1-h*h);return {r*cosf(t),h,r*sinf(t)};}
V sun;int bounces;
V trace(V p,V d){
 V weight={1,1,1},light={};
 for(int j=0;j<=bounces;j++){
  float l=120;int id=hit(p,d,l);
  if(id<0){if(j)light=light+weight*V{.47,.63,.84}*(.44f+.56f*fmaxf(0,d.y));break;}
  Tri t=tris[id];V n=(t.b-t.a).cross(t.c-t.a).unit();if(n.dot(d)>0)n=n*-1;
  weight=weight*t.col*.86f;p=p+d*l+n*.005f;
  float dot=n.dot(sun);l=100;
  if(dot>0&&hit(p,sun,l,true)<0)light=light+weight*V{7,4.68,2.39}*dot;
  if(j>1&&rnd()>.72f)break;
  if(j>1)weight=weight*(1.f/.72f);
  d=(uniform()+n).unit();
 }
 return light;
}
int main(int argc,char **argv){
 if(argc!=7)return 2;
 FILE *f=fopen(argv[1],"rb");if(!f)return 3;
 fread(&sun,sizeof(V),1,f);sun=sun.unit();
 int count=0;fread(&count,4,1,f);tris=(Tri*)calloc(count,sizeof(Tri));fread(tris,sizeof(Tri),count,f);
 nodes=(Node*)calloc(2*count,sizeof(Node));build(0,count);
 int total;fread(&total,4,1,f);int part=atoi(argv[3]),workers=atoi(argv[4]),samples=atoi(argv[5]);bounces=atoi(argv[6])-1;
 FILE *out=fopen(argv[2],"wb");if(!out)return 4;
 for(int i=0;i<total;i++){
  V pos,n;fread(&pos,sizeof(V),1,f);fread(&n,sizeof(V),1,f);
  if(i%workers!=part)continue;
  seed=1u+i*9586891u;V c={};
  for(int s=0;s<samples;s++)c=c+trace(pos,(uniform()+n).unit());
  for(int j=0;j<3;j++)fputc((int)fminf(255,255*sqrtf(c[j]/samples/1.5f)),out);
 }
 fclose(out);fclose(f);return 0;
}
