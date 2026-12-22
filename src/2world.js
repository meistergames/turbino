/* ---------- zemin, yol, kenarlar ---------- */
function strip(key,i0,i1,A,B,color=0xffffff,step=1){const p=[],u=[];let pa,pb,first=true;for(let i=i0;i<=i1;i+=step){const q=at(i),f=(l)=>{const x=q.x-q.tz*l[0],z=q.z+q.tx*l[0];return[x,H(x,z)+l[1],z]};const a=f(A(q,i)),b=f(B(q,i));if(!first){p.push(...pa,...pb,...a,...pb,...b,...a)}pa=a;pb=b;first=false}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();put(key,g,null,color,true)}
const runs=(fn)=>{const r=[];let s=0;for(let i=1;i<=N;i++)if(i===N||fn(TR[i])!==fn(TR[s])){r.push([s,i,fn(TR[s])]);s=i}return r};
function chunks(a,b,f){for(let i=a;i<b;i+=60)f(i,Math.min(b,i+60))}
const KH=.8;
function buildStreet(){
 {const S=1100,n=183,g=new THREE.PlaneGeometry(S,S,n,n);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),l=locate(x,z),d=Math.hypot(x-l.q.x,z-l.q.z);p.setY(i,H(x,z)+(d<l.q.hw+7?-.5:.72)+smooth(330,520,Math.hypot(x,z+60))*(16+14*Math.sin(x*.013)*Math.cos(z*.011)))}g.computeVertexNormals();put('grass',g,null,0xffffff,true)}
 for(const[a,b,t]of runs(q=>q.type))chunks(a,b,(i,j)=>strip(t,i,j,q=>[-q.hw,.02],q=>[q.hw,.02]));
 for(const sd of[-1,1]){
  const kind=q=>q.type==='path'?'log':q.type==='paver'?'brick':(sd>0&&q.type!=='path'&&Math.abs(q.k)>.012&&q.z>-62)?'bar':'kerb';
  for(const[a,b,t]of runs(kind))chunks(a,b,(i,j)=>{
   const W=(l0,y0,l1,y1,key,c)=>{const f=q=>[sd*(q.hw+l0),y0],h=q=>[sd*(q.hw+l1),y1];sd>0?strip(key,i,j,f,h,c):strip(key,i,j,h,f,c)};
   if(t==='kerb'||t==='bar'){W(0,0,.12,KH-.12,'wall',0xb9b4ab);W(.12,KH-.12,.3,KH,'wall',0xd4cfc4);W(.3,KH,1.3,KH,'wall',0xc4c0b8);W(1.3,KH,11,KH,'paver')}
   else{W(0,0,0,KH,'path',0xa08c74);W(0,KH,11,KH,'grass')}
   if(t==='brick')for(let k=i;k<j;k+=3){const q=P(k*DS,sd*(at(k).hw+.5));put('flat',rbox(3*DS-.08,1.7,1,.08,1),mat(q.x,q.y+.85,q.z,-q.ang),pick([0xa8553c,0x9c4a35,0xb8644a,0xa04f3a]))}
   if(t==='log')for(let k=i;k<j;k++){const q=P(k*DS,sd*(at(k).hw+.35)),h=rr(1.1,1.6);put('wood',cyl(.36,.36,h,8),mat(q.x,q.y+h/2,q.z,rnd()*6),pick([0xb98a57,0xa97a48,0xc79a66]))}
   if(t==='bar')for(let k=i;k<j-4;k+=7){const q=P((k+3)*DS,sd*(at(k+3).hw+1.1));for(let m=0;m<4;m++)put('gloss',box(6.4*DS/4,1,.25),mat(q.x+Math.cos(q.ang)*(m-1.5)*6.4*DS/4,q.y+KH+2,q.z+Math.sin(q.ang)*(m-1.5)*6.4*DS/4,-q.ang),m%2?0xf4f1ea:0xd8352a);for(const e of[-1,1])put('gloss',box(.35,2.6,.5),mat(q.x+Math.cos(q.ang)*e*2,q.y+KH+1.3,q.z+Math.sin(q.ang)*e*2,-q.ang),0x3b3b3f)}
  })}
 /* sokağın pist dışındaki devamı */
 for(const e of[-1,1]){const g=new THREE.PlaneGeometry(330,26);g.rotateX(-Math.PI/2);put('asphalt',g,mat(e*352,.86,0),0xffffff,true)}
 /* tebeşir çizimleri + başlangıç */
 decal(P(8*DS).x,P(0).z,26,26,0,g=>{const n=16,q=512/n;for(let r=0;r<3;r++)for(let c=0;c<n;c++)if((r+c)%2){g.fillStyle='#fffdf5';g.globalAlpha=.88;g.fillRect(256-48+r*32,c*q,32,q)}});
 const chalk=(s,l,w,rot,f)=>{const p=P(s,l);decal(p.x,p.z,w,w,-p.ang+rot,g=>{g.lineWidth=13;g.lineCap=g.lineJoin='round';g.globalAlpha=.8;f(g)})};
 chalk(62,-6,11,0,g=>{const c=['#ffe066','#ff8fa3','#8fd3ff'];for(let i=0;i<3;i++){g.strokeStyle=c[i];g.beginPath();g.arc(256,360,200-i*34,Math.PI,0);g.stroke()}});
 chalk(120,5,15,0,g=>{g.strokeStyle='#fff';g.fillStyle='#fff';g.font='800 72px sans-serif';for(let i=0;i<6;i++){g.strokeRect(10+i*82,i%2?150:215,82,82);g.fillText(i+1,32+i*82,(i%2?150:215)+66)}});
 chalk(LEN-46,5,12,0,g=>{g.strokeStyle='#ffe066';g.beginPath();g.arc(256,256,90,0,7);g.stroke();for(let i=0;i<10;i++){const a=i*.628;g.beginPath();g.moveTo(256+Math.cos(a)*125,256+Math.sin(a)*125);g.lineTo(256+Math.cos(a)*190,256+Math.sin(a)*190);g.stroke()}});
 {const p=P(150,-3);put('metal',cyl(3.1,3.1,.1,32),mat(p.x,.05,p.z),0x6d6a68);put('metal',new THREE.TorusGeometry(2.7,.09,6,32),mat(p.x,.1,p.z,0,Math.PI/2),0x4b4948);for(let i=-3;i<4;i++)put('metal',box(4.6-Math.abs(i)*.7,.06,.22),mat(p.x,.12,p.z+i*.62),0x57534f)}
 /* start takı: iki dev kurşun kalem ve cetvel */
 {const p=P(0);for(const[e,c]of[[-1,0xe2352b],[1,0x1f7ac2]]){const z=p.z+e*15.4;put('gloss',cyl(1,1,15,6),mat(p.x,KH+8.5,z),c);put('metal',cyl(1.05,1.05,1.1,18),mat(p.x,KH+16.4,z),0xd9b56a);put('flat',sph(1,14),mat(p.x,KH+17.1,z),0xf08d8d);put('wood',cyl(1,.1,2.4,6),mat(p.x,KH-.2,z),0xe9c79a)}
  const c=tex2(1024,128,g=>{g.fillStyle='#d9b24a';g.fillRect(0,0,1024,128);g.fillStyle='#2a1a14';for(let i=0;i<=60;i++)g.fillRect(8+i*16.8,0,3,i%10?i%5?16:26:36);g.font='italic 800 86px "Saira Condensed",sans-serif';g.textAlign='center';g.fillText('TURBINO',512,108)});
  const m=new THREE.Mesh(box(.35,4,33),[0,1,2,3,4,5].map(i=>i<2?new THREE.MeshStandardMaterial({map:c,roughness:.5}):new THREE.MeshStandardMaterial({color:0xd9b24a})));m.position.set(p.x,14.5,p.z);m.castShadow=true;WORLD.add(m)}
 /* rampalar */
 ramp(SP[8]-4,-5.6,12,4.4,2.3);ramp(SP[12]-3,5.6,11,3.6,2);ramp(SP[21]-8,-7.2,13,4.6,2.7);ramp(SP[24]-4,0,10,4.6,1.7);
 wet(SP[7]+3,2,3.4);wet(SP[15]+14,-2.6,3.4);wet(SP[20]-2,3.4,4.4);wet(SP[25]+4,-4.5,4.6);
 props();houses();plants();flush()}
function tex2(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
function decal(x,z,w,d,ry,f){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshStandardMaterial({map:tex2(512,512,f),transparent:true,roughness:1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));m.rotation.set(-Math.PI/2,0,ry);m.position.set(x,H(x,z)+.05,z);m.receiveShadow=true;WORLD.add(m)}
function ramp(s,lat,len,w,h){RAMPS.push({s,lat,len,w,h});const a=P(s,lat),b=P(s+len,lat),dx=b.x-a.x,dz=b.z-a.z,ang=Math.atan2(dz,dx),L=Math.hypot(dx,dz),ya=a.y,yb=b.y+h,t=Math.atan2(yb-ya,L);
 for(let i=0;i<5;i++){const o=(i-2)*w*2/5;put('wood',rbox(Math.hypot(L,yb-ya),.22,w*2/5-.08,.05,1),new THREE.Matrix4().makeTranslation((a.x+b.x)/2-Math.sin(ang)*o,(ya+yb)/2-.08,(a.z+b.z)/2+Math.cos(ang)*o).multiply(new THREE.Matrix4().makeRotationY(-ang)).multiply(new THREE.Matrix4().makeRotationZ(t)),[0xd9a765,0xc8924f,0xe0b377,0xcd9a58,0xd6a260][i])}
 for(let k=0;k<Math.round(h/.8);k++)put('flat',rbox(1.4,.72,w*1.7,.08,1),mat(b.x-Math.cos(ang)*1,b.y+.4+k*.78,b.z-Math.sin(ang)*1,-ang+rr(-.05,.05)),pick([0xa8553c,0xb8644a]))}
/* su birikintisi: yol tutuşu düşük arabayı kaydırır */
function wet(s,l,r,oil){const p=P(s,l),sh=new THREE.Shape();for(let i=0;i<=36;i++){const a=i/36*6.283,q=r*(1+.13*Math.sin(a*3+s)+.08*Math.sin(a*5+l));i?sh.lineTo(Math.cos(a)*q,Math.sin(a)*q):sh.moveTo(Math.cos(a)*q,Math.sin(a)*q)}const g=new THREE.ShapeGeometry(sh);g.rotateX(-Math.PI/2);{const v=g.attributes.position;for(let i=0;i<v.count;i++)v.setY(i,H(p.x+v.getX(i),p.z+v.getZ(i))-p.y)}const m=new THREE.Mesh(g,new THREE.MeshPhysicalMaterial({color:oil?0x0b0a10:0x2b3438,roughness:.03,metalness:.1,transparent:true,opacity:oil?.93:.62,iridescence:oil?1:0,envMapIntensity:2.2,polygonOffset:true,polygonOffsetFactor:-3}));m.position.set(p.x,p.y+.06,p.z);m.receiveShadow=true;WORLD.add(m);WET.push({x:p.x,z:p.z,r:r*.95})}
const solid=(x,z,r,top=99)=>CIR.push({x,z,r,top});

/* ---------- eşyalar ---------- */
function bin(x,z,ry,c,tilt=0){const y=H(x,z)+KH,m=mat(x,y,z,ry);const a=(k,g,l,cc)=>put(k,g,m.clone().multiply(l),cc);a('gloss',rbox(2.9,4.6,3,.25),mat(0,2.8,0),0x3a3f42);a('gloss',rbox(3.1,.5,3.4,.2),mat(0,5.3,.1),c);a('gloss',cyl(.16,.16,2.6,8),mat(0,5.1,-1.8,0,0,Math.PI/2),0x2c3032);for(const e of[-1,1])a('flat',cyl(.6,.6,.35,16),mat(e*1.35,.6,-1.3,0,0,Math.PI/2),0x1d1d1f)}
function gnome(x,z,ry,c,y=H(x,z)+KH){const m=mat(x,y,z,ry,0,0,1.5);const a=(k,g,l,cc)=>put(k,g,m.clone().multiply(l),cc);a('gloss',cyl(.5,.62,1.1,16),mat(0,.75,0),0x2b67a8);a('gloss',cyl(.63,.63,.14,16),mat(0,.6,0),0x3a2a1c);for(const e of[-1,1]){a('gloss',sph(.3),mat(e*.28,.16,.18,0,0,0,1,.7,1.5),0x33241a);a('gloss',sph(.2),mat(e*.62,.85,.15,0,0,0,1,1.7,1),0x2b67a8);a('gloss',sph(.055,8),mat(e*.14,1.62,.41),0x1a1a1a)}a('gloss',sph(.44),mat(0,1.55,0),0xf0b896);a('gloss',sph(.42),mat(0,1.22,.22,0,0,0,1,1.35,.7),0xf6f3ec);a('gloss',sph(.12,8),mat(0,1.5,.47),0xe58a72);a('gloss',new THREE.ConeGeometry(.5,1.5,18),mat(0,2.45,-.05,0,-.1),c)}
function lamp(x,z,ry){const y=H(x,z)+KH;put('metal',cyl(.32,.5,24,12),mat(x,y+12,z),0x4d5a55);put('metal',cyl(.75,.8,1.6,12),mat(x,y+.8,z),0x3f4a46);const m=mat(x,y+24,z,ry);put('metal',cyl(.2,.2,5,8),m.clone().multiply(mat(0,0,2.4,0,Math.PI/2)),0x4d5a55);put('gloss',rbox(1.7,.6,3.4,.25),m.clone().multiply(mat(0,0,5.4)),0xe9e4d6)}
const rlathe=r=>new THREE.LatheGeometry([[.62,-1],[.85,-1.1],[.96,-.9],[1,-.5],[1,.5],[.96,.9],[.85,1.1],[.62,1]].map(v=>new THREE.Vector2(v[0]*r,v[1])),36);
function bigCar(s,lat,color,flip,kind){const p=P(s,lat),c=11.5,g=carGeo(CARS[kind]),lift=.25,m=mat(p.x,p.y+lift,p.z,-p.ang+(flip?Math.PI:0),0,0,c);for(const[k,ge,cc]of g.parts)if(cc!==0xff5a3c&&cc!==0x222222)put(k==='paint'?'gloss':k,ge,m,cc==='body'?color:cc);
 for(const[wx,wz]of g.wheels){const w=V(wx,0,wz).applyMatrix4(m),r=2.9;put('flat',rlathe(r),mat(w.x,p.y+r,w.z,-p.ang,Math.PI/2),0x2a2a2d);put('metal',cyl(r*.63,r*.55,1.9,30),mat(w.x,p.y+r,w.z,-p.ang,Math.PI/2),0xb9bcc0);solid(w.x,w.z,2.3)}
 ROOFS.push({s,lat,l:12.5,w:6.2,y:1.75})}
function ball(x,z,r,style){const c=tex2(256,128,g=>{if(style){g.fillStyle='#f7f5ee';g.fillRect(0,0,256,128);g.fillStyle='#1d1d20';for(let r=0;r<4;r++)for(let i=0;i<6;i++){g.beginPath();g.arc(i*43+(r%2)*21,18+r*31,9,0,7);g.fill()}}else['#e2352b','#fff8ea','#ffc928','#fff8ea','#1f8ac2','#fff8ea'].forEach((k,i)=>{g.fillStyle=k;g.fillRect(i*42.7,0,43,128)})});
 const m=new THREE.Mesh(sph(r,24),new THREE.MeshStandardMaterial({map:c,roughness:.35}));m.castShadow=true;WORLD.add(m);DYN.push({m,x,z,r,vx:0,vz:0,y:H(x,z)+r,vy:0,i:locate(x,z).i,mass:style?.35:.2,x0:x,z0:z,roll:true})}
function cone(s,lat){const p=P(s,lat),g=new THREE.Group(),o=new THREE.MeshStandardMaterial({color:0xf0641e,roughness:.45}),w=new THREE.MeshStandardMaterial({color:0xfaf6ee,roughness:.5});const add=(ge,m,y)=>{const q=new THREE.Mesh(ge,m);q.position.y=y;q.castShadow=true;g.add(q)};add(cyl(.12,.62,2.1,16),o,1.1);add(cyl(.33,.45,.5,16),w,1.15);add(rbox(1.5,.16,1.5,.06),o,.08);WORLD.add(g);DYN.push({m:g,x:p.x,z:p.z,r:.65,vx:0,vz:0,y:p.y,vy:0,i:locate(p.x,p.z).i,mass:.18,x0:p.x,z0:p.z,tilt:0})}
function props(){
 const E=(s,d)=>Math.sign(d)*(P(s).hw+Math.abs(d)),side=(s,l,f)=>{const p=P(s,l);f(p.x,p.z,-p.ang)};
 bigCar(96,7.4,0x2f6f9f,0,0);bigCar(SP[6]+4,-4.7,0xd9d4c6,1,6);{const s=SP[27]-9;bigCar(s,-Math.sign(at(Math.round(s/DS)).k)*6.2,0xb23a2e,0,2)};
 for(const e of[-1,1])for(let i=0;i<4;i++){const s=SP[3]-26+i*6;cone(s,e*(P(s).hw-1.2))}
 for(const[s,l]of[[SP[22]+6,-4],[SP[22]+9,-2.6],[SP[9]+6,6]])cone(s,l);
 {let p=P(140,3);ball(p.x,p.z,1.1,1);p=P(SP[17]-16,-3);ball(p.x,p.z,1.9,0);p=P(SP[26]+8,4);ball(p.x,p.z,1.1,1)}
 [[40,-6,[0xf2c21a,0x3a3f42,0x2f6fb5]],[SP[6]+22,-6,[0xf2c21a,0x7a4a2b]],[SP[26]+6,-6,[0x2f6fb5,0xf2c21a,0x3a3f42]],[70,6,[0xf2c21a,0x3a3f42]],[LEN-30,6,[0xf2c21a,0x2f6fb5]]].forEach(([s,l,c])=>c.forEach((k,i)=>side(s+i*4,E(s+i*4,l),(x,z,r)=>bin(x,z,r+(l<0?Math.PI:0),k))));
 for(const s of[20,SP[3],LEN-40])side(s,E(s,4.5),(x,z,r)=>lamp(x,z,r+Math.PI));side(SP[7],E(SP[7],-3.6),(x,z,r)=>lamp(x,z,r));
 /* bahçe kapısı: dar boğaz */
 {const s=SP[10],p=P(s),m=mat(p.x,p.y,p.z,-p.ang),w=p.hw+1.1;for(const e of[-1,1]){put('wood',rbox(1.3,15,1.3,.12,1),m.clone().multiply(mat(0,7.5,e*w)),0xc29a6c);put('wood',new THREE.ConeGeometry(1.1,1.3,4),m.clone().multiply(mat(0,15.6,e*w,Math.PI/4)),0xc29a6c);put('wood',rbox(.6,.6,5,.1,1),m.clone().multiply(mat(0,11.6,e*(w-1.8),0,e*.8)),0xb98f60)}put('wood',rbox(1.1,1.2,w*2+2.4,.12,1),m.clone().multiply(mat(0,14,0)),0xc29a6c);
  put('gloss',rbox(.25,2.4,5.6,.1),m.clone().multiply(mat(-.75,11.4,0)),0xf0eadb)}
 /* geniş çayır: masanın altı kısa yol, çevresi geniş */
 {const s=SP[17]+2,p=P(s),m=mat(p.x,p.y,p.z,-p.ang);for(const a of[-1,1])for(const b of[-1,1]){put('wood',rbox(1,7.6,1,.1,1),m.clone().multiply(mat(a*6,3.8,b*5)),0xb07a45);const q=V(a*6,0,b*5).applyMatrix4(m);solid(q.x,q.z,.75)}for(let i=0;i<7;i++)put('wood',rbox(16,.5,1.75,.1,1),m.clone().multiply(mat(0,7.8,(i-3)*1.84)),i%2?0xc08a52:0xb9824b);
  put('gloss',new THREE.LatheGeometry([[0,0],[1.1,0],[1.3,2],[1.2,2.6],[1.08,2.5],[1,.3],[0,.25]].map(v=>new THREE.Vector2(...v)),24),m.clone().multiply(mat(3,8.05,2)),0x3f9bb8);ROOFS.push({s,lat:0,l:8,w:7.2,y:7})}
 {const s=SP[19]+3,pts=[];for(let i=0;i<=24;i++){const l=-13+i*1.083,q=P(s+Math.sin(i*.6)*1.6,l),o=Math.abs(l)-q.hw;pts.push(V(q.x,q.y+(o>-.4?KH+.2+(o<1.6?.9:0):.12),q.z))}put('gloss',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),120,.2,8),null,0x2f9e58)}
 for(const[s,l]of[[SP[11],-2.4],[SP[20]+8,2.4]])side(s,E(s,l),(x,z,r)=>gnome(x,z,r+(l>0?Math.PI:0),0xb83228));
 {const k=at(Math.round(SP[13]/DS)).k,p=P(SP[13]+2,-Math.sign(k)*7.5);gnome(p.x,p.z,-p.ang-Math.PI/2,0xb83228,p.y);solid(p.x,p.z,1.15)}
 side(SP[16],E(SP[16],4.6),(x,z)=>{const y=H(x,z)+KH;put('metal',cyl(2,2.2,4,24),mat(x,y+2,z),0x6fa39a);put('metal',cyl(.3,.45,5,10),mat(x+3,y+3,z,0,0,-.8),0x6fa39a);put('metal',new THREE.TorusGeometry(1.7,.2,8,20,Math.PI),mat(x-.2,y+4,z),0x5b8c84)});
 side(SP[4],E(SP[4],-6),(x,z)=>{put('gloss',rbox(4,5,3,.3),mat(x,KH+5.5,z),0xffcc1f);put('gloss',box(2.6,.3,.2),mat(x,KH+6.9,z+1.5),0x2a1a14);put('metal',cyl(.4,.4,3,10),mat(x,KH+1.5,z),0x55585a)});
 /* son viraj: beton saksı pisti ikiye böler */
 {const p=P(SP[26]-6,0),y=p.y;put('wall',new THREE.LatheGeometry([[0,0],[2.1,0],[2.7,3],[2.7,3.4],[2.2,3.4],[2.1,2.7],[0,2.7]].map(v=>new THREE.Vector2(...v)),32),mat(p.x,y,p.z),0xb9b4aa);for(let i=0;i<26;i++){const a=i*2.4,d=Math.sqrt(i/26)*1.8;put('leaf',new THREE.IcosahedronGeometry(rr(.45,.75),1),mat(p.x+Math.cos(a)*d,y+3.3+rr(0,.8),p.z+Math.sin(a)*d),pick([0xd8473f,0x5f8a3a,0x6d9a42,0xf0d9e0,0x5f8a3a]))}solid(p.x,p.z,2.6)}
}
/* ---------- evler ---------- */
function house(x,z,ry,w,d,h,wall,roofC,shut){const y=H(x,z)+KH-.2,m=mat(x,y,z,ry),a=(k,g,l,c,u)=>put(k,g,m.clone().multiply(l),c,u);
 a('wall',box(w,h+10,d),mat(0,h/2-5,0),wall,true);a('wall',box(w+.8,11.5,d+.8),mat(0,-3.6,0),0x9b958b,true);
 const rh=d*.42,ov=3,sl=Math.hypot(d/2+ov,rh*(1+ov/(d/2))),an=Math.atan2(rh,d/2);
 const sh=new THREE.Shape();sh.moveTo(-d/2,0);sh.lineTo(d/2,0);sh.lineTo(0,rh);sh.closePath();const ge=new THREE.ExtrudeGeometry(sh,{depth:w,bevelEnabled:false});ge.translate(0,0,-w/2);a('wall',ge,mat(0,h,0,Math.PI/2),wall,true);
 for(const e of[-1,1]){const g=box(w+5,.9,sl);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(w/14),uv.getY(i)*(sl/14));a('roof',g,mat(0,h+rh-Math.sin(an)*sl/2+.5,e*Math.cos(an)*sl/2,0,e*an),roofC);a('metal',cyl(.6,.6,w+5,8),mat(0,h+rh-Math.sin(an)*sl+.1,e*(Math.cos(an)*sl+.3),0,0,Math.PI/2),0x8d9294)}
 a('roof',cyl(.9,.9,w+5,8),mat(0,h+rh+.7,0,0,0,Math.PI/2),roofC);a('flat',box(4,12,4),mat(w*.22,h+rh*.85,-d*.15),0x9a5240);a('flat',box(4.8,.8,4.8),mat(w*.22,h+rh*.85+6,-d*.15),0x6b6660);
 const win=(px,py,pz,r,ww=6,hh=7.5,s=true)=>{const q=mat(px,py,pz,r),b=(k,g,l,c)=>a(k,g,q.clone().multiply(l),c);b('gloss',box(ww+1,hh+1,.7),mat(0,0,.1),0xf5f2ea);b('glass',box(ww,hh,.3),mat(0,0,.4),0x6f93a8);b('gloss',box(.45,hh,.4),mat(0,0,.5),0xf5f2ea);b('gloss',box(ww,.4,.4),mat(0,hh*.18,.5),0xf5f2ea);b('wall',box(ww+2,.6,1.8),mat(0,-hh/2-.7,.7),0xcfc8bb);if(s)for(const e of[-1,1]){b('flat',box(ww/2,hh+.6,.4),mat(e*(ww*.78+.6),0,.3),shut);for(let i=0;i<6;i++)b('flat',box(ww/2-.8,.35,.3),mat(e*(ww*.78+.6),-hh/2+1+i*hh/6.5,.55,0,.5),shut)}
  if(s&&py<h*.5){b('wood',box(ww+1,1.3,1.5),mat(0,-hh/2-.2,1.5),0x8a5a34);for(let i=0;i<9;i++)b('leaf',new THREE.IcosahedronGeometry(rr(.5,.8),1),mat(rr(-ww/2,ww/2),-hh/2+.9+rnd()*.4,1.5+rr(-.3,.4)),pick([0xe8483f,0xf27aa0,0x5f9a3c,0xffd34d,0x5f9a3c]))}};
 for(const e of[-1,1]){const n=w>46?4:3;for(let i=0;i<n;i++){const px=(i-(n-1)/2)*w/n;win(px,h*.76,e*d/2,e>0?0:Math.PI);if(!(e>0&&i===1))win(px,h*.3,e*d/2,e>0?0:Math.PI)}win(e*w/2,h*.76,0,e*Math.PI/2);win(e*w/2,h*.3,-d*.2,e*Math.PI/2);win(e*w/2,h+rh*.4,0,e*Math.PI/2,5,5,false)}
 {const n=w>46?4:3,px=(1-(n-1)/2)*w/n;a('gloss',rbox(6.4,11.6,.8,.2),mat(px,5.8,d/2+.2),0xf5f2ea);a('wood',rbox(5.2,10.6,.8,.15),mat(px,5.4,d/2+.5),shut);a('metal',sph(.35,10),mat(px+1.9,5.2,d/2+1.1),0xd9b56a);a('glass',box(2.6,2.6,.3),mat(px,8.4,d/2+.85),0x6f93a8);for(let i=0;i<2;i++)a('wall',box(9+i*2,.9,3+i*2),mat(px,.6-i*.75,d/2+1.5+i),0xb7b1a6);a('flat',box(9,.5,5),mat(px,12.8,d/2+2.4,0,.18),roofC)}}
function houses(){const W=[0xf0e6d2,0xe3c9a6,0xefeeea,0xcfd8dc,0xe8d4a2,0xd6b7a2],R=[0xffffff,0xc9b0a6,0x8b8f98,0xe8c9b8],S=[0x42564a,0x5e3a30,0x3f4e5a,0x66492f];
 house(-92,-72,0,48,40,27,W[0],R[0],S[0]);house(-18,-76,0,50,40,30,W[3],R[2],S[1]);house(62,-72,0,46,40,26,W[1],R[1],S[2]);
 [-190,-118,-44,30,104,180].forEach((x,i)=>house(x,68+(i%2)*6,Math.PI,46+(i%3)*4,40,26+(i%3)*3,W[(i*2+4)%6],R[(i+1)%4],S[(i+2)%4]));
 [-140,-50,40,130].forEach((x,i)=>house(x,-238-(i%2)*8,0,48,40,28,W[(i+2)%6],R[i%4],S[(i+1)%4]));
 house(248,-78,-Math.PI/2,46,40,28,W[4],R[0],S[0]);house(-246,-86,Math.PI/2,48,40,27,W[2],R[3],S[3]);house(252,-178,-.8,46,40,28,W[0],R[2],S[1]);
 /* çit */
 const fence=(s0,s1,e)=>{let n=0;for(let s=s0;s<s1;s+=1.7,n++){const p=P(s,e*(P(s).hw+10.4)),y=p.y+KH;if(locate(p.x,p.z).q.hw+8>Math.hypot(p.x-locate(p.x,p.z).q.x,p.z-locate(p.x,p.z).q.z))continue;put('gloss',box(1.1,5,.3),mat(p.x,y+2.5,p.z,-p.ang),0xf6f2e8);put('gloss',cyl(0,.78,.8,4),mat(p.x,y+5.4,p.z,-p.ang+Math.PI/4,0,0,1,1,.35),0xf6f2e8);if(n%4===0)for(const h of[1.4,3.8])put('gloss',box(6.9,.5,.3),mat(p.x,y+h,p.z,-p.ang),0xe6e0d2)}};
 fence(6,92,-1);fence(SP[10]+8,SP[13]-4,1);fence(SP[17]-10,SP[19]-8,1)}
/* ---------- bitkiler ---------- */
const windU={value:0};
function flora(){
 const blob=(r)=>{const g=new THREE.IcosahedronGeometry(r,3),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.1*Math.sin(x*2.1/r*2+y*3/r)+.09*Math.sin(z*5/r+x*4/r);p.setXYZ(i,x*k,y*k,z*k)}return g};
 const nor=g=>{const p=g.attributes.position,n=g.attributes.normal,v=V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();n.setXYZ(i,v.x,v.y,v.z)}return g},B=nor(blob(1)),B2=nor(new THREE.IcosahedronGeometry(1,2));
 const quad=new THREE.PlaneGeometry(1,1),up=V(0,0,1);
 const leaves=(x,y,z,rx,ry,n,sz,c)=>{const l=[];for(let i=0;i<n;i++){const u=1-2*(i+.5)/n,a=i*2.39996,k=Math.sqrt(1-u*u),d=V(Math.cos(a)*k,u,Math.sin(a)*k),f=d.clone().add(V(rr(-.6,.6),rr(-.4,.7),rr(-.6,.6))).normalize(),r=rr(.72,1.02),g=quad.clone();g.applyMatrix4(new THREE.Matrix4().compose(V(d.x*rx*r,d.y*ry*r,d.z*rx*r),new THREE.Quaternion().setFromUnitVectors(up,f).multiply(new THREE.Quaternion().setFromAxisAngle(up,rnd()*6.3)),V(sz,sz,sz)));const nn=g.attributes.normal;for(let q=0;q<4;q++)nn.setXYZ(q,d.x,d.y*.8+.35,d.z);l.push(g)}put('card',mergeGeometries(l),mat(x,y,z),c)};
 const tree=(x,z,s=1)=>{const y=H(x,z)+KH-.3,c=pick([0x6b8d38,0x7c9a3c,0x5c8038,0x93953a]);put('bark',cyl(1*s,1.8*s,24*s,14),mat(x,y+12*s,z,0,0,rr(-.04,.04)),0xffffff);for(let i=0;i<4;i++){const a=i*1.7+x;put('bark',cyl(.25*s,.7*s,13*s,8),mat(x+Math.cos(a)*3.6*s,y+25*s,z+Math.sin(a)*3.6*s,-a,0,-.6),0xffffff)}
  for(let i=0;i<7;i++){const a=i*2.4,r=i?rr(5,9)*s:0,k=rr(5,7.5)*s,X=x+Math.cos(a)*r,Y=y+(27+(i%3)*5+(i?0:7))*s,Z=z+Math.sin(a)*r;put('leaf',B2,mat(X,Y,Z,0,0,0,k*.72,k*.6,k*.72),0x4a5a2a,true);leaves(X,Y,Z,k,k*.85,34,5*s,new THREE.Color(c).multiplyScalar(rr(1,1.45)))}};
 const blade=new THREE.BufferGeometry();{const p=[],n=4,w=[.13,.12,.09,.05,0];for(let i=0;i<n;i++){const y0=i/n,y1=(i+1)/n,b0=y0*y0*.45,b1=y1*y1*.45;p.push(-w[i],y0,b0,w[i],y0,b0,w[i+1],y1,b1);if(i<n-1)p.push(-w[i],y0,b0,w[i+1],y1,b1,-w[i+1],y1,b1)}blade.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const nn=new Float32Array(p.length);for(let i=0;i<nn.length;i+=3){nn[i+1]=.9;nn[i+2]=.35}blade.setAttribute('normal',new THREE.BufferAttribute(nn,3))}
 const gm=new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.75});gm.onBeforeCompile=s=>{s.uniforms.uT=windU;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\ntransformed.z+=sin(uT*1.7+instanceMatrix[3].x*.35+instanceMatrix[3].z*.2)*.13*position.y*position.y;\n#endif')};
 const cells={},addB=(x,z,h)=>{const k=Math.floor(x/90)+','+Math.floor(z/90);(cells[k]??=[]).push([x,z,h])};
 const grassFlush=()=>{for(const l of Object.values(cells)){const im=new THREE.InstancedMesh(blade,gm,l.length);l.forEach(([x,z,h],i)=>{im.setMatrixAt(i,mat(x,H(x,z)+KH-.1+KHg,z,rnd()*6.28,rr(-.15,.2),0,rr(.9,1.6),h,h*.8));im.setColorAt(i,_c.set(pick([0x5f9433,0x74a83e,0x4f842c,0x8abb4c])).multiplyScalar(rr(.8,1.15)))});im.receiveShadow=true;im.computeBoundingSphere();WORLD.add(im)}};
 return{leaves,tree,B2,addB,grassFlush}}
function plants(){
 const{leaves,tree,B2,addB,grassFlush}=flora();
 const far=(x,z)=>{const l=locate(x,z);return Math.hypot(x-l.q.x,z-l.q.z)-l.q.hw};
 [[-140,34],[-82,36],[-8,35],[68,34],[142,38],[222,40],[-222,40],[-56,-40],[22,-42],[110,-52],[-130,-48],[96,-112],[-112,-122],[-60,-172],[60,-172],[0,-178],[150,-182],[-190,-160],[212,-130],[212,-26],[-206,-40],[-200,-110],[108,-192],[-34,-184],[34,-150],[-104,-152],[-36,-206],[122,-112],[-196,-196],[196,-206]].forEach(([x,z])=>{if(far(x,z)>9)tree(x,z,rr(.85,1.25))});
 for(let i=0;i<70;i++){const a=i/70*6.283,r=rr(330,440);const x=Math.cos(a)*r,z=Math.sin(a)*r-60,k=rr(18,30);{put('leaf',B2,mat(x,14+k*.4,z,0,0,0,k*.9,k,k*.9),0x56683a,true);leaves(x,14+k*.4,z,k,k*1.1,46,k*.55,pick([0x7d9150,0x8c9a52,0x6c8350]))}}
 const hedge=(s0,s1,e,h=5)=>{for(let s=s0;s<s1;s+=3.1){const p=P(s,e*(P(s).hw+11.4)),l=locate(p.x,p.z);if(Math.hypot(p.x-l.q.x,p.z-l.q.z)<l.q.hw+8)continue;put('leaf',box(3.4,h*.86,1.5),mat(p.x,p.y+KH+h*.42,p.z,-p.ang),0x2f4220,true);leaves(p.x,p.y+KH+h*.5,p.z,2,h*.52,34,2.6,pick([0x6f9038,0x7d9c40,0x638434]))}};
 hedge(98,SP[3]+8,-1,6);hedge(8,SP[3]+6,1,5);hedge(SP[27]+4,LEN-6,1,5);hedge(SP[23],SP[25],1,6);hedge(SP[5]+20,SP[9],1,7);hedge(SP[13]+14,SP[15],1,7);hedge(SP[20]+4,SP[22],1,7);
 /* dev çimler ve çiçekler: "minik olma" hissi */
 for(let i=0;i<N;i+=1){const q=TR[i];for(const e of[-1,1]){const g=q.type==='path'?9:q.type==='paver'?3:0;for(let k=0;k<g;k++){const l=e*(q.hw+1+Math.pow(rnd(),1.5)*11),p=P((i+rnd())*DS,l);addB(p.x,p.z,rr(1.3,3.2))}if(!g&&i%2===0){const p=P(i*DS,e*(q.hw+rr(11.6,15)));if(far(p.x,p.z)>11)addB(p.x,p.z,rr(1,2.4))}}}
 grassFlush();
 const petal=new THREE.SphereGeometry(.34,8,6),flower=(x,z,c,h)=>{const y=H(x,z)+KH;put('flat',cyl(.06,.09,h,6),mat(x,y+h/2,z),0x4f842c);const t=mat(x,y+h,z,rnd()*6,rr(-.4,.4));for(let i=0;i<8;i++){const a=i*.785;put('flat',petal,t.clone().multiply(mat(Math.cos(a)*.52,0,Math.sin(a)*.52,-a,0,0,1.25,.3,.7)),c)}put('flat',sph(.3,8),t.clone().multiply(mat(0,.08,0)),0xf6b81f)};
 for(let i=0;i<46;i++){const s=rr(SP[10],SP[22]),e=rnd()<.5?-1:1,q=P(s),p=P(s,e*(q.hw+rr(1.6,8)));flower(p.x,p.z,pick([0xffffff,0xffffff,0xf4ead0,0xd8c24a]),rr(1.8,4.2))}
 /* yere düşmüş yapraklar */
 const lf=new THREE.CircleGeometry(.5,7);lf.scale(1,.6,1);lf.rotateX(-Math.PI/2);for(let i=0;i<150;i++){const p=P(rnd()*LEN,(rnd()<.5?-1:1)*rr(4,TR[0].hw*.72));const l=locate(p.x,p.z);if(Math.abs(l.lat)>l.q.hw-.3)continue;put('flat',lf,mat(p.x,p.y+.08,p.z,rnd()*6,rr(-.1,.1),0,rr(.7,1.4)),pick([0xc9752a,0xd99a2f,0xa8502a,0x8f9a35]))}}

const TRACKS=[{ad:'Sokak',win:'Sokak senin.',cp:SOKAK,type:(x,z)=>z<-128?'path':z<-13?(x>0?'cobble':'paver'):'asphalt',h:(x,z)=>7*smooth(-38,-120,z)+1.7*Math.sin(x*.05+.6)*smooth(-126,-158,z),build:buildStreet,boxes:()=>[SP[2]-6,SP[5]+16,SP[9]-2,SP[14]-4,SP[18]-2,SP[22]-6,SP[27]-8],
 env:'dis',ei:.62,sun:3.9,sunC:0xffdcae,hemi:.7,fog:[150,700],exp:1.08}];
