/* ---------- ses: WebAudio ile üretilir ---------- */
const S={ctx:null,on:true};
function audioInit(){if(S.ctx){S.ctx.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;const c=S.ctx=new A(),m=S.m=c.createGain();m.gain.value=S.on?.5:0;m.connect(c.destination);
 const nb=S.nb=c.createBuffer(1,c.sampleRate,c.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const f=S.f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=900;S.eg=c.createGain();S.eg.gain.value=0;f.connect(S.eg);S.eg.connect(m);S.o=['sawtooth','square'].map((t,i)=>{const o=c.createOscillator();o.type=t;o.frequency.value=90;const g=c.createGain();g.gain.value=i?.25:.5;o.connect(g);g.connect(f);o.start();return o});
 const n=c.createBufferSource();n.buffer=nb;n.loop=true;const bf=c.createBiquadFilter();bf.type='bandpass';bf.frequency.value=1500;bf.Q.value=1.2;S.sg=c.createGain();S.sg.gain.value=0;n.connect(bf);bf.connect(S.sg);S.sg.connect(m);n.start()}
function tone(f0,f1,t,type='sine',v=.3,dl=0){const c=S.ctx;if(!c)return;const o=c.createOscillator(),g=c.createGain(),n=c.currentTime+dl;o.type=type;o.frequency.setValueAtTime(f0,n);o.frequency.exponentialRampToValueAtTime(f1,n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);o.connect(g);g.connect(S.m);o.start(n);o.stop(n+t)}
function noise(t,fr,v){const c=S.ctx;if(!c)return;const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),n=c.currentTime;s.buffer=S.nb;f.type='lowpass';f.frequency.setValueAtTime(fr,n);f.frequency.exponentialRampToValueAtTime(80,n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);s.connect(f);f.connect(g);g.connect(S.m);s.start();s.stop(n+t)}
const near=c=>{const p=player;return p?clamp(1-Math.hypot(c.x-p.x,c.z-p.z)/70,0,1):0};
const sfx={pick:()=>{tone(520,780,.1,'triangle',.3);tone(780,1170,.16,'triangle',.3,.09)},boom:v=>{noise(.8,2400,.9*v+.01);tone(120,35,.6,'sine',.7*v+.01)},hit:v=>{noise(.14,900,.5*v+.01)},boost:v=>{noise(.7,5000,.35*v+.01);tone(180,700,.5,'sawtooth',.12*v+.01)},wave:v=>{tone(900,120,.6,'square',.2*v+.01);tone(1300,160,.6,'sine',.3*v+.01,.06)},oil:v=>tone(300,90,.3,'sine',.4*v+.01),bell:v=>{for(let i=0;i<9;i++){tone(1568,1500,.12,'square',.09*v+.001,i*.085);tone(2093,2000,.1,'triangle',.12*v+.001,i*.085+.04)}},beep:h=>tone(h?880:440,h?880:440,h?.5:.18,'square',.18)};

/* ---------- parçacıklar ---------- */
const PN=760,pp=[];let pi=0;const pg=new THREE.BufferGeometry(),pa=new Float32Array(PN*3),pc=new Float32Array(PN*4),ps=new Float32Array(PN);pg.setAttribute('position',new THREE.BufferAttribute(pa,3));pg.setAttribute('col',new THREE.BufferAttribute(pc,4));pg.setAttribute('size',new THREE.BufferAttribute(ps,1));
const pm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:600}},vertexShader:'attribute vec4 col;attribute float size;varying vec4 c;uniform float h;void main(){c=col;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(size*h/max(-m.z,.5),h*.6);}',fragmentShader:'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.25,d);if(a*c.a<.01)discard;gl_FragColor=vec4(c.rgb,a*c.a);\n#include <colorspace_fragment>\n}'});
const pts=new THREE.Points(pg,pm);pts.frustumCulled=false;scene.add(pts);for(let i=0;i<PN;i++)pp.push({t:0});
function puff(x,y,z,vx,vy,vz,life,s0,s1,r,g,b,a,gr=0){const p=pp[pi=(pi+1)%PN];Object.assign(p,{x,y,z,vx,vy,vz,t:life,l:life,s0,s1,r,g,b,a,gr})}
function particles(dt){for(let i=0;i<PN;i++){const p=pp[i];if(p.t<=0){ps[i]=0;pc[i*4+3]=0;continue}p.t-=dt;p.vy-=p.gr*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const k=clamp(1-p.t/p.l,0,1);pa[i*3]=p.x;pa[i*3+1]=p.y;pa[i*3+2]=p.z;ps[i]=lerp(p.s0,p.s1,k);pc[i*4]=p.r;pc[i*4+1]=p.g;pc[i*4+2]=p.b;pc[i*4+3]=p.a*(1-k)}for(const k of['position','col','size'])pg.attributes[k].needsUpdate=true}
const R=(a=1)=>(Math.random()-.5)*2*a;

/* ---------- jokerler ---------- */
const ITEMS={oil:{n:'Yağ'},bomb:{n:'Bomba'},rocket:{n:'Roket'},turbo:{n:'Turbo'},wave:{n:'Ses dalgası'},bowl:{n:'Bowling topu'}};
const rocketM=()=>{const g=new THREE.Group(),a=(ge,c,x)=>{const m=new THREE.Mesh(ge,new THREE.MeshStandardMaterial({color:c,roughness:.4}));m.position.x=x;m.castShadow=true;g.add(m)};const b=cyl(.26,.26,1.2,10),t=new THREE.ConeGeometry(.26,.55,10);b.rotateZ(Math.PI/2);t.rotateZ(-Math.PI/2);a(b,0xd8d4c8,0);a(t,0xc8401c,.87);a(box(.4,.9,.07),0xc8401c,-.5);a(box(.4,.07,.9),0xc8401c,-.5);return g};
const TURBO=3;
const boxes=[],oils=[],bombs=[],waves=[],bowls=[];
const boxTex=tex2(256,256,g=>{const l=g.createLinearGradient(0,0,256,256);l.addColorStop(0,'#20262e');l.addColorStop(1,'#0e1115');g.fillStyle=l;g.fillRect(0,0,256,256);g.strokeStyle='#ff5a1f';g.lineWidth=16;g.beginPath();g.roundRect(16,16,224,224,34);g.stroke();g.fillStyle='#fff';g.font='800 176px "Saira Condensed",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('?',128,138)});
const boxMat=new THREE.MeshStandardMaterial({map:boxTex,roughness:.3,emissive:0xffffff,emissiveMap:boxTex,emissiveIntensity:.8});
function placeBoxes(){for(const s of TRACK.boxes()){const w=P(s).hw;for(const l of[-.62,-.2,.2,.62]){const p=P(s,l*w),m=new THREE.Mesh(rbox(1.25,1.25,1.25,.16),boxMat);m.castShadow=true;WORLD.add(m);boxes.push({m,x:p.x,y:p.y+1.1,z:p.z,off:0})}}}
const oilG=(()=>{const s=new THREE.Shape();for(let i=0;i<=28;i++){const a=i/28*6.283,r=2+.35*Math.sin(a*3)+.25*Math.sin(a*5+1);i?s.lineTo(Math.cos(a)*r,Math.sin(a)*r):s.moveTo(Math.cos(a)*r,Math.sin(a)*r)}const g=new THREE.ShapeGeometry(s);g.rotateX(-Math.PI/2);return g})(),oilM=new THREE.MeshPhysicalMaterial({color:0x0c0a12,roughness:.08,metalness:.3,clearcoat:1,iridescence:1,polygonOffset:true,polygonOffsetFactor:-4});
const bombG=sph(.55,18),bombM=new THREE.MeshStandardMaterial({color:0x18181c,roughness:.25,metalness:.4}),waveG=new THREE.TorusGeometry(1,.05,8,48),kill=(l,i)=>{scene.remove(l[i].m);l[i].mt?.dispose();l.splice(i,1)};
const bowlT=tex2(512,256,g=>{g.fillStyle='#2a1a7a';g.fillRect(0,0,512,256);for(let i=0;i<130;i++){g.strokeStyle=pick(['#5b3bd6','#1c1056','#8f6bff','#3a24a0']);g.globalAlpha=.4;g.lineWidth=rr(2,9);const x=rnd()*512,y=rnd()*256;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+rr(-60,60),y+rr(-40,40),x+rr(-90,90),y+rr(-40,40),x+rr(-90,90),y+rr(-50,50));g.stroke()}g.globalAlpha=1;g.fillStyle='#07050f';for(const[x,y,r]of[[250,112,9],[272,110,9],[262,138,11]]){g.beginPath();g.arc(x,y,r,0,7);g.fill()}}),bowlG=sph(1.15,32),bowlM=new THREE.MeshPhysicalMaterial({map:bowlT,roughness:.12,clearcoat:1,clearcoatRoughness:.04});
/* bowling topu: pist boyunca salınarak yuvarlanır, kaldırımdan seker, çarptığını devirir ve yoluna devam eder */
function bowlStep(dt){for(let i=bowls.length;i--;){const b=bowls[i];b.t-=dt;b.safe-=dt;const l=locate(b.x,b.z,b.i);b.i=l.i;const a=l.q.ang+(b.dir<0?Math.PI:0)+Math.sin(b.t*1.1+b.ph)*.45,sp=Math.hypot(b.vx,b.vz),v=lerp(sp,b.dir<0?9:17,1-Math.exp(-dt*.9)),k=1-Math.exp(-dt*1.6);b.vx=lerp(b.vx,Math.cos(a)*v,k);b.vz=lerp(b.vz,Math.sin(a)*v,k);b.x+=b.vx*dt;b.z+=b.vz*dt;
  const w=l.q.hw-1.2;if(Math.abs(l.lat)>w){const s=Math.sign(l.lat),nx=-l.q.tz*s,nz=l.q.tx*s,o=Math.abs(l.lat)-w,n=b.vx*nx+b.vz*nz;b.x-=nx*o;b.z-=nz*o;if(n>0){b.vx-=nx*n*1.7;b.vz-=nz*n*1.7;if(n>2)sfx.hit(near(b)*.6)}}
  for(const o of CIR){const dx=b.x-o.x,dz=b.z-o.z,q=o.r+1.15,d=Math.hypot(dx,dz)||.01;if(d<q){const nx=dx/d,nz=dz/d,n=b.vx*nx+b.vz*nz;b.x=o.x+nx*q;b.z=o.z+nz*q;if(n<0){b.vx-=nx*n*1.7;b.vz-=nz*n*1.7}}}
  for(const o of DYN){const dx=o.x-b.x,dz=o.z-b.z,d=Math.hypot(dx,dz)||.01;if(d<o.r+1.15){o.vx+=dx/d*14*dt*10;o.vz+=dz/d*14*dt*10;if(o.tilt!==undefined)o.fall=1}}
  const g=groundY(b.x,b.z,l.s,l.lat)+1.15;b.vy-=27*dt;b.y+=b.vy*dt;if(b.y<g){b.y=g;b.vy=b.vy<-4?-b.vy*.3:0}
  const m=Math.hypot(b.vx,b.vz);if(m>.1)b.m.rotateOnWorldAxis(V(b.vz/m,0,-b.vx/m),m*dt/1.15);b.m.position.set(b.x,b.y,b.z);b.m.scale.setScalar(clamp(b.t*2,.01,1));
  for(const c of cars)if(!(c===b.by&&b.safe>0)&&!(c.inv>0)&&!c.fin&&(c.x-b.x)**2+(c.z-b.z)**2<4.2&&Math.abs(c.y+1-b.y)<1.8){tumble(c);sfx.hit(near(c));sfx.boom(near(c)*.35);b.vx*=.8;b.vz*=.8;if(--b.n<=0)b.t=Math.min(b.t,.5)}
  if(b.t<=0)kill(bowls,i)}}
function rankOf(c){return cars.filter(o=>o!==c&&score(o)>score(c)).length}
const score=c=>c.fin?1e7-c.fin:c.prog;
/* geride olana saldırı ve hız, öndekine savunma */
function giveItem(c){const r=rankOf(c)/(cars.length-1),w={oil:1.5-1.1*r,bomb:1.1+.4*r,rocket:.9+1.1*r,turbo:.8+1.4*r,wave:1.2,bowl:1.4-.6*r};if(c.lastItem)w[c.lastItem]*=.12;let t=Math.random()*Object.values(w).reduce((a,b)=>a+b);for(const k in w)if((t-=w[k])<0){c.item=k;break}c.item??='wave';c.lastItem=c.item;c.hold=(.8+Math.random()*3.5)*LVL[level].use;if(c===player){sfx.pick();hudItem()}}
function useItem(c){const k=c.item;if(!k||c.spin>0||c.flip>0||c.fin)return;c.item=null;if(c===player)hudItem();const a=aim(c,k);fire(c,k,a);netUse(c,k,a)}
/* hedef ve yön atan tarafta seçilir, çevrimiçinde diğer telefonlara aynen gider */
function aim(c,k){const a={tg:null,d:1,r:Math.random()*6};if(k==='bowl')a.d=cars.some(o=>o!==c&&!o.fin&&o.prog<c.prog-1)?-1:1;
 if(k==='rocket'){let bd=120;for(const dir of[1,-1]){for(const o of cars){const d=(o.prog-c.prog)*dir;if(o!==c&&!o.fin&&d>1&&d<bd){bd=d;a.tg=o}}if(a.tg)break}}
 if(k==='bomb'){let bd=75;for(const o of cars){const d=o.prog-c.prog;if(o!==c&&!o.fin&&d>2&&d<bd){bd=d;a.tg=o}}}return a}
function fire(c,k,{tg,d,r}){const fx=Math.cos(c.h),fz=Math.sin(c.h);
 if(k==='turbo'){c.boost=TURBO;sfx.boost(near(c))}
 if(k==='oil'){const x=c.x-fx*2.6,z=c.z-fz*2.6,m=new THREE.Mesh(oilG,oilM);m.position.set(x,H(x,z)+.09,z);m.rotation.y=Math.random()*6;m.scale.setScalar(.2);m.receiveShadow=true;scene.add(m);oils.push({m,x,z,t:28,by:c,safe:1});sfx.oil(near(c))}
 if(k==='bowl'){const m=new THREE.Mesh(bowlG,bowlM),v=d<0?6:Math.hypot(c.vx,c.vz)+16;m.castShadow=true;scene.add(m);bowls.push({m,x:c.x+fx*2.9*d,y:c.y+1.4,z:c.z+fz*2.9*d,vx:fx*v*d,vz:fz*v*d,vy:0,t:20,n:3,dir:d,by:c,safe:1.5,i:c.i,ph:r});sfx.oil(near(c))}
 if(k==='rocket'){const e=tg&&tg.prog<c.prog?-1:1,m=rocketM();scene.add(m);bombs.push({m,x:c.x+fx*2.2*e,y:c.y+.8,z:c.z+fz*2.2*e,vx:fx*62*e,vz:fz*62*e,vy:0,t:2.6,by:c,tg,rk:true,e});sfx.boost(near(c))}
 if(k==='bomb'){const back=!tg,m=new THREE.Mesh(bombG,bombM);m.castShadow=true;scene.add(m);const sp=Math.hypot(c.vx,c.vz);bombs.push(back?{m,x:c.x-fx*2,y:c.y+1,z:c.z-fz*2,vx:c.vx-fx*(sp*.6+9),vz:c.vz-fz*(sp*.6+9),vy:7,t:1.6,by:c}:{m,x:c.x+fx*2,y:c.y+1.2,z:c.z+fz*2,vx:fx*(sp+22),vz:fz*(sp+22),vy:8,t:3,by:c,tg});sfx.oil(near(c))}
 if(k==='wave'){for(let i=0;i<3;i++){const mt=new THREE.MeshBasicMaterial({color:[0x59c3ff,0xffffff,0x9fe0ff][i],transparent:true});const m=new THREE.Mesh(waveG,mt);m.rotation.x=Math.PI/2;scene.add(m);waves.push({m,mt,c,t:-i*.09})}sfx.wave(near(c));for(const o of cars){const d=Math.hypot(o.x-c.x,o.z-c.z);if(o!==c&&d<17&&!o.inv){const a=Math.atan2(o.z-c.z,o.x-c.x);o.vx+=Math.cos(a)*9;o.vz+=Math.sin(a)*9;spin(o,.75)}}shake=Math.max(shake,near(c)*.4)}}
function spin(o,t){if(o.rem)return;if(o.inv>0||o.fin)return;const b=o.def.st[2];o.spin=t*(1.45-b*.07);o.sd=Math.random()<.5?-1:1;o.inv=o.spin+1.3;o.boost=0;if(o===player)buzz(60)}
function tumble(o,p=1){if(o.rem){o.inv=Math.max(o.inv,.6);return}if(o.inv>0||o.fin)return;const b=o.def.st[2];dent(o,.16);o.flip=o.ft=1.15*(1.4-b*.055)*p;o.vy=9*p;o.air=true;o.vx*=.35;o.vz*=.35;o.sd=Math.random()<.5?-1:1;o.inv=o.flip+1.5;o.boost=0;if(o===player){buzz(140);shake=1}}
const buzz=n=>{try{navigator.vibrate?.(n)}catch{}};
function explode(x,y,z,by){for(let i=0;i<34;i++){const f=i>17;puff(x+R(1.4),y+R(.8)+.6,z+R(1.4),R(11),3+Math.random()*7,R(9),f?.3+Math.random()*.35:1.2,f?1.3:1.6,f?2.6:4.6,f?1:.3,f?.12+Math.random()*.55:.2,f?.03:.18,f?.9:.55,f?0:3)}for(let i=0;i<14;i++)puff(x,y+.5,z,R(16),6+Math.random()*10,R(16),.8,.35,.1,1,.8,.3,1,26);sfx.boom(near({x,z}));shake=Math.max(shake,near({x,z}));for(const o of cars){const d=Math.hypot(o.x-x,o.z-z);if(d<4.4&&(o!==by||d<1.5))tumble(o)}for(const o of DYN){const d=Math.hypot(o.x-x,o.z-z)||1;if(d<8){o.vx+=(o.x-x)/d*22;o.vz+=(o.z-z)/d*22;o.vy=10}}}
function items(dt){for(const f of MOVE)f(time);bowlStep(dt);
 for(const b of boxes){if(b.off>0){b.off-=dt;b.m.visible=b.off<=0;continue}b.m.position.set(b.x,b.y+Math.sin(time*2.4+b.x)*.18,b.z);b.m.rotation.set(.5,time*1.4+b.z,.3);for(const c of cars)if(!c.fin&&Math.abs(c.y-b.y+1)<2&&(c.x-b.x)**2+(c.z-b.z)**2<2.4){b.off=4;b.m.visible=false;for(let i=0;i<8;i++)puff(b.x,b.y,b.z,R(6),R(5)+2,R(6),.5,.5,.1,1,.75,.15,1,9);if(!c.item&&!c.rem)giveItem(c);break}}
 for(let i=oils.length;i--;){const o=oils[i];o.t-=dt;o.safe-=dt;o.m.scale.setScalar(Math.min(1,o.m.scale.x+dt*4)*(o.t<1?Math.max(o.t,.01):1));for(const c of cars)if(!(c===o.by&&o.safe>0)&&!c.air&&!(c.inv>0)&&(c.x-o.x)**2+(c.z-o.z)**2<5){spin(c,1.15);sfx.oil(near(c));o.t=Math.min(o.t,.4)}if(o.t<=0)kill(oils,i)}
 for(let i=bombs.length;i--;){const b=bombs[i];b.t-=dt;if(b.tg){const a=Math.atan2(b.tg.z-b.z,b.tg.x-b.x),i2=locate(b.x,b.z,b.li??-1),far=Math.hypot(b.tg.x-b.x,b.tg.z-b.z)>24,q=at(i2.i+12*(b.e||1));b.li=i2.i;const g=far?Math.atan2(q.z-b.z,q.x-b.x):a,sp=b.rk?66:Math.max(54,Math.hypot(b.vx,b.vz));b.vx=lerp(b.vx,Math.cos(g)*sp,dt*(b.rk?11:7));b.vz=lerp(b.vz,Math.sin(g)*sp,dt*(b.rk?11:7))}b.vy-=b.rk?0:26*dt;b.x+=b.vx*dt;b.z+=b.vz*dt;b.y+=b.vy*dt;const g=H(b.x,b.z)+(b.rk?.8:.55);if(b.rk)b.y=lerp(b.y,b.tg&&Math.hypot(b.tg.x-b.x,b.tg.z-b.z)<14?b.tg.y+.6:g,dt*8);else if(b.y<g){b.y=g;b.vy=Math.abs(b.vy)*.5;if(!b.tg){b.vx*=.6;b.vz*=.6}}b.m.position.set(b.x,b.y,b.z);if(b.rk){b.m.rotation.y=-Math.atan2(b.vz,b.vx);for(let j=0;j<2;j++)puff(b.x-b.vx*.02,b.y,b.z-b.vz*.02,R(1),1,R(1),.55,.5,1.3,.7,.68,.66,.5)}else b.m.rotation.x+=dt*9;puff(b.x,b.y+.6,b.z,R(1),2,R(1),.35,.3,.7,1,.6,.2,.9);let hit=b.t<=0;if(b.rk){const l=locate(b.x,b.z,b.li??-1);if(Math.abs(l.lat)>l.q.hw+1)hit=true}for(const c of cars)if(c!==b.by&&(c.x-b.x)**2+(c.z-b.z)**2<3.2&&Math.abs(c.y-b.y)<2.5)hit=true;if(hit){explode(b.x,b.y,b.z,b.by);kill(bombs,i)}}
 for(let i=waves.length;i--;){const w=waves[i];w.t+=dt;const k=clamp(w.t/.6,0,1);w.m.position.set(w.c.x,w.c.y+.7,w.c.z);w.m.scale.set(1+k*16,1+k*16,8);w.mt.opacity=(1-k)*.9;if(k>=1)kill(waves,i)}}

/* ---------- araba fiziği ---------- */
let cars=[],player=null,time=0,raceT=0,state='load',shake=0,laps=3;const inp={l:0,r:0,ax:0,brake:0,drift:0};
const LVL=[{v:.8,a:.72,rub:.1,use:2.4},{v:.915,a:.89,rub:.08,use:1.3},{v:1,a:1.05,rub:.06,use:1}];let level=1;
function newCar(def,slot){const g=makeCar(def),s=-7-slot*4.6,p=P(s,(slot%2?1:-1)*4.2);return{def,g,x:p.x,y:p.y,z:p.z,h:p.ang,vx:0,vz:0,vy:0,air:false,i:locate(p.x,p.z).i,s:(s%LEN+LEN)%LEN,lat:0,prog:s,item:null,spin:0,flip:0,ft:1,boost:0,inv:0,sd:1,st:0,pit:0,rol:0,roll:0,stuck:0,fin:0,hold:0,tl:R(3),lt:0,lapT:0,best:0,lap:0,sk:.93+Math.random()*.07,drift:0,thr:0}}
const DT=[.55,1.25,2.2],DCOL=[0,[.25,.7,1],[1,.5,.08],[.85,.3,1]],driftLv=c=>DT.filter(t=>(c.dch||0)>=t).length;
function step(c,dt){if(c.rem)return remStep(c,dt);const[sH,sG,sB]=c.def.st,sv=SURF[c.sf||'asphalt'](sH,sG,sB,c.def.of).v*(c.def.ust?1.045:1)||(c.def.ust?1.045:1),go=state==='race'||state==='end';let thr=0,brk=0,ste=0,dr=0;
 if(go){if(c===player&&!c.fin&&!auto){ste=clamp(inp.r-inp.l+inp.ax,-1,1);thr=inp.brake?0:1;brk=inp.brake;dr=inp.drift}else[thr,ste,dr]=ai(c,dt)}
 c.inv=Math.max(0,c.inv-dt);c.boost=Math.max(0,c.boost-dt);const dis=c.spin>0||c.flip>0;if(c.spin>0)c.spin-=dt;if(dis){thr=0;ste=0;dr=0}
 let fx=Math.cos(c.h),fz=Math.sin(c.h),vf=c.vx*fx+c.vz*fz,vl=-c.vx*fz+c.vz*fx;
 const base=sv*(33+sH*1.12)*(c.lim??1),vmax=base*(c.boost>0?1.42:1),acc=(19+sH*.42+sG*.35)*(c.boost>0?3:1);
 c.st=lerp(c.st,ste,1-Math.exp(-dt*(9+sG*.4)*(c===player&&!auto?[.55,.72,1][scn.dir]:1)));c.thr=thr;
 if(!c.air){if(thr)vf+=acc*Math.max(-.7,1-vf/vmax)*dt;else vf-=vf*(dis?1.5:.55)*dt;if(brk)vf=Math.max(-9,vf-42*dt);if(thr===-1)vf-=60*dt;
  /* yüksek hızda sert direksiyon arkayı koparır: tutuş özelliği burada hissedilir */
  /* zemin: toprakta ve suda düşük tutuşlu araba daha çok kayar */
  const Z=SURF[c.sf=surfAt(c.x,c.z,c.i)](sH,sG,sB,c.def.of);if(c.def.ust){Z.g=Math.max(Z.g,1);Z.d*=.35}let surf=Z.g;if(WET.some(w=>(w.x-c.x)**2+(w.z-c.z)**2<w.r*w.r)){surf*=.3+sG*.05;vf-=vf*.32*dt;if(Math.abs(vf)>8&&Math.random()<dt*60)puff(c.x-fx*.6+R(.6),c.y+.2,c.z-fz*.6+R(.6),c.vx*.3+R(5),3+Math.random()*4,c.vz*.3+R(5),.45,.3,.8,.8,.88,.92,.7,14)}if(TRACK.slope){const sl=(hs(c.s+1.2)-hs(c.s-1.2))/2.4;if(sl)vf-=26*sl*Math.cos(c.h-at(c.i).ang)*dt}if(Z.d&&vf>0)vf-=vf*Z.d*dt;
  /* deniz: derinleştikçe yavaşlatır ve kıyıya iter, ağır araba daha iyi dayanır */
  if(SEA.on&&c.y<SEA.l-.12){const dp=clamp((SEA.l-c.y)/1.1,0,1);vf-=vf*(1.75-sB*.135)*dp*dt;surf*=.7;c.vz-=(11-sB)*1.1*dp*dt;if(Math.abs(vf)>5&&Math.random()<dt*90)puff(c.x+R(.9),SEA.l+.2,c.z+R(.9),c.vx*.35+R(6),4+Math.random()*5,c.vz*.35+R(6),.5,.35,1,.88,.95,.97,.8,16)}
  const sp=Math.abs(vf),load=Math.abs(c.st)*sp/41,slip=clamp(load*1.25-(.42+sG*.055+(c.boost>0?.35:0)),0,.75);c.drift=lerp(c.drift,dr&&sp>10?.78:slip*.9,1-Math.exp(-dt*7));
  const grip=(5+sG*1.05)*(c.boost>0&&!dr?1.45:1)*(1-.78*c.drift)*(dis?.25:1)*surf;const nl=vl*Math.exp(-grip*dt);vf+=Math.abs(vl-nl)*(dr?.6:.28)*Math.sign(vf||1);vl=nl;
  const tr=(1.75+sG*.085+(dr?.55:0))*clamp(sp/9,0,1)*(1-.18*clamp(sp/48,0,1))*Math.sign(vf||1);c.h+=c.st*tr*dt;vf-=vf*Math.abs(c.st)*(.16+c.drift*(dr?.04:.22))*dt;
  /* drift turbosu: kaydırdıkça dolar, bırakınca ateşlenir. Düşük tutuşlu araba daha çabuk doldurur */
  if(dr&&sp>13&&Math.abs(c.st)>.22&&c.drift>.5){c.dch=Math.min(2.6,(c.dch||0)+dt*Z.c*(.75+(10-sG)*.07)*(.6+Math.abs(c.st)*.6));if(Math.random()<dt*70&&driftLv(c)){const k=DCOL[driftLv(c)],e=Math.random()<.5?-1:1;puff(c.x-fx*.75-fz*.5*e,c.y+.15,c.z-fz*.75+fx*.5*e,-fx*3+R(2.5),2+Math.random()*3,-fz*3+R(2.5),.32,.2,.05,k[0],k[1],k[2],1,12)}}}
 else c.h+=c.st*.5*dt;
 if(dis)c.dch=0;else if(!dr&&c.dch){const l=driftLv(c);if(l){c.boost=Math.max(c.boost,[0,.55,.95,1.5][l]);sfx.boost(near(c)*(.5+l*.16));if(c===player)buzz(15*l)}c.dch=0}
 /* hız vektörü eski yön ekseninde: burun dönünce yan kayma kendiliğinden doğar */
 c.vx=vf*fx-vl*fz;c.vz=vf*fz+vl*fx;
 const ox=c.x,oz=c.z;c.x+=c.vx*dt;c.z+=c.vz*dt;let L=locate(c.x,c.z,c.i),gy=groundY(c.x,c.z,L.s,L.lat);
 if(gy-c.y>.75){/* rampanın yanı: kenar boyunca kay, arkası: geri sek */
  const r=RAMPS.find(r=>{const d=((L.s-r.s)%LEN+LEN)%LEN;return d<=r.len&&Math.abs(L.lat-r.lat)<=r.w}),e=r?L.lat-r.lat:0;
  if(r&&Math.abs(c.lat-r.lat)>r.w-.3){const sg=Math.sign(e),nx=-L.q.tz*sg,nz=L.q.tx*sg,o=r.w+.05-Math.abs(e),vn=c.vx*nx+c.vz*nz;c.x+=nx*o;c.z+=nz*o;if(vn<0){c.vx-=nx*vn*1.4;c.vz-=nz*vn*1.4;if(vn<-5)bang(c,-vn)}}
  else{c.x=ox;c.z=oz;const v=Math.hypot(c.vx,c.vz);c.vx*=-.3;c.vz*=-.3;bang(c,v)}
  L=locate(c.x,c.z,c.i);gy=groundY(c.x,c.z,L.s,L.lat)}
 /* kaldırım ve duvarlar */
 const hw=L.q.hw-.62;if(Math.abs(L.lat)>hw){const sg=Math.sign(L.lat),nx=-L.q.tz*sg,nz=L.q.tx*sg,o=Math.abs(L.lat)-hw;c.x-=nx*o;c.z-=nz*o;const vn=c.vx*nx+c.vz*nz;if(vn>0){c.vx-=nx*vn*1.35;c.vz-=nz*vn*1.35;const f=1-clamp(vn*.012,0,.35)*(c.def.tmp?.4:1);c.vx*=f;c.vz*=f;c.h+=clamp(wrapA(L.q.ang-c.h),-1,1)*clamp(vn*.018,0,.3);if(vn>5)bang(c,vn);else if(Math.random()<.3)puff(c.x+nx*.6,c.y+.3,c.z+nz*.6,R(3),2,R(3),.25,.12,.05,1,.8,.4,1,12)}}
 for(const o of CIR){const dx=c.x-o.x,dz=c.z-o.z,rr2=o.r+.8,d2=dx*dx+dz*dz;if(d2<rr2*rr2){const d=Math.sqrt(d2)||.01,nx=dx/d,nz=dz/d;c.x=o.x+nx*rr2;c.z=o.z+nz*rr2;const vn=c.vx*nx+c.vz*nz;if(vn<0){c.vx-=nx*vn*1.4;c.vz-=nz*vn*1.4;bang(c,-vn)}}}
 for(const o of SPINNER){const dx=c.x-o.x,dz=c.z-o.z,d=Math.hypot(dx,dz);if(d<o.r){c.vx+=-dz/d*o.v*dt*3;c.vz+=dx/d*o.v*dt*3}}
 const ds=wrapS(L.s-c.s);c.s=L.s;c.i=L.i;c.lat=L.lat;c.prog+=ds;
 /* düşey hareket */
 const vyG=(gy-c.gy)/dt;if(!c.air){if(c.gy!==undefined&&gy<c.y-.22){c.air=true;c.vy=clamp(c.lvy||0,-2,12)}else{c.y=gy;c.lvy=c.gy===undefined?0:lerp(c.lvy||0,clamp(vyG,-14,14),.5)}}
 if(c.air){c.vy-=27*dt;c.y+=c.vy*dt;if(c.y<=gy){const im=-c.vy;c.y=gy;c.air=false;c.lvy=0;if(im>7&&!dis){for(let i=0;i<6;i++)dust(c,1);if(c===player)shake=Math.max(shake,im*.02);if(!c.fin&&im>8.5&&c.def.zip&&!(im>17+sB*.55)){c.boost=Math.max(c.boost,.6);sfx.boost(near(c)*.5)}if(im>(at(c.i).type==='kaucuk'||at(c.i).type==='kum'?16:13.5)+sB*.55+(c.def.zip?3:0)||(Math.abs(c.rol)>.3&&sB<4))spin(c,.6)}if(c.flip>0&&im>4)c.vy=im*.3,c.air=true}}
 c.gy=gy;if(c.flip>0){c.flip-=dt;if(c.flip<=0)c.flip=0}
 const mv=Math.hypot(c.vx,c.vz);if(go&&!c.fin&&mv<2.2&&!dis){c.stuck+=dt;if(c.stuck>(c===player&&!auto?2.6:1.6))respawn(c)}else c.stuck=0;
 if(!c.air&&mv>6&&(c.drift>.45||c.spin>0)&&Math.random()<dt*46)dust(c,.8);if(SURF[c.sf]?.(5,5,5).dust&&!c.air&&mv>12&&Math.random()<dt*22)dust(c,.6);
 if(c.boost>0&&Math.random()<dt*80)puff(c.x-fx*1.1,c.y+.35,c.z-fz*1.1,-fx*6+R(1),R(.6),-fz*6+R(1),.16,.42,.08,1,.45+Math.random()*.3,.12,.8);
 /* tur */
 if(!c.fin&&go){c.lapT+=dt;const l=Math.floor(c.prog/LEN);if(l>c.lap){c.lap=l;if(!c.best||c.lapT<c.best)c.best=c.lapT;c.lapT=0;if(l>=laps){c.fin=raceT;if(c===player)finish()}else if(c===player){note(l===laps-1?'Son tur!':`${l+1}. tur`);sfx.beep(l===laps-1)}}else if(c.lap===0&&c.prog<0)c.lapT=0}
 c.spd=vf}
const wrapS=d=>((d+LEN/2)%LEN+LEN)%LEN-LEN/2;
function dust(c,a){const k=SURF[c.sf||'asphalt'](5,5,5).dust||[.82,.81,.8];puff(c.x-Math.cos(c.h)*.8+R(.4),c.y+.15,c.z-Math.sin(c.h)*.8+R(.4),c.vx*.15+R(1),1+Math.random(),c.vz*.15+R(1),.7,.5,2,...k,.42*a)}
function bang(c,v){dent(c,v*.006);const k=clamp(v/28,0,1);sfx.hit(near(c)*k);if(c===player){shake=Math.max(shake,k*.6);buzz(20)}for(let i=0;i<v/5;i++)puff(c.x,c.y+.4,c.z,R(7),3+R(2),R(7),.35,.14,.05,1,.8,.4,1,14);if(v>19+c.def.st[2]*1.1+(c.def.tmp?14:0))spin(c,.55)}
function respawn(c){const rl=clamp(c.lat,-3,3)*.5+(Math.random()-.5)*3,p=P(c.s,rl);p.y=groundY(p.x,p.z,c.s,rl);Object.assign(c,{x:p.x,z:p.z,y:p.y+1.2,h:p.ang,vx:Math.cos(p.ang)*9,vz:Math.sin(p.ang)*9,vy:0,air:true,stuck:0,spin:0,flip:0,inv:1.5,gy:p.y,i:locate(p.x,p.z).i,av:0})}
/* rakipler: yarış çizgisi, engelden kaçınma, joker */
function ai(c,dt){const L=LVL[level],v=Math.hypot(c.vx,c.vz);c.lt-=dt;if(c.lt<=0){c.lt=1+Math.random()*2.2;c.want=R(.55)}
 const look=7+v*.33,q=P(c.s+look),k=at(c.i+Math.round(look*1.3/DS)).k;let tl=clamp(c.want*(q.hw-2)+k*150,-(q.hw-2.2),q.hw-2.2);
 if(SEA.on&&q.z>84)tl=SEA.dg?q.hw-3.5:-1.5-c.want*3;
 const dodge=(x,z,r)=>{const dx=x-c.x,dz=z-c.z,f=dx*Math.cos(c.h)+dz*Math.sin(c.h);if(f<1||f>8+v*.75)return;const l=locate(x,z,c.i+Math.round(f/DS)).lat,e=l-c.lat;if(Math.abs(l-tl)<r+1.3||Math.abs(e)<r+1){const s=l>q.hw-r-2.6?-1:l<-(q.hw-r-2.6)?1:e>0?-1:1;tl=l+s*(r+1.9)}};
 let hint=null;for(const h of HINT){if(h.keep)continue;const d=wrapS(h.s-c.s);if(d>-3&&d<34){hint=h.f(time+Math.max(0,d)/Math.max(v,14));tl=hint}}
 if(hint===null)for(const o of CIR)dodge(o.x,o.z,o.r);if(level){for(const o of oils)dodge(o.x,o.z,2);for(const o of bowls)dodge(o.x,o.z,1.3)}for(const r of RAMPS){const d=wrapS(r.s+r.len/2-c.s);if(d>-r.len&&d<8+v&&Math.abs(c.lat-r.lat)<r.w+1.6){const near=wrapS(r.s-c.s)>9;tl=near&&Math.abs(c.lat-r.lat)>r.w-.8?r.lat+Math.sign(c.lat-r.lat||1)*(r.w+1.8):r.lat}else if(d>-r.len&&d<8+v&&Math.abs(tl-r.lat)<r.w+1.8)tl=r.lat+Math.sign(c.lat-r.lat)*(r.w+2)}
 for(const o of cars)if(o!==c){const d=o.prog-c.prog;if(d>0&&d<6&&Math.abs(o.lat-c.lat)<1.7&&Math.hypot(o.vx,o.vz)<v+1)tl+=o.lat>c.lat?-2.6:2.6}
 tl=clamp(tl,-(q.hw-1.4),q.hw-1.4);const g=P(c.s+look,tl),e=wrapA(Math.atan2(g.z-c.z,g.x-c.x)-c.h);let mk=0;for(let j=4;j<v*.85/DS;j+=5)mk=Math.max(mk,Math.abs(at(c.i+j).k));
 const vc=Math.sqrt((c.sf==='kum'||c.sf==='derin'?30+c.def.of*28:c.sf==='parke'||c.sf==='fayans'?(c.sf==='parke'?51:40+(6-c.def.st[1])*1.6):34+c.def.st[1]*3.1)*L.a/Math.max(mk,.008))*(c.boost>0?1.15:1),gap=player?clamp((c.prog-refProg())/60,-1,1):0;c.lim=c===player?1:L.v*c.sk*(1-gap*L.rub*(gap>0?1.5:1));if(c.fin)c.lim=.6;
 if(c.item&&!c.fin&&(c!==player||auto)){c.hold-=dt;if(c.hold<0){let ok=true;const hi=c.item;if(hi==='turbo')ok=mk<.016;if(hi==='oil'||hi==='bowl')ok=(at(c.i).hw<7.5&&cars.some(o=>c.prog-o.prog>2&&c.prog-o.prog<45))||c.hold<-7;if(hi==='wave')ok=cars.some(o=>o!==c&&Math.hypot(o.x-c.x,o.z-c.z)<13);if(hi==='bomb'||hi==='rocket')ok=cars.some(o=>Math.abs(o.prog-c.prog)<60&&o!==c);if(ok)useItem(c)}}
 return[v>vc*1.12?-1:v>vc?0:1,clamp(e*2.7,-1,1),c===player&&testDrift&&Math.abs(at(c.i+5).k)>.011?1:0]}
let testDrift=false;
function collide(){for(let i=0;i<cars.length;i++)for(let j=i+1;j<cars.length;j++){const a=cars[i],b=cars[j],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)||.01;if(d<1.55&&Math.abs(a.y-b.y)<1.1){const nx=dx/d,nz=dz/d,ma=(2+a.def.st[2])*(a.def.tmp?2.4:1),mb=(2+b.def.st[2])*(b.def.tmp?2.4:1),o=1.55-d,t=ma+mb;if(!a.rem){a.x-=nx*o*mb/t;a.z-=nz*o*mb/t}if(!b.rem){b.x+=nx*o*ma/t;b.z+=nz*o*ma/t}const v=(a.vx-b.vx)*nx+(a.vz-b.vz)*nz;if(v>0){const J=v*1.35/t;if(!a.rem){a.vx-=nx*J*mb;a.vz-=nz*J*mb}if(!b.rem){b.vx+=nx*J*ma;b.vz+=nz*J*ma}if(v>5){if(v>9){if(a.def.tmp&&!b.def.tmp)spin(b,.5);if(b.def.tmp&&!a.def.tmp)spin(a,.5)}sfx.hit(near(a)*clamp(v/20,0,1));if(a===player||b===player)shake=Math.max(shake,v*.015)}}}}}
function dyn(dt){for(const o of DYN){for(const c of cars){const dx=o.x-c.x,dz=o.z-c.z,rr2=o.r+.8,d=Math.hypot(dx,dz)||.01;if(d<rr2&&Math.abs(o.y-c.y)<o.r+1){const nx=dx/d,nz=dz/d,v=(c.vx-o.vx)*nx+(c.vz-o.vz)*nz;o.x=c.x+nx*rr2;o.z=c.z+nz*rr2;if(v>0){o.vx+=nx*v*1.5;o.vz+=nz*v*1.5;o.vy=Math.min(9,v*.28);c.vx-=nx*v*o.mass;c.vz-=nz*v*o.mass;o.tilt!==undefined&&(o.fall=1);sfx.hit(near(c)*.4)}}}
  const sp=Math.hypot(o.vx,o.vz);if(sp<.05&&!o.vy&&!o.dirty)continue;o.dirty=false;const g0=o.roll?o.r:0;o.x+=o.vx*dt;o.z+=o.vz*dt;o.vy-=26*dt;o.y+=o.vy*dt;const g=H(o.x,o.z)+g0;if(o.y<g){o.y=g;o.vy=o.vy<-3?-o.vy*.45:0}const f=Math.exp(-dt*(o.roll?.55:2.6));o.vx*=f;o.vz*=f;const l=locate(o.x,o.z,o.i);o.i=l.i;const w=l.q.hw-o.r;if(Math.abs(l.lat)>w){const s=Math.sign(l.lat),nx=-l.q.tz*s,nz=l.q.tx*s,e=Math.abs(l.lat)-w,v=o.vx*nx+o.vz*nz;o.x-=nx*e;o.z-=nz*e;if(v>0){o.vx-=nx*v*1.6;o.vz-=nz*v*1.6}}
  o.m.position.set(o.x,o.y,o.z);if(o.roll&&sp>.05)o.m.rotateOnWorldAxis(V(o.vz/sp,0,-o.vx/sp),sp*dt/o.r);else if(o.fall){o.tilt=lerp(o.tilt,1.38,1-Math.exp(-dt*9));o.m.rotation.set(0,Math.atan2(-o.vz,o.vx||.01)*(sp>1?1:0)||o.m.rotation.y,-o.tilt);o.m.position.y+=.5*o.tilt/1.38}}}
function resetDyn(){for(const o of DYN)Object.assign(o,{x:o.x0,z:o.z0,vx:0,vz:0,vy:0,y:H(o.x0,o.z0)+(o.roll?o.r:0),fall:0,tilt:o.roll?undefined:0,i:locate(o.x0,o.z0).i}),o.m.position.set(o.x,o.y,o.z),o.m.rotation.set(0,0,0)}
function pose(c,dt){const g=c.g,fx=Math.cos(c.h),fz=Math.sin(c.h),L1=locate(c.x+fx*.9,c.z+fz*.9,c.i),L2=locate(c.x-fx*.9,c.z-fz*.9,c.i);let pit=Math.atan2(groundY(c.x+fx*.9,c.z+fz*.9,L1.s,L1.lat)-groundY(c.x-fx*.9,c.z-fz*.9,L2.s,L2.lat),1.8);if(c.air||Math.abs(pit)>.5)pit=clamp(c.vy*.028,-.4,.35);c.pit=lerp(c.pit,pit,1-Math.exp(-dt*(c.air?4:16)));
 const v=Math.hypot(c.vx,c.vz),lean=c.st*v*.0042*(1.35-c.def.st[2]*.06);c.rol=lerp(c.rol,lean,1-Math.exp(-dt*9));const sq=((c.spd||0)-(c.ls||0))/Math.max(dt,.001);c.ls=c.spd||0;c.sq=lerp(c.sq||0,clamp(sq*.0022,-.07,.07),1-Math.exp(-dt*8));
 const sp=c.spin>0?c.sd*c.spin*9.4:0,tm=c.flip>0?(1-c.flip/c.ft)*6.283*2*c.sd:0;g.root.position.set(c.x,c.y+(c.flip>0?Math.abs(Math.sin(tm/2))*.7:0),c.z);g.root.rotation.set(tm,-c.h+sp,c.pit,'YZX');g.body.rotation.set(c.rol,0,c.sq);g.body.position.y=v>3&&!c.air?Math.sin(time*47+c.sk*90)*.008:0;
 skid(c,v);grime(c,v,dt);
 c.wa=(c.wa||0)-(c.spd||0)*dt/g.wr;for(const w of g.wheels){if(w.f)w.p.rotation.y=-c.st*.42;w.s.rotation.z=c.wa}
 g.root.visible=!(c===player&&c.inv>0&&!c.spin&&!c.flip&&state==='race'&&Math.sin(time*40)>.55&&c.inv<1.2)}
