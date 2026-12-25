/* ---------- GRAFİK EFEKTLERİ: 16 ayar, her biri 0 kapalı, 1 düşük, 2 orta, 3 yüksek ----------
   Yeni efekt eklemek için GFX listesine satır, gfxApply içine etkisi. Yağmur yalnız görüntüdür, yol tutuşunu değiştirmez. */
const GFX=[['noise','Asfalt ve beton dokusu'],['normal','Çatlak ve kabarıklık'],['rough','Islak ve kuru zemin'],['ao','Köşe ve temas gölgesi'],['shadow','Yumuşak gölge'],['rain','Yağmur, kar, yaprak'],
 ['ssr','Islak yolda yansıma'],['mblur','Hareket bulanıklığı'],['rim','Kenar parlaması'],['fog','Sis ve far ışığı'],['bloom','Işıyan yüzeyler'],['aces','Sinema renkleri'],['lens','Kameraya düşen damlalar'],['car','Araba kiri ve çizikleri'],['skid','Lastik izleri'],['model','Gerçek eşya modelleri']];
const GP=[['Sade',[0,2,0,0,2,0,0,0,0,0,1,2,0,0,1,0]],['Düşük',Array(16).fill(1)],['Orta',Array(16).fill(2)],['Yüksek',Array(16).fill(3)]],gfx={};
{const v=GP[matchMedia('(pointer:coarse)').matches?1:2][1];let o={};try{o=JSON.parse(localStorage.turbinoGfx||'{}')||{}}catch{}
 GFX.forEach(([k],i)=>{gfx[k]=Number.isInteger(o[k])&&o[k]>=0&&o[k]<4?o[k]:k==='mblur'&&matchMedia('(prefers-reduced-motion:reduce)').matches?0:v[i]})}

/* görüntü hattı: HDR hedef → parlama → ton eşleme, renk ayarı, hızda kenar bulanıklığı */
const RT=(s=0)=>new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:s,depthBuffer:s>0}),rtA=RT(4),rtB=RT(),rtC=RT(),qScene=new THREE.Scene(),qCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
const pass=(u,f)=>new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D t;'+f});
const brightM=pass({t:{value:rtA.texture}},'void main(){vec3 c=min(texture2D(t,u).rgb,vec3(12.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.1,2.4,l),1.);}'),
 blurM=pass({t:{value:null},d:{value:new THREE.Vector2()}},'uniform vec2 d;void main(){vec3 c=texture2D(t,u).rgb*.2;for(int i=1;i<6;i++){float f=float(i),w=.16*exp(-f*f*.09);c+=(texture2D(t,u+d*f*1.6).rgb+texture2D(t,u-d*f*1.6).rgb)*w*.82;}gl_FragColor=vec4(c,1.);}'),
 outM=pass({t:{value:rtA.texture},b:{value:rtB.texture},b2:{value:null},b3:{value:null},bk:{value:new THREE.Vector3()},s:{value:0},a:{value:2},z:{value:0},px:{value:new THREE.Vector2()},dl:{value:0},T:{value:0}},`uniform vec2 px;uniform float T;uniform int dl;vec3 dh(vec2 p){return fract(sin(vec3(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)),dot(p,vec2(419.2,371.9))))*43758.5);}
 vec2 lens(vec2 q){vec2 o=vec2(0.);float as=px.y/px.x;for(int i=0;i<=dl;i++){float f=float(i);vec2 g=q*vec2(as,1.)*(3.2+f*2.1)+f*7.7;if(i==1)g.y+=T*.10;vec2 c=floor(g);vec3 r=dh(c+f*13.);float l=fract(T*(.07+r.z*.06)+r.x*9.);if(r.y>.34)continue;vec2 d=fract(g)-.5-(r.xy-.31)*.5;d.y*=.86;float R=(.07+.11*r.z)*smoothstep(0.,.05,l)*smoothstep(1.,.55,l),m=length(d);if(m<R)o-=d*(1.-m*m/(R*R))*.34;}return o*(.12+1.5*smoothstep(.06,.42,dot(q-.5,q-.5)*2.));}
 uniform sampler2D b,b2,b3;uniform float s,z;uniform int a;uniform vec3 bk;void main(){vec2 q=u-.5;float e=dot(q,q);vec2 lo=dl>0?lens(u):vec2(0.);vec3 c=texture2D(t,clamp(u+lo,.001,.999)).rgb;
 if(s>.01){float k=smoothstep(.06,.4,e)*s*.055;for(int i=1;i<6;i++)c+=texture2D(t,u-q*k*float(i)).rgb;c/=6.;}
 if(a>2&&dot(lo,lo)==0.){vec3 o=texture2D(t,u+vec2(px.x,0.)).rgb+texture2D(t,u-vec2(px.x,0.)).rgb+texture2D(t,u+vec2(0.,px.y)).rgb+texture2D(t,u-vec2(0.,px.y)).rgb;c=max(c+(c-o*.25)*clamp(.3/(.4+dot(c,vec3(.33))),0.,.3),0.);}
 c+=texture2D(b,u).rgb*bk.x+texture2D(b2,u).rgb*bk.y+texture2D(b3,u).rgb*bk.z;c*=1.-e*.42;
 /* 12) ACES: düşük hızlı eğri, orta tam eğri, yüksek tam eğri + netlik + film greni */
 if(a==0)c=clamp(c*toneMappingExposure*.8,0.,1.);else if(a==1){c*=toneMappingExposure*.62;c=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);}else c=ACESFilmicToneMapping(c);gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 if(a==0)return;
 vec3 g=gl_FragColor.rgb;float l=dot(g,vec3(.3,.59,.11));g=mix(vec3(l),g,.94);g=mix(g,g*g*(3.-2.*g),.28);g*=mix(vec3(.96,.99,1.04),vec3(1.03,1.,.95),l);if(a>2)g+=(fract(sin(dot(gl_FragCoord.xy+z,vec2(12.9898,78.233)))*43758.5453)-.5)*.014;gl_FragColor=vec4(g,1.);}`),qMesh=new THREE.Mesh(new THREE.PlaneGeometry(2,2),outM);qMesh.frustumCulled=false;qScene.add(qMesh);
const run=(m,to)=>{qMesh.material=m;renderer.setRenderTarget(to);renderer.render(qScene,qCam)};

/* 1-2) gürültüden pişen dokular: bir kez ekran kartında çizilir, sonra ucuza okunur.
   nT: r büyük lekeler, g çatlak, b taş taneleri, a orta leke. nN: yüzey eğimi */
const NOISE=`float h1(vec2 p,float P){p=mod(p,P);return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec2 h2(vec2 p,float P){return vec2(h1(p,P),h1(p+vec2(37.,17.),P));}
float vn(vec2 p,float P){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(i,P),h1(i+vec2(1,0),P),f.x),mix(h1(i+vec2(0,1),P),h1(i+vec2(1,1),P),f.x),f.y);}
float fbm(vec2 q,float P,int o){float a=.5,r=0.,s=0.;for(int i=0;i<o;i++){r+=a*vn(q*P,P);s+=a;P*=2.;a*=.52;q+=.137;}return clamp((r/s-.5)*1.9+.5,0.,1.);}
float vor(vec2 q,float P){vec2 p=q*P,i=floor(p),f=fract(p),mg,mr;float md=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),r=g+h2(i+g,P)-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}
 md=9.;for(int y=-2;y<3;y++)for(int x=-2;x<3;x++){vec2 g=mg+vec2(x,y),r=g+h2(i+g,P)-f;if(dot(mr-r,mr-r)>1e-5)md=min(md,dot(.5*(mr+r),normalize(r-mr)));}return md;}
float crack(vec2 q){vec2 w=vec2(fbm(q,9.,4),fbm(q+.31,9.,4))-.5;float a=smoothstep(.035,.004,vor(q+w*.09,4.))*smoothstep(.42,.6,fbm(q+.6,3.,2));float b=smoothstep(.045,.01,vor(q+w*.05+.4,11.))*smoothstep(.6,.72,fbm(q+.2,4.,3));return max(a,b*.8);}
float stone(vec2 q){vec2 p=q*96.,i=floor(p),f=fract(p);float m=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y);m=min(m,length(g+h2(i+g,96.)-f));}return 1.-smoothstep(.15,.75,m);}
float hgt(vec2 q){return fbm(q,5.,5)*.55+stone(q)*.022-crack(q)*.2;}`;
let nT=null,nN=null;
function bake(res){const mk=(f)=>{const t=new THREE.WebGLRenderTarget(res,res,{depthBuffer:false,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,anisotropy:res>600?8:2});const m=pass({t:{value:null}},NOISE+f);run(m,t);m.dispose();return t};
 const a=nT,b=nN;nT=mk('void main(){gl_FragColor=vec4(fbm(u,3.,6),crack(u),stone(u),fbm(u+.5,12.,5));}');nN=mk('void main(){float e=1./1024.,h=hgt(u);vec2 g=vec2(hgt(u+vec2(e,0.))-h,hgt(u+vec2(0.,e))-h)/e;gl_FragColor=vec4(clamp(g*.035+.5,0.,1.),h,1.);}');renderer.setRenderTarget(null);U.nT.value=nT.texture;U.nN.value=nN.texture;a?.dispose();b?.dispose()}
const U={nT:{value:null},nN:{value:null},uT:windU,uN:{value:0},uB:{value:0},uR:{value:0},uW:{value:0},uD:{value:0},uRim:{value:new THREE.Vector4()},uRL:{value:0},uE:{value:0},uS:{value:0},uCar:{value:0}};
const PARS='varying vec3 vWP,vLP;uniform sampler2D nT,nN;uniform float uT,uN,uB,uR,uW,uD,uRL,uE,uS,uCar;uniform vec4 uRim;\n';
function patch(m,key,f,ex={},pre='',vd='',vb=''){const old=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{old.call(m,s,r);Object.assign(s.uniforms,U,ex);s.vertexShader='varying vec3 vWP,vLP;\n'+vd+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{vec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvWP=(modelMatrix*wq).xyz;vLP=position;'+vb+'}');let q=s.fragmentShader;for(const[a,b]of Object.entries(f(m)))q=q.replace(`#include <${a}>`,`#include <${a}>\n`+b);s.fragmentShader=PARS+pre+q};m.customProgramCacheKey=()=>key;m.needsUpdate=true}
/* kar örtüsü: yukarı bakan her yüzeyde birikir, yolda ince ve yer yer */
const SNOW=(road)=>`if(uS>0.){float sn=smoothstep(.45,.8,dot(normalize(vNormal),(viewMatrix*vec4(0.,1.,0.,0.)).xyz)*(gl_FrontFacing?1.:-1.)),nz=texture2D(nT,vWP.xz/31.).r*.6+texture2D(nT,vWP.zx/9.).a*.4;sn*=${road?'smoothstep(.34,.62,nz)*.78':'smoothstep(.12,.32,nz)*.97'};diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.84,.90)*(.86+nz*.22),sn);}`;
/* 3) zemin: kind 1 asfalt, 2 beton, 0 diğer. mir: su birikince ayna olma payı */
const ground=(m,kind,mir)=>patch(m,'zemin'+kind+'|'+mir,()=>({
 color_fragment:`vec2 gp=vWP.xz;float up=smoothstep(.75,.95,abs(dot(normalize(vNormal),(viewMatrix*vec4(0.,1.,0.,0.)).xyz))),pud=0.,damp=0.,crk=0.,sto=0.;vec4 na=texture2D(nT,gp/42.);
 #if ${kind}>0
 if(uN>0.){vec4 nb=texture2D(nT,gp.yx/19.+.37);sto=texture2D(nT,gp/11.).b;crk=max(na.g,uN>1.?nb.g*.7:0.)*up;float l=na.a*.6+nb.r*.4;if(uN>2.)l=l*.8+texture2D(nT,gp/5.1).a*.2;
  vec3 q=${kind===1?'mix(vec3(.052,.054,.06),vec3(.235,.235,.24),l)*(.86+sto*.34)':'mix(vec3(.2,.195,.185),vec3(.5,.49,.465),l)*(.93+sto*.1)'};float lum=dot(diffuseColor.rgb,vec3(.33));
  diffuseColor.rgb=mix(diffuseColor.rgb,q*(${kind===1?'.55+lum*2.4':'.45+lum*1.35'}),.86*up)*(1.-crk*.72);}
 #endif
 if(uR>0.){float r=na.r;if(uR>1.)r=r*.82+texture2D(nT,gp/13.+.2).a*.18;float th=mix(.12,.5,uW);pud=smoothstep(th,th-.07,r)*step(.01,uW)*up*${mir.toFixed(2)};damp=max(smoothstep(th+.22,th,r)*step(.01,uW),uD*.8)*mix(.4,1.,up);damp=max(damp,pud);diffuseColor.rgb*=1.-damp*${kind===1?'.3':'.32'}-pud*.2;}`+SNOW(kind>=0&&mir>0),
 roughnessmap_fragment:`if(uR>0.){float dry=clamp(roughnessFactor+(na.a-.5)*.34-sto*.1,.05,1.);roughnessFactor=mix(dry,min(dry,.4),damp*${Math.min(1,.25+mir).toFixed(2)});roughnessFactor=mix(roughnessFactor,.05,pud);}`,
 normal_fragment_maps:`{vec3 X=(viewMatrix*vec4(1.,0.,0.,0.)).xyz,Z=(viewMatrix*vec4(0.,0.,1.,0.)).xyz;vec2 g=vec2(0.);
 #if ${kind}>0
 if(uB>0.){g=(texture2D(nN,gp/42.).xy-.5)*.62;if(uB>1.)g+=(texture2D(nN,gp.yx/19.+.37).yx-.5)*.34;if(uB>2.)g+=(texture2D(nN,gp/6.3).xy-.5)*.22;g*=up;}
 #endif
 vec3 flatN=normalize(vNormal);normal=normalize(mix(normal-g.x*X-g.y*Z,flatN,pud*.94));
 if(uR>2.&&uD>0.&&pud>.05){vec2 o=vec2(0.);for(int k=0;k<2;k++){vec2 p=gp*(1.1+float(k)*.7)+float(k)*7.3,c=floor(p);float r=fract(sin(dot(c,vec2(41.3,289.1)))*4375.5),t=fract(uT*.9+r);vec2 d=fract(p)-.5-(vec2(fract(r*17.),fract(r*31.))-.5)*.4;float l=length(d),w=sin((l-t*.5)*42.)*smoothstep(.09,0.,abs(l-t*.5))*(1.-t);o+=d/max(l,.01)*w;}normal=normalize(normal+(o.x*X+o.y*Z)*.22*pud);}}`,
 dithering_fragment:`gl_FragColor.a=1.-up*smoothstep(.52,.07,roughnessFactor)*(uR>0.?1.:.8);`}));
const GM=[['asphalt',1,1],['beton',2,.8],['cobble',0,.8],['paver',0,.9],['path',0,.35],['wood',0,.45],['kaucuk',0,.6],['izgara',0,.3],['parke',0,0],['fayans',0,0],['grass',0,0]];for(const[k,a,b]of GM)ground(M[k],a,b);
/* 9) kenar ışığı: arabalarda düşükten, sahne eşyalarında ortadan itibaren */
const RIM=(min)=>({metalnessmap_fragment:'',lights_fragment_end:`float rimF=pow(1.-saturate(dot(normal,normalize(vViewPosition))),uRim.w);`,aomap_fragment:`if(uRL>=${min}.){float wy=dot(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz);totalEmissiveRadiance+=uRim.rgb*rimF*(.3+.7*smoothstep(-.3,.8,wy));}`});
const rimPatch=(m,min)=>patch(m,'kenar'+min,()=>min>1?{...RIM(min),color_fragment:SNOW(0)}:RIM(min));for(const k of['paint','gloss','metal'])rimPatch(CM[k],1);rimPatch(tireM,1);for(const k of['gloss','metal'])rimPatch(M[k],2);
for(const k of['kum','roof','wall','bark','leaf','card','flat'])patch(M[k],'kar'+(k==='card'),()=>({color_fragment:SNOW(0)}));
patch(M.glass,'cam',()=>({emissivemap_fragment:'totalEmissiveRadiance*=.25+1.1*smoothstep(.35,.7,texture2D(nT,floor(vWP.xz/14.)/9.3).r);'}));M.glass.emissive.set(0xffb45e);M.glass.emissiveIntensity=0;
pm.uniforms.e={value:0};pm.uniforms.l={value:1};pm.fragmentShader=pm.fragmentShader.replace('varying vec4 c;','varying vec4 c;uniform float e,l;').replace('vec4(c.rgb,a*c.a)','vec4(c.rgb*(mix(l,1.,smoothstep(.3,.6,max(c.r,c.b)-min(c.r,c.b)))+e*smoothstep(.45,.85,c.r-c.b)),a*c.a)');pm.needsUpdate=true;

/* 6) yağmur: damlaların yeri tamamen ekran kartında hesaplanır, kamera etrafında döner */
const rainG=new THREE.InstancedBufferGeometry(),RN=[0,1800,4500,10000];{rainG.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,0,0,1,0,0,1,1,0,-1,1,0]),3));rainG.setIndex([0,1,2,0,2,3]);const a=new Float32Array(RN[3]*4);for(let i=0;i<a.length;i++)a[i]=Math.random();rainG.setAttribute('s',new THREE.InstancedBufferAttribute(a,4))}
const rainU={uT:windU,c:{value:V()},gy:{value:0},px:{value:.002},v:{value:V()}};
const rainM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:rainU,vertexShader:`attribute vec4 s;uniform float uT,px;uniform vec3 c,v;varying float a;varying float y;
 void main(){vec3 B=vec3(44.,26.,44.),fall=vec3(3.,-(30.+s.w*12.),1.5);vec3 p=mod(s.xyz*B+fall*uT-c,B)-B*.5;p+=c+vec3(0.,5.,0.);vec3 d=(fall-v*.55)*.028;vec4 A=viewMatrix*vec4(p,1.),E=viewMatrix*vec4(p-d,1.);vec2 k=normalize(E.xy/max(-E.z,.1)-A.xy/max(-A.z,.1)+1e-5);vec4 m=mix(A,E,position.y);float w=max(.009,-m.z*px);m.xy+=vec2(-k.y,k.x)*w*position.x;a=(.009/w)*smoothstep(1.2,4.5,-m.z)*smoothstep(22.,12.,length(p-c));y=position.y;gl_Position=projectionMatrix*m;}`,
 fragmentShader:'varying float a;varying float y;void main(){gl_FragColor=vec4(vec3(.62,.72,.82),a*.42*(1.-y*.7));}'});
const rain=new THREE.Mesh(rainG,rainM);rain.frustumCulled=false;rain.visible=false;rain.renderOrder=5;scene.add(rain);
/* yere düşen damlanın halkası */
const splG=new THREE.InstancedBufferGeometry();splG.index=rainG.index;splG.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,0,-1,1,0,-1,1,0,1,-1,0,1]),3));splG.setAttribute('s',rainG.attributes.s);
const spl=new THREE.Mesh(splG,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:rainU,vertexShader:`attribute vec4 s;uniform float uT,gy;uniform vec3 c;varying vec2 q;varying float t;void main(){float r=uT*2.4+s.w*9.;t=fract(r);vec2 o=fract(s.xy+floor(r)*vec2(.618,.414)),p=mod(o*30.-c.xz,30.)-15.+c.xz;q=position.xz;gl_Position=projectionMatrix*viewMatrix*vec4(vec3(p.x,gy+.07,p.y)+position*(.03+t*.13),1.);}`,
 fragmentShader:'varying vec2 q;varying float t;void main(){float l=length(q),a=smoothstep(.3,0.,abs(l-.68))*(1.-t);if(a<.02)discard;gl_FragColor=vec4(vec3(.7,.78,.86),a*.5);}'}));spl.frustumCulled=false;spl.visible=false;spl.renderOrder=4;scene.add(spl);

/* 4,7,8,10) derinlikten çalışan geçişler */
const PU={dT:{value:null},t:{value:null},P:{value:new THREE.Matrix4()},iP:{value:new THREE.Matrix4()},iV:{value:new THREE.Matrix4()},px:{value:new THREE.Vector2()},n:{value:8}};
const POS=`uniform sampler2D dT;uniform mat4 P,iP,iV;uniform vec2 px;uniform int n;float dz(vec2 q){return texture2D(dT,q).r;}vec3 vp(vec2 q,float d){vec4 v=iP*vec4(vec3(q,d)*2.-1.,1.);return v.xyz/v.w;}vec3 vp(vec2 q){return vp(q,dz(q));}
 float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
 vec3 nrm(vec2 q,vec3 p){vec3 a=vp(q+vec2(px.x,0.))-p,b=p-vp(q-vec2(px.x,0.)),c=vp(q+vec2(0.,px.y))-p,d=p-vp(q-vec2(0.,px.y));return normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));}`;
const pp2=(u,f)=>pass({...PU,...u},POS+f);
const aoM=pp2({},`void main(){float d=dz(u);if(d>=1.){gl_FragColor=vec4(1.,999.,0.,1.);return;}vec3 p=vp(u,d),N=nrm(u,p);float R=1.25,rot=ign(gl_FragCoord.xy)*6.2832,r=min(R*P[1][1]*.5/-p.z,.16),asp=P[0][0]/P[1][1],s=0.;
 for(int i=0;i<n;i++){float f=(float(i)+.5)/float(n),a=rot+float(i)*2.39996;vec3 v=vp(u+vec2(cos(a)*asp,sin(a))*r*f)-p;float l=dot(v,v);s+=max(0.,dot(v,N)-.02+p.z*.0012)/(l+.05)*pow(max(0.,1.-l/(R*R)),2.);}
 float o=clamp(1.-s*1.25/float(n),0.,1.);gl_FragColor=vec4(mix(o,1.,smoothstep(45.,80.,-p.z)),-p.z,0.,1.);}`);
const aoB=pp2({},`void main(){vec2 c=texture2D(t,u).rg;float s=0.,w=0.;for(int y=-2;y<2;y++)for(int x=-2;x<2;x++){vec2 a=texture2D(t,u+(vec2(x,y)+.5)*px).rg;float k=exp(-abs(a.g-c.g)*6./(1.+c.g*.12));s+=a.r*k;w+=k;}gl_FragColor=vec4(w>0.?s/w:c.r,c.g,0.,1.);}`);
const ssrM=pp2({nN:U.nN,uT:windU,st:{value:0}},`uniform sampler2D nN;uniform float uT,st;void main(){gl_FragColor=vec4(0.);float re=1.-texture2D(t,u).a,d=dz(u);if(re<.04||d>=1.)return;vec3 p=vp(u,d);if(-p.z>90.)return;vec3 N=nrm(u,p),V=normalize(p);vec2 w=(iV*vec4(p,1.)).xz;vec2 g=(texture2D(nN,w/7.+uT*.01*st).xy-.5)*.05;N=normalize(N+(transpose(mat3(iV))*vec3(g.x,0.,g.y)));vec3 r=reflect(V,N);if(r.z>.6)return;
 float T=.12+ign(gl_FragCoord.xy)*.12,L=0.,q=pow(400.,1./float(n));vec2 h=vec2(-1.);for(int i=0;i<n;i++){vec3 x=p+r*T;vec4 c=P*vec4(x,1.);vec2 e=c.xy/c.w*.5+.5;if(c.w<=0.||e.x<0.||e.x>1.||e.y<0.||e.y>1.)break;float z=vp(e).z-x.z;if(z>0.){if(z<.35+(T-L)*1.3){float a=L,b=T;for(int k=0;k<5;k++){float m=(a+b)*.5;x=p+r*m;c=P*vec4(x,1.);e=c.xy/c.w*.5+.5;if(vp(e).z>x.z)b=m;else a=m;}h=e;}else{L=T;T*=q;continue;}break;}L=T;T*=q;}
 if(h.x<0.)return;vec2 m=smoothstep(vec2(0.),vec2(.12),h)*smoothstep(vec2(0.),vec2(.12),1.-h);float F=.12+.88*pow(1.-max(dot(-V,N),0.),3.);float a=re*F*m.x*m.y*smoothstep(90.,55.,-p.z);gl_FragColor=vec4(min(texture2D(t,h).rgb,vec3(8.))*a,a);}`);
/* sis: güneş hüzmesi gölge haritasından, far hüzmesi koni hesabından */
const FL=8,fogM=pp2({sh:{value:null},sM:{value:new THREE.Matrix4()},cp:{value:V()},sd:{value:sunDir},sc:{value:new THREE.Color()},ac:{value:new THREE.Color()},de:{value:.01},gy:{value:0},lp:{value:Array.from({length:FL},()=>V())},ld:{value:Array.from({length:FL},()=>V())},ln:{value:0},lk:{value:1},nT:U.nT,uT:windU},`
 #include <packing>
 uniform sampler2D sh,nT;uniform mat4 sM;uniform vec3 cp,sd,sc,ac,lp[${FL}],ld[${FL}];uniform float de,gy,lk,uT;uniform int ln;void main(){float d=dz(u);vec3 w=(iV*vec4(vp(u,d),1.)).xyz,r=w-cp;float D=min(length(r),70.);r=normalize(r);float j=ign(gl_FragCoord.xy),tr=1.,o=0.,c=dot(r,sd),ph=.12+.88*pow(max(0.,c*.5+.5),6.);vec3 s=vec3(0.);
 for(int i=0;i<n;i++){float f=(float(i)+j)/float(n),T=D*f*f,dt=T-o;o=T;vec3 x=cp+r*T;float y=max(x.y-gy,0.),k=de*exp(-y*.13)*(.55+.9*texture2D(nT,x.xz/64.+uT*.006).r);vec4 q=sM*vec4(x,1.);float l=1.;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)l=step(q.z-.002,unpackRGBAToDepth(texture2D(sh,q.xy)));vec3 e=sc*l*ph+ac;
  for(int h=0;h<ln;h++){vec3 v=x-lp[h];float m=length(v)+.01,a=dot(v/m,ld[h]);if(a>.8)e+=vec3(1.,.86,.62)*lk*(h==0?1.:.35)*smoothstep(.86,.985,a)*exp(-m*.11)*smoothstep(0.,.8,m);}
  float a=1.-exp(-k*dt);s+=tr*a*e;tr*=1.-a;}gl_FragColor=vec4(s,tr);}`);
const combM=pp2({ao:{value:null},re:{value:null},fg:{value:null},k:{value:V()},rp:{value:new THREE.Vector2()},fp:{value:new THREE.Vector2()}},`uniform sampler2D ao,re,fg;uniform vec3 k;uniform vec2 rp,fp;void main(){vec3 c=texture2D(t,u).rgb;if(k.x>0.){float a=texture2D(ao,u).r;c*=mix(vec3(1.),vec3(a)*mix(vec3(1.),vec3(.96,.98,1.04),1.-a),k.x);}
 if(k.y>0.){vec4 r=texture2D(re,u)*.4;r+=(texture2D(re,u+rp*vec2(0.,1.5))+texture2D(re,u-rp*vec2(0.,1.5))+texture2D(re,u+rp*vec2(1.2,0.))+texture2D(re,u-rp*vec2(1.2,0.)))*.15;c=c*(1.-r.a)+r.rgb;}
 if(k.z>0.){vec4 f=vec4(0.);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++)f+=texture2D(fg,u+vec2(x,y)*fp);f/=9.;c=c*f.a+f.rgb;}gl_FragColor=vec4(c,1.);}`);
/* 8) hareket bulanıklığı: dünya kameraya göre, arabalar kendi hareketine göre bulanır */
const mbM=pp2({pV:{value:new THREE.Matrix4()},ci:{value:Array.from({length:6},()=>new THREE.Matrix4())},cq:{value:Array.from({length:6},()=>new THREE.Matrix4())},cn:{value:0},ss:{value:1}},`uniform mat4 pV,ci[6],cq[6];uniform int cn;uniform float ss;void main(){vec3 c=texture2D(t,u).rgb;vec4 w=iV*vec4(vp(u),1.);vec4 o=w;for(int i=0;i<cn;i++){vec3 l=(ci[i]*w).xyz;if(abs(l.x)<1.3&&l.y>-.02&&l.y<1.9&&abs(l.z)<.75){o=cq[i]*vec4(l,1.);break;}}
 vec4 q=pV*o;vec2 v=(u-(q.xy/q.w*.5+.5))*ss;if(q.w<=0.)v=vec2(0.);float m=length(v);if(m<.0012){gl_FragColor=vec4(c,1.);return;}v*=min(1.,.045/m);float j=ign(gl_FragCoord.xy)-.5,s=1.;for(int i=0;i<n;i++){float f=(float(i)+.5+j)/float(n)-.5;c+=texture2D(t,clamp(u+v*f,.001,.999)).rgb;s+=1.;}gl_FragColor=vec4(c/s,1.);}`);

/* ışık ve hava 5hava.js içinde, burada efektlere uygulanır */
let stormy=false,shT=-1,NOW={out:true,w:0,dark:0,t:null};const head=new THREE.SpotLight(0xffe2b0,0,46,.42,.6,1.1);scene.add(head,head.target);head.visible=false;
function gfxApply(){const g=gfx,out=TRACK.env==='dis';if(flash>0){flash=0;hemi.intensity=hemi0}NOW=light();stormy=NOW.wet;const dark=NOW.dark;
 if(!nT||nT.width!==(Math.max(g.noise,g.normal,g.rough)>1?1024:512))bake(Math.max(g.noise,g.normal,g.rough)>1?1024:512);
 U.uN.value=g.noise;U.uB.value=g.normal;U.uR.value=g.rough;U.uCar.value=g.car;kM.uniforms.life.value=[0,9,20,45][g.skid];if(!g.skid)skReset();for(const m of Object.values(M)){if(m.normalMap&&m.normalScale){m.userData.ns??=m.normalScale.x;m.normalScale.setScalar(g.normal?m.userData.ns:0)}if(m.bumpMap){m.userData.bs??=m.bumpScale;m.bumpScale=g.normal?m.userData.bs:0}}
 rain.visible=spl.visible=stormy;snowP.visible=NOW.snow;leafP.visible=NOW.w===4;rainG.instanceCount=Math.min(RN[3],RN[g.rain]*(NOW.w===2?1.7:1)|0);splG.instanceCount=RN[g.rain]/6|0;leafG.instanceCount=[0,110,220,420][g.rain];{const k=[.95,1,.6,.13][sT];snowP.material.uniforms.li.value.setScalar(k*.85);leafP.material.uniforms.li.value.setScalar(k)}
 U.uRL.value=g.rim;const ri=[0,.45,.6,.75][g.rim]*(sT===3?.32:stormy?.55:sT===2?.8:1);stormy||sT===3?U.uRim.value.set(.6*ri,.78*ri,1*ri,3.2):U.uRim.value.set(1*ri,.93*ri,.8*ri,3.4);
 const e=[1,1.5,1.9,2.3][g.bloom];M.lit.color.setScalar(out?e:Math.min(e,1.7));CM.lit.color.setScalar(e*(dark?1.25:1));M.glass.emissiveIntensity=out?[.35,.6,.9,1.2][g.bloom]*dark*1.25:0;pm.uniforms.e.value=[0,1,2,3][g.bloom];pm.uniforms.l.value=[.95,1,.75,.28][sT]*(NOW.ov&&!NOW.snow?.8:1);
 head.visible=dark>0;lampSet();dress();
 if(shT!==g.shadow){shT=g.shadow;renderer.shadowMap.type=[THREE.BasicShadowMap,THREE.PCFShadowMap,THREE.PCFShadowMap,THREE.PCFSoftShadowMap][shT];sun.shadow.mapSize.setScalar(shT===1?1024:2048);sun.shadow.radius=shT===1?1.2:2;sun.shadow.map?.dispose();sun.shadow.map=null;const f=o=>{for(const m of[].concat(o.material||[]))m.needsUpdate=true};scene.traverse(f);for(const o of[M,CM])for(const m of Object.values(o))m.needsUpdate=true}
 const need=g.ao||g.ssr||g.fog||g.mblur;if(!!rtA.depthTexture!==!!need){rtA.dispose();rtA.depthTexture?.dispose();rtA.depthTexture=need?new THREE.DepthTexture(4,4,THREE.UnsignedIntType):null}
 aoM.uniforms.n={value:[0,6,10,18][g.ao]};ssrM.uniforms.n={value:[0,14,24,44][g.ssr]};ssrM.uniforms.st.value=stormy?1:0;fogM.uniforms.n={value:[0,8,14,26][g.fog]};mbM.uniforms.n={value:[0,5,8,14][g.mblur]};outM.uniforms.a.value=g.aces;size()}
/* yarı/çeyrek çözünürlük hedefleri */
const RD=(s,k)=>gfx[k]?s:0,FX={ao:[RT(),RT()],re:RT(),fg:RT(),d:RT(),e:RT(),b2:RT(),b3:RT()};
function gfxSize(W,H){const s=(t,k)=>k?t.setSize(Math.max(4,W*k|0),Math.max(4,H*k|0)):t.setSize(4,4),g=gfx,a=[0,.4,.5,.65][g.ao];s(FX.ao[0],a);s(FX.ao[1],a);s(FX.re,[0,.34,.5,.66][g.ssr]);s(FX.fg,[0,.2,.27,.4][g.fog]);s(FX.d,g.ao||g.ssr||g.fog?1:0);s(FX.e,g.mblur?1:0);s(FX.b2,g.bloom>1?.125:0);s(FX.b3,g.bloom>2?.0625:0);if(rtA.depthTexture){rtA.depthTexture.image.width=rtA.width;rtA.depthTexture.image.height=rtA.height}}
const pVP=new THREE.Matrix4(),cVP=new THREE.Matrix4();let pvOk=false,mbDt=1/60;
/* çizimden önce: yağmur ve far yerleri */
function gfxPre(){mdlCull();const f=player&&state!=='menu'?player:null,root=f?f.g.root:show?.root;if(rain.visible||snowP.visible||leafP.visible){camera.getWorldPosition(rainU.c.value);rainU.gy.value=f?H(f.x,f.z):0;rainU.v.value.set(f?f.vx:0,0,f?f.vz:0);rainU.px.value=1.1/(camera.projectionMatrix.elements[5]*.5*rtA.height)}
 if(head.visible){head.intensity=root?170*Math.max(.35,NOW.dark):0;if(root){root.updateMatrixWorld();head.position.set(1.1,.55,0).applyMatrix4(root.matrixWorld);head.target.position.set(12,-.9,0).applyMatrix4(root.matrixWorld);head.target.updateMatrixWorld()}}}
function gfxPost(){const g=gfx,cam=camera;let src=rtA;if(!rtA.depthTexture){pvOk=false;return src}
 PU.dT.value=rtA.depthTexture;PU.P.value.copy(cam.projectionMatrix);PU.iP.value.copy(cam.projectionMatrixInverse);PU.iV.value.copy(cam.matrixWorld);
 if(g.ao){const[a,b]=FX.ao;PU.px.value.set(1/rtA.width,1/rtA.height);run(aoM,a);PU.px.value.set(1/a.width,1/a.height);PU.t.value=a.texture;run(aoB,b);combM.uniforms.ao.value=b.texture}
 if(g.ssr){PU.px.value.set(1/rtA.width,1/rtA.height);PU.t.value=rtA.texture;run(ssrM,FX.re);combM.uniforms.re.value=FX.re.texture;combM.uniforms.rp.value.set(1/FX.re.width,1/FX.re.height)}
 if(g.fog&&sun.shadow.map){const q=fogM.uniforms;q.sh.value=sun.shadow.map.texture;q.sM.value.copy(sun.shadow.matrix);q.cp.value.setFromMatrixPosition(cam.matrixWorld);const o=TRACK.env==='dis',k=[0,.9,1,1.05][g.fog];q.de.value=k*(rep?.35:1)*(stormy?.017:NOW.snow?.012:!o?.006:sT===0?.013:sT===3?.010:.0075);q.sc.value.copy(sun.color).multiplyScalar(sun.intensity*(NOW.ov?.35:sT===2?.6:sT===1?.2:.5));if(o)q.ac.value.copy(scene.fog.color).multiplyScalar(NOW.ov?1.12:.42);else q.ac.value.setRGB(.22,.2,.17).multiplyScalar(sT===3?.25:1);
  const l=player&&state!=='menu'?[...cars].sort((a,b)=>(a===player?-1:(a.x-cam.position.x)**2+(a.z-cam.position.z)**2)-(b===player?-1:(b.x-cam.position.x)**2+(b.z-cam.position.z)**2)).slice(0,[0,1,3,6][g.fog]).map(c=>c.g.root):show&&state==='menu'?[show.root]:[];l.forEach((r,i)=>{q.lp.value[i].set(.95,.5,0).applyMatrix4(r.matrixWorld);q.ld.value[i].set(1,-.045,0).transformDirection(r.matrixWorld)});q.lk.value=NOW.dark?.5+NOW.dark*.7:.1;let ln=l.length;if(LP[0].visible)for(const p of LP)if(p.intensity>5&&ln<FL){q.lp.value[ln].copy(p.position);q.ld.value[ln++].set(0,-1,0)}q.ln.value=ln;q.gy.value=player&&state!=='menu'?H(player.x,player.z):0;run(fogM,FX.fg);combM.uniforms.fg.value=FX.fg.texture;combM.uniforms.fp.value.set(1/FX.fg.width,1/FX.fg.height)}
 if(g.ao||g.ssr||g.fog){combM.uniforms.k.value.set(g.ao?1:0,g.ssr?1:0,g.fog&&sun.shadow.map?1:0);PU.t.value=rtA.texture;run(combM,FX.d);src=FX.d}
 cVP.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
 if(g.mblur){const q=mbM.uniforms;if(pvOk){q.pV.value.copy(pVP);const l=[...cars].sort((a,b)=>a.g.root.position.distanceToSquared(cam.position)-b.g.root.position.distanceToSquared(cam.position));let n=0;for(const c of l){const r=c.g.root;if(!r.userData.pm||n>=[0,1,3,6][g.mblur])continue;q.ci.value[n].copy(r.matrixWorld).invert();q.cq.value[n++].copy(r.userData.pm)}q.cn.value=n;q.ss.value=clamp(.0062/mbDt,.15,.8);PU.t.value=src.texture;run(mbM,FX.e);src=FX.e}for(const c of cars)(c.g.root.userData.pm??=new THREE.Matrix4()).copy(c.g.root.matrixWorld)}
 pVP.copy(cVP);pvOk=true;return src}
