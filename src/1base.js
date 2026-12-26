import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const $=i=>document.getElementById(i),V=(x,y,z)=>new THREE.Vector3(x,y,z);
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
let seed=7;const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647},rr=(a,b)=>a+(b-a)*rnd(),pick=a=>a[rnd()*a.length|0];
const wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
/* ölçek: 1 birim ≈ 20 cm. Oyuncak araba ≈ 2 birim, kaldırım ≈ 0.8, ev ≈ 45 */

/* 5) yüksek kalite gölge (PCSS): eşya yere yakınsa keskin, uzaklaştıkça yumuşak */
{const K='shadowmap_pars_fragment',s=THREE.ShaderChunk[K],a=s.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )'),b=s.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )',a);if(a>0&&b>a)THREE.ShaderChunk[K]=s.slice(0,a)+`#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
 float rot=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,bs=0.,bn=0.;
 for(int i=0;i<12;i++){float r=sqrt((float(i)+.5)/12.),t=rot+float(i)*2.39996;float d=unpackRGBAToDepth(texture2D(shadowMap,shadowCoord.xy+vec2(cos(t),sin(t))*r*.011));if(d<shadowCoord.z-.0004){bs+=d;bn+=1.;}}
 if(bn>0.){float w=clamp((shadowCoord.z-bs/bn)*.16,.0005,.012);shadow=0.;for(int i=0;i<22;i++){float r=sqrt((float(i)+.5)/22.),t=rot+float(i)*2.39996;shadow+=texture2DCompare(shadowMap,shadowCoord.xy+vec2(cos(t),sin(t))*r*w,shadowCoord.z);}shadow/=22.;}
 `+s.slice(b)}
/* ---------- sahne ---------- */
const renderer=new THREE.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(65,1,.15,1400);
scene.fog=new THREE.Fog(0xc9d8df,150,700);
const sunDir=V(-.62,.5,.42).normalize();
const sky=new THREE.Mesh(new THREE.SphereGeometry(1000,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{s:{value:sunDir},w:{value:0},hz:{value:new THREE.Color()},zn:{value:new THREE.Color()},cb:{value:new THREE.Color(1,1,1)},ok:{value:new THREE.Color(1,1,1)},sg:{value:new THREE.Color()},st:{value:0},fl:{value:0}},
 vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d;uniform vec3 s;uniform float w,st,fl;uniform vec3 hz,zn,cb,ok,sg;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 float fb(vec2 p){float a=.5,r=0.;for(int i=0;i<5;i++){r+=a*n(p);p*=2.1;a*=.5;}return r;}
 void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hz,zn,pow(y,mix(.55,.38,step(.95,hz.r))));
 float g=max(dot(v,s),0.);c+=sg*(pow(g,8.)*.22+pow(g,60.)*.35);if(st>0.){vec3 a=v*150.,i=floor(a);float r=fract(sin(dot(i,vec3(12.98,78.23,37.71)))*43758.5);c+=vec3(.8,.88,1.)*step(.9965,r)*smoothstep(.5,.1,length(fract(a)-.5))*smoothstep(.03,.25,y)*.55;float m=smoothstep(.9988,.9991,g);c=mix(c,vec3(1.3,1.35,1.45)*(.8+.2*n(v.xy*60.)),m);}else c+=vec3(1.,.95,.8)*smoothstep(.9992,.9996,g)*3.;
 vec2 q=v.xz/(y+.12)*1.5;float k=smoothstep(.5,.78,fb(q+3.))*smoothstep(.02,.2,y);float sh=fb(q*1.6+s.xz*.4);
 c=mix(c,cb*mix(vec3(1.),vec3(.74,.8,.88),sh*.8),k*.92);if(w>0.){float q2=fb(q*.8+1.7);c=mix(c,mix(vec3(.115,.145,.18),mix(vec3(.035,.05,.075),vec3(.15,.18,.215),q2),smoothstep(0.,.3,y))+vec3(.2,.17,.12)*pow(g,14.),w)*ok;c+=vec3(.75,.85,1.)*fl;}gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`}));sky.renderOrder=-1;scene.add(sky);
const ENV={},WORLD=new THREE.Group();scene.add(WORLD);let envSky;
{const p=new THREE.PMREMGenerator(renderer),s=new THREE.Scene();s.add(sky.clone());
 const g=new THREE.Mesh(new THREE.CircleGeometry(900,32),new THREE.MeshBasicMaterial({color:0x6d7358}));g.rotation.x=-Math.PI/2;g.position.y=-30;s.add(g);
 envSky=v=>{g.material.color.set(v);return p.fromScene(s,0,.1,2000).texture};ENV.ic=p.fromScene(new RoomEnvironment(),.04).texture}
const hemi=new THREE.HemisphereLight(0xe8e6e0,0x7a7355,.7);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffdcae,3.9);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-46,right:46,top:46,bottom:-46,near:1,far:260});sun.shadow.bias=-.0006;sun.shadow.normalBias=.06;scene.add(sun,sun.target);

/* ---------- dokular (hepsi kodla çizilir) ---------- */
function tex(size,rep,draw,srgb=true){const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');draw(g,size);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t}
function grain(g,s,amt,n=1){const d=g.getImageData(0,0,s,s),a=d.data;for(let i=0;i<a.length;i+=4){const v=(rnd()-.5)*amt;a[i]+=v;a[i+1]+=v;a[i+2]+=v*n}g.putImageData(d,0,0)}
const blot=(g,s,n,cols,r0,r1,al)=>{g.globalAlpha=al;for(let i=0;i<n;i++){g.fillStyle=pick(cols);const x=rnd()*s,y=rnd()*s,r=rr(r0,r1);for(const ox of[-s,0,s])for(const oy of[-s,0,s]){if(x+ox<-r||x+ox>s+r||y+oy<-r||y+oy>s+r)continue;g.beginPath();g.ellipse(x+ox,y+oy,r,r*rr(.6,1),0,0,7);g.fill()}}g.globalAlpha=1};
/* gerçek fotoğraf dokuları: Poly Haven (CC0). tex/<ad>.webp renk, tex/<ad>_n.webp yüzey kabartması */
const LM=new THREE.LoadingManager(),TL=new THREE.TextureLoader(LM);
LM.onProgress=(u,a,b)=>{$('lt').textContent=`Mahalle yükleniyor… %${Math.round(a/b*100)}`};
const photo=(n,rx,ry=rx)=>['','_n'].map((s,i)=>{const t=TL.load('tex/'+n+s+'.webp');t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;if(!i)t.colorSpace=THREE.SRGBColorSpace;return t});
const T={
 asphalt:tex(1024,1/16,(g,s)=>{g.fillStyle='#77767a';g.fillRect(0,0,s,s);blot(g,s,60,['#6a696e','#858387'],40,150,.12);blot(g,s,9000,['#55545a','#9b989a','#6b6a70','#b0aca8'],1,3.4,.55);grain(g,s,26);
  g.strokeStyle='#4a494d';g.lineWidth=2.4;for(let k=0;k<3;k++){g.beginPath();let x=rr(200,800),y=rr(200,800),a=rnd()*6;g.moveTo(x,y);for(let i=0;i<14;i++){a+=rr(-.7,.7);x+=Math.cos(a)*14;y+=Math.sin(a)*14;g.lineTo(x,y)}g.stroke()}}),
 izgara:tex(256,1/6,(g,s)=>{g.fillStyle='#8d949b';g.fillRect(0,0,s,s);g.fillStyle='#e4e9ed';const q=s/6;for(let r=0;r<6;r++)for(let c=0;c<6;c++){g.save();g.translate((c+.5)*q,(r+.5)*q);g.rotate((r+c)%2?.785:-.785);g.beginPath();g.ellipse(0,0,q*.4,q*.12,0,0,7);g.fill();g.restore()}grain(g,s,18)}),
 kaucuk:tex(512,1/9,(g,s)=>{g.fillStyle='#c9c9c9';g.fillRect(0,0,s,s);blot(g,s,5200,['#fff','#8f8f8f','#e6e6e6','#a8a8a8'],1.5,4,.75);grain(g,s,22)}),
 kum:tex(512,1/15,(g,s)=>{g.fillStyle='#dcc190';g.fillRect(0,0,s,s);blot(g,s,50,['#cfb27e','#e8d0a2'],20,80,.2);blot(g,s,2200,['#f3e2bd','#b99a68','#c9ac78'],.8,2.2,.7);grain(g,s,30)}),
 card:tex(256,1,(g,s)=>{for(let i=0;i<120;i++){const a=rnd()*6.28,r=Math.sqrt(rnd())*s*.43,v=rr(120,255)|0;g.fillStyle=`rgb(${v},${v},${v*.92|0})`;g.save();g.translate(s/2+Math.cos(a)*r,s/2+Math.sin(a)*r);g.rotate(rnd()*6.3);g.beginPath();g.ellipse(0,0,rr(9,15),rr(5,8),0,0,7);g.fill();g.restore()}})};
const std=(o)=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,...o});
const real=(n,rx,ns,o={},ry)=>{const[a,b]=photo(n,rx,ry);return std({map:a,normalMap:b,normalScale:new THREE.Vector2(ns,ns),...o})};
const M={beton:real('beton',1/40,1.2,{roughness:.5}),izgara:std({map:T.izgara,bumpMap:T.izgara,bumpScale:6,roughness:.38,metalness:.7}),kaucuk:std({map:T.kaucuk,bumpMap:T.kaucuk,bumpScale:1.5,roughness:.88}),kum:(([,n])=>std({map:T.kum,normalMap:n,normalScale:new THREE.Vector2(1.5,1.5),roughness:1}))(photo('path',1/13)),parke:real('parke',1/46,.7,{roughness:.36}),fayans:real('fayans',1/30,1,{roughness:.16}),cam:real('cam',1/16,.7,{roughness:.42}),iwall:std({roughness:.95}),ceil:std({roughness:1,emissive:0xfff6e6,emissiveIntensity:.22}),flat:std(),gloss:std({roughness:.32}),metal:std({roughness:.3,metalness:.85}),glass:std({roughness:.04,metalness:.5}),lit:new THREE.MeshBasicMaterial({vertexColors:true}),
 asphalt:std({map:T.asphalt,bumpMap:T.asphalt,bumpScale:1.6,roughness:.86}),cobble:real('cobble',1/15,1.5,{roughness:.72}),paver:real('paver',1/11,1.4,{roughness:.7}),
 path:real('path',1/13,1.5,{roughness:.95}),grass:real('grass',1/34,1.3,{roughness:1}),roof:real('roof',.62,1.5,{roughness:.8}),wood:real('wood',1/7,1.2,{roughness:.62}),wall:real('wall',1/16,1,{roughness:.9},1/4),bark:real('bark',2,1.6,{roughness:.95},3),
 leaf:std({roughness:1}),card:std({map:T.card,alphaTest:.45,side:THREE.DoubleSide,roughness:.8})};
M.derin=M.kum;

/* ---------- toplu geometri: yüzlerce parça, az çizim çağrısı ---------- */
const bins=new Map(),_c=new THREE.Color();
function put(key,geo,m,color=0xffffff,uvBox=false){
 let g=geo.index?geo.toNonIndexed():geo.clone();for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);
 if(m)g.applyMatrix4(m);const n=g.attributes.position.count,p=g.attributes.position,nn=g.attributes.normal;
 if(!g.attributes.uv||uvBox){const u=new Float32Array(n*2);for(let i=0;i<n;i++){const ax=Math.abs(nn.getX(i)),ay=Math.abs(nn.getY(i)),az=Math.abs(nn.getZ(i));let a=p.getX(i),b=p.getY(i);if(ay>ax&&ay>az)b=p.getZ(i);else if(ax>az)a=p.getZ(i);u[i*2]=a;u[i*2+1]=b}g.setAttribute('uv',new THREE.BufferAttribute(u,2))}
 _c.set(color);const col=new Float32Array(n*3);for(let i=0;i<n;i++){col[i*3]=_c.r;col[i*3+1]=_c.g;col[i*3+2]=_c.b}g.setAttribute('color',new THREE.BufferAttribute(col,3));
 g.computeBoundingBox();const b=g.boundingBox,id=key+'|'+Math.floor((b.min.x+b.max.x)/280)+'|'+Math.floor((b.min.z+b.max.z)/280);
 if(!bins.has(id))bins.set(id,[]);bins.get(id).push(g)}
function flush(){for(const[id,l]of bins){const m=new THREE.Mesh(mergeGeometries(l),M[id.split('|')[0]]);m.castShadow=!/^(asphalt|cobble|paver|path|grass|kaucuk|kum|beton|izgara|parke|fayans|iwall|ceil)/.test(id);m.receiveShadow=!/^(leaf|card)/.test(id);m.matrixAutoUpdate=false;WORLD.add(m)}bins.clear()}
const mat=(x,y,z,ry=0,rx=0,rz=0,sx=1,sy=sx,sz=sx)=>new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),V(sx,sy,sz));
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),rbox=(w,h,d,r=.1,s=2)=>new RoundedBoxGeometry(w,h,d,s,r),cyl=(a,b,h,n=16)=>new THREE.CylinderGeometry(a,b,h,n),sph=(r,n=14)=>new THREE.SphereGeometry(r,n,Math.ceil(n*.7));

/* ---------- pist çizgisi ---------- */
let TRACK=null;const H=(x,z)=>TRACK.h(x,z);
/* pist noktaları: [x, z, yarı genişlik]. Dar yerler tuzak jokerlerin, geniş yerler hız ve drift'in yeri */
const SOKAK=[[-78,0,14],[0,0,14],[62,0,12.5],[112,0,7],[142,-3,11],[172,-24,14.5],[180,-60,10.5],[168,-88,6],[178,-116,11],[164,-142,12],
 [132,-150,4.6],[104,-134,8],[79,-144,11],[66,-172,13],[36,-188,9],[6,-177,5],[-6,-148,8.5],[-34,-134,14.5],[-62,-146,12],[-72,-174,5],[-102,-190,9.5],[-136,-178,13.5],[-156,-150,9],
 [-168,-112,4.8],[-160,-78,8.5],[-172,-46,11],[-158,-20,13.5],[-125,-2,12.5]];
const N=1400,TR=[],SP=[];let LEN=1,DS=1;
function loadPath(CP,type){const curve=new THREE.CatmullRomCurve3(CP.map(p=>V(p[0],0,p[1])),true,'centripetal');curve.arcLengthDivisions=6000;curve.updateArcLengths();LEN=curve.getLength();DS=LEN/N;TR.length=SP.length=0;
 const n=CP.length;SP.push(0);for(let i=0;i<N;i++){const u=i/N,t=curve.getUtoTmapping(u,null)*n,j=Math.floor(t)%n,f=t-Math.floor(t),p=curve.getPointAt(u),d=curve.getTangentAt(u),x=p.x,z=p.z;while(SP.length<n&&t>=SP.length)SP.push(i*DS);
 TR.push({x,z,tx:d.x,tz:d.z,ang:Math.atan2(d.z,d.x),hw:lerp(CP[j][2],CP[(j+1)%n][2],f*f*(3-2*f)),type:type(x,z,t)})}
 for(let i=0;i<N;i++){const a=TR[(i+6)%N].ang,b=TR[(i-6+N)%N].ang;TR[i].k=wrapA(a-b)/(12*DS)}}
const at=i=>TR[((i%N)+N)%N];
function P(s,lat=0){const f=((s/DS)%N+N)%N,i=f|0,u=f-i,a=TR[i],b=at(i+1);const x=lerp(a.x,b.x,u),z=lerp(a.z,b.z,u),ang=a.ang+wrapA(b.ang-a.ang)*u;const X=x-Math.sin(ang)*lat,Z=z+Math.cos(ang)*lat;return{x:X,z:Z,y:H(X,Z),ang,hw:lerp(a.hw,b.hw,u)}}
function locate(x,z,hint=-1){let best=1e9,bi=0;if(hint<0){for(let i=0;i<N;i+=4){const d=(TR[i].x-x)**2+(TR[i].z-z)**2;if(d<best){best=d;bi=i}}hint=bi}best=1e9;for(let j=-14;j<=14;j++){const q=at(hint+j),d=(q.x-x)**2+(q.z-z)**2;if(d<best){best=d;bi=((hint+j)%N+N)%N}}
 const q=TR[bi],dx=x-q.x,dz=z-q.z,al=dx*q.tx+dz*q.tz;return{i:bi,s:((bi*DS+al)%LEN+LEN)%LEN,lat:-dx*q.tz+dz*q.tx,q}}
/* rampa: s0→s1 arasında yükselir, sonunda boşluk */
const RAMPS=[],CIR=[],ROOFS=[],DYN=[],WET=[],RUGS=[],MOVE=[],HINT=[];/* HINT: {s, f(t)} hareketli engelde rakibin o an seçeceği şerit */
function groundY(x,z,s,lat){let y=H(x,z);for(const r of RAMPS){const d=((s-r.s)%LEN+LEN)%LEN;if(d<=r.len&&Math.abs(lat-r.lat)<=r.w)y+=r.h*d/r.len}return y}

/* zemin kuralları: g tutuş çarpanı, d yavaşlatma, c drift dolma çarpanı. sG tutuş, sB denge, sH hız (1-10)
   sokak/bahçe tutuşu ve dengeyi, evin içi hızı ve drift'i ödüllendirir */
const SURF={asphalt:()=>({g:1,d:0,c:1}),cobble:()=>({g:1,d:0,c:1}),paver:()=>({g:1,d:0,c:1}),
 path:(sH,sG)=>({g:.81+sG*.019,d:Math.max(0,.013*(8-sG)),c:1,dust:[.68,.56,.4]}),
 parke:(sH,sG)=>({g:9.6/(5+sG*1.05)*(.94+sG*.008),d:Math.max(0,sG-5)*.012,c:1.15,v:1+(Math.min(sH,9)-6)*.024}),
 fayans:(sH,sG)=>({g:7.4/(5+sG*1.05),d:0,c:1.2+(10-sG)*.12,v:1+(5-sG)*.014}),
 kaucuk:()=>({g:1.04,d:0,c:1}),wood:()=>({g:1,d:0,c:1}),metal:(sH,sG)=>({g:8.5/(5+sG*1.05),d:0,c:1.2,v:1.16}),
 kum:(sH,sG,sB,of=0)=>({g:.62+.34*of,d:.2-.17*of,c:.9,dust:[.86,.76,.56]}),
 beton:(sH,sG)=>({g:.86+sG*.02,d:0,c:1,v:1+(7-sH)*.013}),izgara:(sH,sG,sB)=>({g:1,d:Math.max(0,.17-.021*sB),c:.9}),
 derin:(sH,sG,sB,of=0)=>({g:.62+.3*of,d:Math.max(.01,.17-.065*of-.0105*sB),c:.9,dust:[.86,.76,.56]}),islak:(sH,sG)=>({g:1,d:0,c:1.1,v:1.04}),havlu:()=>({g:1.15,d:0,c:1,v:1.06}),
 rug:(sH,sG,sB)=>({g:1.1,d:.13-sB*.011,c:.8,dust:[.8,.74,.7]})};
const surfAt=(x,z,i)=>{for(const r of RUGS)if(r.r?(x-r.x)**2+(z-r.z)**2<r.r*r.r:Math.abs(x-r.x)<r.w/2&&Math.abs(z-r.z)<r.d/2)return r.k||'rug';return TRACK.surf?TRACK.surf(x,z,i):at(i).type};
/* kavisli profil gövde: ev ve park pistlerindeki eşyalar kullanır */
function prof(pts,w,b=.05){const s=new THREE.Shape();pts.forEach((p,i)=>i?(p.length>2?s.quadraticCurveTo(p[2],p[3],p[0],p[1]):s.lineTo(p[0],p[1])):s.moveTo(p[0],p[1]));s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:w-b*2,bevelEnabled:true,bevelSize:b,bevelOffset:-b,bevelThickness:b,bevelSegments:3,curveSegments:8});g.translate(0,0,-(w-b*2)/2);return g}
