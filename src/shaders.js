export const atmosphere=`
uniform sampler2D skyTex,noiseTex;
uniform vec3 sun,hero,lamp,beam;
uniform float time,focus,ending,pulse,mirror;
uniform vec3 origin;
const float pi=3.14159265;
float sat(float x){return clamp(x,0.,1.);}
float bright(vec3 a){return dot(a,vec3(.28,.58,.14));}
vec3 skyColor(vec3 d){
 float f=max(0.,dot(sun,d));
 vec2 uv=vec2(.612+(atan(d.x,-d.z)-atan(sun.x,-sun.z))*.159155+time*.000057,
  asin(clamp(d.y,0.,.9999))*.63662);
 vec3 base=texture2D(skyTex,uv).rgb;
 float h=smoothstep(0.,.48,d.y);
 base=(base-.52)*1.42+.50;
 base=mix(base,vec3(.37,.48,.56)*(.32+bright(base)),.25);
 base*=vec3(.78,.91,1.);
 base+=vec3(.24,.15,.062)*pow(f,5.);
 base=mix(vec3(.73,.72,.66)+pow(f,5.)*vec3(.31,.154,.05),base,smoothstep(-.03,.18,d.y));
 base+=vec3(1.,.65,.28)*(.22*pow(f,24.)+.34*pow(f,250.)+1.18*smoothstep(.99979,.99989,f));
 base+=ending*vec3(.3,.18,.08);
 return base;
}
vec3 air(vec3 c,vec3 p,vec3 d,float dist){
 float s=max(0.,dot(sun,d));
 float l=exp(-max(0.,p.y)*.044);
 vec3 tint=mix(vec3(.47,.57,.635),vec3(.68,.74,.74),l);
 tint+=vec3(.35,.18,.065)*pow(s,4.)+vec3(.3,.19,.08)*pow(s,28.);
 float fog=1.-exp(-dist*(.0023+.00335*l));
 fog=mix(fog,1.,smoothstep(290.,950.,dist)*.83);
 return mix(c,tint,fog);
}
`
export const vertex=`
attribute vec4 pigment;
varying vec3 wp,wn;
varying vec4 col;
varying vec2 tex;
uniform float time;
void main(){
 vec4 local=vec4(position,1.);
 vec3 n=normal;
 #ifdef USE_INSTANCING
 local=instanceMatrix*local;
 mat3 im=mat3(instanceMatrix);
 n=im*(n/vec3(dot(im[0],im[0]),dot(im[1],im[1]),dot(im[2],im[2])));
 #endif
 wp=(modelMatrix*local).xyz;
 wn=normalize((vec4(normalMatrix*n,0.)*viewMatrix).xyz);
 col=pigment;tex=uv;
 if(pigment.w==6.){
   wp.x+=.17*uv.y*uv.y*(sin(wp.z*1.5+time*2.+wp.x)+.7*sin(wp.x*3.+time*3.));
 }
 if(pigment.w==12.){
   wp.z+=uv.x*(.28*sin(wp.x*4.-time*4.)+.16*sin(time*3.+wp.y*4.));
   wp.y+=uv.x*.18*sin(wp.x*5.-time*2.);
 }
 gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}
`
export const fragment=atmosphere+`
varying vec3 wp,wn;
varying vec4 col;
varying vec2 tex;
uniform mat4 shadowProj;
uniform sampler2D scan0,scan1,fir,shadeMap, rock,rockN,soil,soilN,wall,wallN,logo;
uniform vec4 sites[5];
float shade(vec3 n){
 vec3 p=(shadowProj*vec4(wp+n*.056,1.)).xyz*.5+.5;
 if(any(greaterThan(abs(p-.5),vec3(.499))))return 1.;
 float tot=0.;
 float bias=.00020;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
  vec2 uv=p.xy+vec2(float(i),float(j))*.00032;
  tot+=step(p.z-bias,texture2D(shadeMap,uv).r);
 }
 float edge=smoothstep(.435,.498,max(abs(p.x-.5),abs(p.y-.5)));
 return mix(tot/9.,1.,edge);
}
vec3 tri(sampler2D t,vec3 p,vec3 w){
 return texture2D(t,p.zy).rgb*w.x+texture2D(t,p.xz).rgb*w.y+texture2D(t,p.xy).rgb*w.z;
}
vec3 triN(sampler2D t,vec3 p,vec3 w,vec3 n,float scale){
 vec2 a=texture2D(t,p.zy).xy-.5,b=texture2D(t,p.xz).xy-.5,c=texture2D(t,p.xy).xy-.5;
 return normalize(n+scale*(vec3(0.,a.yx)*w.x+vec3(b.x,0.,b.y)*w.y+vec3(c,0.)*w.z));
}
// The barbs grow away from the quill. Irregular partings are cut in feather
// coordinates so that they remain attached to the vane when it twists.
vec3 flightFeather(vec3 n,vec3 d){
 float u=abs(tex.x),v=tex.y,rank=col.g,seed=col.b;
 float dx=min(.36,fwidth(tex.x));
 float barb=v-.155*pow(u,1.14)*(1.11-v*.72)+.011*sin(12.*v+seed+u*2.)*u;
 float cut=barb*(22.-3.7*rank)+seed+step(0.,tex.x)*17.;
 float h=fract(sin(dot(vec2(floor(cut),seed),vec2(47.81,171.14)))*8931.06);
 float fibers=barb*(172.-32.*rank)+seed;
 float fidelity=1.-smoothstep(.17,.68,fwidth(fibers));
 float fringe=.045+.016*rank;
 float grain=texture2D(noiseTex,vec2(u*.036,barb*1.22+seed)).b;
 float split=pow(h,6.)*(1.-smoothstep(.005,.048,abs(fract(cut)-.5)));
 if(u>1.-fringe*grain-.37*split*smoothstep(.45,.95,v))discard;
 float barbLight=fidelity*sin(fibers*6.283);
 float rib=1.-smoothstep(.009,.04+dx*.4,u);
 vec3 r=reflect(d,n);
 float depth=mix(.47,.96,smoothstep(.15,.95,v))+.048*rank/4.;
 float face=sat(dot(n,-d));
 float fres=pow(1.-face,3.);
 float back=pow(sat(dot(d,sun)),3.);
 float sheen=exp(-abs(r.y-.12)*10.)*.20+.34*pow(sat(dot(r,sun)),31.);
 float soft=.67+.17*max(0.,n.y)+.14*max(0.,dot(n,sun))+.07*shade(n);
 float web=.90-.31*pow(u,2.)+.089*tanh(tex.x*7.);
 float lacuna=1.-.16*smoothstep(.82,1.,u)-.29*split;
 vec3 c=mix(vec3(.49,.58,.66),vec3(.90,.91,.96),.58*depth+.16*r.y);
 c*=depth*web*soft*lacuna*col.r*(.915+.17*grain+.074*barbLight);
 c+=vec3(.86,.9,1.)*(sheen+.12*fres)*(.4+.6*depth);
 c+=vec3(1.,.93,.77)*back*(.032+.12*u)*smoothstep(.65,1.,v);
 float metal=rib*(1.-smoothstep(.72,.998,v));
 float crease=1.-smoothstep(.002,.039+.42*dx,abs(tex.x+.068));
 c*=1.-crease*.24*(1.-v*.67);
 c+=.031*exp(-abs(u-.65)*6.)+.046*pow(sat(1.-u),2.);
 c+=.043*max(0.,tanh((rank-1.)*1.4));
 c=mix(c,vec3(.89,.91,1.)*(.75+.52*sheen),metal*.68);
 return c;
}
void main(){
 if(mirror>.5&&wp.y<-.1)discard;
 vec3 delta=wp-cameraPosition;
 float dist=length(delta); vec3 d=delta/dist;
 vec3 n=normalize(wn);
 if(!gl_FrontFacing)n=-n;
 vec3 orig=n;
 vec3 weights=pow(abs(n),vec3(5.));weights/=dot(weights,vec3(1.));
 float mode=col.w;
 if(mode==16.){
   gl_FragColor=vec4(air(flightFeather(n,d),wp,d,dist),1.);
   return;
 }
 vec3 albedo=col.rgb;
 vec3 p=wp;
 vec3 fine=texture2D(noiseTex,(wp.xz+wp.y*vec2(.41,.85))*.053).rgb;
 float ao=1.;
 float metal=.0,gloss=20.;
 if(mode==17.){
   vec3 q=wp*.071;
   float striae=tri(rock,q,weights).g;
   albedo*=.51+1.06*striae;
   n=triN(rockN,q,weights,n,.37);
   metal=.12;
 }else if(mode==14.||mode==15.){
   vec2 uv=vec2(tex.x,1.-tex.y);
   float value=mode==14.?texture2D(scan0,uv).r:texture2D(scan1,uv).r;
   n=triN(rockN,p*.51,weights,n,1.26);
   albedo=albedo*(value*1.62+.09)*(.47+.94*tri(rock,p*.33,weights).r);
   ao=.66+.65*value;metal=.17;
 }else if(mode==13.){
  float leaf=texture2D(fir,tex).r;
  if(leaf<.23)discard;
  albedo*=(.35+leaf*1.24)*(.69+.55*tex.y);
  n=normalize(vec3(.2*n.x,.8,.2*n.z));
 }else if(mode==2.||mode==1.||mode>=19.){
   p=(p+sin(p.zxy*.29)*.23)*.176;
   vec3 a=tri(rock,p,weights);
   float grass=mode==2.?smoothstep(.35,.82,n.y):0.;
   n=triN(rockN,p,weights,n,1.55);
   if(mode!=2.){n=triN(rockN,p*3.74,weights,n,1.06);a*=tri(rock,p*4.9,weights)*1.32+.48;}
   float r=bright(a);
   a=mix(a,vec3(r),.66)*vec3(.86,.9,.96);
   a*=.53+fine.r*.56;
   if(grass>.0){
    vec2 t=wp.xz*.245;
    vec3 diff=texture2D(soil,t).rgb;
    vec3 bump=texture2D(soilN,t).rgb;
    diff*=mix(vec3(.66,.71,.55),vec3(1.4,1.13,.82),albedo.r)*(.71+fine.g*.59);
    a=mix(a,diff,grass);
    n=normalize(mix(n,normalize(orig+vec3(bump.x-.5,0.,bump.y-.5)*1.65),grass));
   }else if(mode!=2.){a*=albedo*1.28;}
   ao=.76+.35*smoothstep(.17,.58,r);
   albedo=a;
   metal=.085+.18*(1.-smoothstep(0.,2.,wp.y));
 }else if(mode==0.||mode==10.){
   vec3 q=wp*.28;
   albedo*=tri(wall,q,weights)*1.58;
   n=triN(wallN,q,weights,n,.68);
   float course=fract(wp.y*2.);
   if(mode==0.&&abs(orig.y)<.8){
    float joint=fract((wp.x+wp.z)*.83+floor(wp.y*2.)*.5);
    albedo*=.83+.17*smoothstep(.0,.052,min(course,joint));
   }
   if(mode==10.){albedo*=.74+.28*smoothstep(.0,.18,course);metal=.25;}
   albedo*=.81+fine.r*.38;
 }else if(mode==8.){
   vec3 q=wp*.012;
   n=triN(rockN,q,weights,n,1.5);
   float snow=smoothstep(.32,.80,n.y+fine.b*.38-.28+(wp.y-80.)*.005);
   albedo=mix(vec3(.24,.28,.33)*(.55+tri(rock,q,weights).r),vec3(.89,.91,.94),snow);
 }else if(mode==6.){
   n=normalize(vec3(.26*orig.x,.83,.26*orig.z));
   ao=.42+.62*tex.y;
 }else if(mode==3.||mode==11.){
   albedo*=.75+fine.b*.5; metal=mode==11.?.68:.33;gloss=55.;
 }else if(mode==7.||mode==12.){
   albedo*=.84+.32*texture2D(noiseTex,(wp.xz+wp.yy)*1.4).r;metal=.08;
 }
 float lit=shade(orig);
 float ndl=max(0.,dot(n,sun));
 float facing=max(0.,dot(n,-d));
 float rim=pow(1.-facing,3.);
 vec3 H=normalize(sun-d);
 vec3 ambient=mix(vec3(.26,.245,.245),vec3(.62,.716,.83),n.y*.5+.5);
 vec3 direct=vec3(1.13,.84,.52)*(ndl*.91+.09)*lit;
 if(mode==6.||mode==12.)direct+=vec3(.73,.50,.23)*lit*pow(max(0.,dot(d,sun)),3.);
 vec3 color=albedo*(direct+ambient)*ao;
 color+=metal*lit*vec3(1.,.76,.48)*pow(max(0.,dot(n,H)),gloss);
 color+=rim*(metal+.06)*vec3(.46,.59,.75);
 if(mode==5.){
   vec3 r=reflect(d,n);
   color=mix(albedo,skyColor(r),.23+.52*rim)+.06*fine.b;
 }
 if(mode==4.)color=albedo;
 if(mode==7.){
   float weave=texture2D(noiseTex,(wp.xz+wp.yy)*2.3).b;
   color*=.81+.32*weave;
   color+=pow(1.-facing,4.)*(.08+.16*max(n.y,.0));
 }
 float blob=length(wp.xz-hero.xz);
 if(mode!=7.&&mode!=4.)color*=1.-.69*exp(-blob*blob*3.1-abs(wp.y-hero.y)*2.5);
 // A single cone in world space. The relief and the exposed silver use the same incidence.
 float cavern=(1.-smoothstep(8.,19.,distance(wp.xz,vec2(-6.,76.))));
 vec3 backLight=normalize(vec3(-.49,.81,.14));
 float shaft=exp(-pow(abs(wp.x+.48*wp.y-4.2),2.)*.25);
 float bounce=max(0.,dot(n,backLight));
 vec3 steep=color*.65+albedo*pow(bounce,2.)*(.64+shaft*.86);
 steep+=vec3(.39)*pow(1.-facing,4.)*max(0.,n.y+.27);
 if(mode==7.)steep=albedo*(.42+2.39*pow(bounce,2.))+.41*pow(rim,.81)*max(0.,n.y+.55)+.061*max(n.y,.0);
 if(mode!=4.)color=mix(color,steep,cavern);
 vec3 lv=wp-lamp;
 float len=length(lv);
 float spot=dot(beam,lv/len);
 float power=(.19*smoothstep(.78,.958,spot)+.49*smoothstep(.918,.997,spot)+.32*smoothstep(.991,.999,spot))*(1.-smoothstep(8.,26.,len))*focus;
 float reflected=.27+.85*max(0.,dot(n,-lv/len));
 if(mode>=19.)color*=.82-.32*power;
 color+=vec3(1.,.85,.50)*power*reflected*(albedo*.74+.107);
 if(mode>=19.){
   int i=int(mode+.2)-20;
   vec4 site=sites[i];
   vec2 uv=(wp.xy-site.xy)*.51+.5;
   if(max(abs(uv.x-.5),abs(uv.y-.5))<.5&&wp.z>site.z){
    float mask=texture2D(logo,uv).r*(1.-smoothstep(.46,.5,max(abs(uv.x-.5),abs(uv.y-.5))));
    float front=smoothstep(.02,.33,orig.z);
    color*=1.-mask*front*(.137+.44*power);
    color+=front*mask*vec3(1.58,1.24,.62)*(.013+power*.61+site.w)*(.29+fine.b*.74)*(.44+reflected*.9);
   }
 }
 float gap=length(wp-vec3(-10.,16.,73.));
 if(dist>5.&&mode<19.)color+=vec3(.37)*exp(-.037*gap*gap)*smoothstep(5.,11.,dist);
 float wave=abs(distance(origin,wp)-pulse);
 if(pulse>0.) color+=vec3(1.,.72,.34)*exp(-wave*.88)*(1.-smoothstep(7.,70.,pulse))*.78;
 color=air(color,wp,d,dist);
 gl_FragColor=vec4(color,1.);
}
`


export const waterVert=`
varying vec3 wp;
uniform float time;
void main(){
 wp=position;
 wp.y+=.097*sin(wp.x*.89+time)+.11*sin(dot(wp.xz,vec2(.42,.26))+time*1.55)+.046*cos(wp.z*1.7-time*1.2);
 gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}`
export const waterFrag=atmosphere+`
uniform sampler2D sea,reflectMap,bathymetry;
uniform mat4 reflectProj;
varying vec3 wp;
void main(){
 vec3 d=normalize(wp-cameraPosition);
 float dist=distance(wp,cameraPosition);
 vec2 p=wp.xz;
 vec3 a=texture2D(sea,p*.017+vec2(time*.009,.0)).rgb;
 vec3 b=texture2D(sea,p.yx*.042-time*.013).rgb;
 vec3 c=texture2D(sea,p*.13+time*.023).rgb;
 vec2 off=(a.xy-.5)*.43+(b.xy-.5)*.25+(c.xy-.5)*.14;
 off.x+=.046*cos(p.x*.89+time);
 vec3 n=normalize(vec3(off.x,1.,off.y));
 float f=pow(1.-max(.0,dot(n,-d)),3.);
 vec4 q=reflectProj*vec4(wp,1.);
 vec2 u=q.xy/q.w*.5+.5+off*vec2(.067,.22);
 vec3 refl=texture2D(reflectMap,clamp(u,.002,.998)).rgb;
 vec3 body=vec3(.043,.157,.187)*(.66+.52*a.b);
 vec3 col=mix(body,refl,.21+f*.67);
 col+=vec3(1.85,1.39,.83)*pow(max(0.,dot(reflect(d,n),sun)),350.);
 float depth=texture2D(bathymetry,p/400.+.5).r;
 float froth=texture2D(noiseTex,p*.055+off*.05+vec2(.0,time*.016)).r;
 float shore=smoothstep(.12,.56,depth+.093*sin(p.y*1.8+time*2.)+.15*froth);
 col+=vec3(.23,.54,.55)*shore*.48;
 col=mix(col,vec3(.82,.9,.85),smoothstep(.71,1.12,froth+.53*shore+.25*b.z)*(.08+.83*shore));
 gl_FragColor=vec4(air(col,wp,d,dist*.49),1.);
}
`
export const fullVert=`varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`
export const blurFrag=`
varying vec2 vUv;
uniform sampler2D source;
uniform vec2 dir;
uniform float threshold;
void main(){
 vec3 c=vec3(0.);
 for(int i=-5;i<=5;i++){
   vec3 s=texture2D(source,vUv+dir*float(i)).rgb;
   c+=max(s-vec3(threshold),vec3(0.))*exp(-float(i*i)*.105);
 }
 gl_FragColor=vec4(c*.186,1.);
}
`
export const gradeFrag=`
varying vec2 vUv;
uniform vec2 px,solar;
uniform sampler2D beauty,depthTex,bloom,wide;
uniform float time,focus,flash,ray,ending,plate;
uniform sampler2D noiseTex;
float depth(vec2 uv){return .09/(1.000064-texture2D(depthTex,uv).r);}
float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
void main(){
 vec2 uv=vUv;
 float l=depth(uv);
 float grain=hash(uv/px+mod(time,1.)*26.);
 float ao=0.;
 float a=hash(uv/px)*6.28;
 float scale=clamp(380./l,3.,42.);
 for(int i=0;i<10;i++){
   a+=2.4;
   vec2 ss=vec2(cos(a),sin(a))*px*scale*(float(i)+1.)*.10;
   float dz=l-depth(uv+ss);
   ao+=smoothstep(.014,.16,dz)*(1.-smoothstep(.18,1.75,dz));
 }
 vec3 c=texture2D(beauty,uv).rgb;
 vec2 edge=px*.63;
 vec3 nw=texture2D(beauty,uv-edge).rgb,se=texture2D(beauty,uv+edge).rgb;
 vec3 ne=texture2D(beauty,uv+vec2(edge.x,-edge.y)).rgb,sw=texture2D(beauty,uv-vec2(edge.x,-edge.y)).rgb;
 c=mix(c,(nw+ne+sw+se)*.25,smoothstep(.10,.65,length(nw-se)+length(ne-sw))*.44);
 c*=1.-.044*ao;
 c+=texture2D(bloom,uv).rgb*.40+texture2D(wide,uv).rgb*.39;
 float light=0.;
 if(ray>0.){
  for(int i=0;i<16;i++){
    vec2 u=mix(uv,solar,(float(i)+grain)*.050);
    light+=smoothstep(270.,750.,depth(u));
  }
  c+=ray*vec3(1.,.71,.44)*.012*light*max(0.,1.-length(uv-solar)*1.32);
 }
 c=max(vec3(0.),c*.998);
 c=mix(c,1.-.23*exp(-(c-.77)*4.35),step(.77,c));
 c=(c-.415)*1.16+.416;
 float lum=dot(c,vec3(.28,.57,.15));
 // Print density. A silver image is built from a local unsharp mask and a fibrous emulsion.
 vec2 paper=vec2(uv.x*px.y/px.x,uv.y);
 vec3 pulp=texture2D(noiseTex,paper*1.46).rgb-.5;
 float scatter=hash(floor(uv/(px*1.68))+floor(time*8.)*.013)-.5;
 vec2 jitter=px*(pulp.xy*3.4+vec2(scatter,grain-.5));
 vec3 sampled=texture2D(beauty,uv+jitter).rgb;
 float boundary=dot(sampled-(nw+sw+ne+se)*.25,vec3(.27,.6,.13));
 float edgeGlow=dot(texture2D(bloom,uv).rgb,vec3(.3,.57,.13));
 float shadow=dot(uv-.5,uv-.5);
 float density=lum+boundary*.59+.049*pulp.r+.092*pulp.b-.114*shadow;
 float salt=(grain-.5)*.119+scatter*.088;
 float separation=clamp((density-.085)*1.34,0.,1.);
 float contrast=smoothstep(.044,.78,density+salt*.61);
 float silver=mix(separation,contrast,.71);
 silver+=smoothstep(.15,.64,density)*.062;
 silver+=max(0.,boundary)*.34;
 silver=clamp(silver,0.,1.);
 vec3 ink=vec3(.208,.194,.155);
 vec3 base=vec3(.953,.915,.755);
 vec3 printColor=mix(ink,base,silver);
 printColor+=vec3(.78,.75,.64)*salt*(.28+.53*silver);
 printColor+=vec3(.48,.55,.43)*pulp.g*.115;
 printColor+=.124*edgeGlow;
 vec3 alternate=mix(vec3(.116,.126,.129),vec3(.901,.907,.873),silver)+salt*.36;
 vec3 finalTone=plate<0.?vec3(.068+.883*smoothstep(.24,.71,silver)+salt*.48):mix(alternate,printColor,plate);
 gl_FragColor=vec4(mix(finalTone,vec3(.959,.924,.772),flash*.86),1.);
}
`
