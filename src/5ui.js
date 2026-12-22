/* ---------- kamera, arayüz, döngü ---------- */
let showT=0,sel=0,camP=V(),camL=V(),camH=0,cdT=0,noteT=0,auto=false,show=null;try{sel=clamp(+localStorage.kgpCar||0,0,7);level=clamp(+(localStorage.kgpLvl??1),0,2)}catch{}
const save=(k,v)=>{try{localStorage[k]=v}catch{}},fmt=t=>`${t/60|0}:${(t%60).toFixed(1).padStart(4,'0').replace('.',',')}`;
/* görüntü hattı: HDR hedef → parlama → ton eşleme, renk ayarı, hızda kenar bulanıklığı */
const RT=(s=0)=>new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:s,depthBuffer:s>0}),rtA=RT(4),rtB=RT(),rtC=RT(),qScene=new THREE.Scene(),qCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
const pass=(u,f)=>new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D t;'+f});
const brightM=pass({t:{value:rtA.texture}},'void main(){vec3 c=min(texture2D(t,u).rgb,vec3(12.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.1,2.4,l),1.);}'),
 blurM=pass({t:{value:null},d:{value:new THREE.Vector2()}},'uniform vec2 d;void main(){vec3 c=texture2D(t,u).rgb*.2;for(int i=1;i<6;i++){float f=float(i),w=.16*exp(-f*f*.09);c+=(texture2D(t,u+d*f*1.6).rgb+texture2D(t,u-d*f*1.6).rgb)*w*.82;}gl_FragColor=vec4(c,1.);}'),
 outM=pass({t:{value:rtA.texture},b:{value:rtB.texture},s:{value:0}},`uniform sampler2D b;uniform float s;void main(){vec2 q=u-.5;float e=dot(q,q);vec3 c=texture2D(t,u).rgb;
 if(s>.01){float k=smoothstep(.06,.4,e)*s*.055;for(int i=1;i<6;i++)c+=texture2D(t,u-q*k*float(i)).rgb;c/=6.;}
 c+=texture2D(b,u).rgb*.32;gl_FragColor=vec4(c*(1.-e*.42),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 vec3 g=gl_FragColor.rgb;float l=dot(g,vec3(.3,.59,.11));g=mix(vec3(l),g,.94);g=mix(g,g*g*(3.-2.*g),.28);g*=mix(vec3(.96,.99,1.04),vec3(1.03,1.,.95),l);gl_FragColor=vec4(g,1.);}`),qMesh=new THREE.Mesh(new THREE.PlaneGeometry(2,2),outM);qMesh.frustumCulled=false;qScene.add(qMesh);
const run=(m,to)=>{qMesh.material=m;renderer.setRenderTarget(to);renderer.render(qScene,qCam)};
function draw(){renderer.setRenderTarget(rtA);renderer.render(scene,camera);run(brightM,rtB);for(let i=0;i<2;i++){blurM.uniforms.t.value=rtB.texture;blurM.uniforms.d.value.set((1+i)/rtB.width,0);run(blurM,rtC);blurM.uniforms.t.value=rtC.texture;blurM.uniforms.d.value.set(0,(1+i)/rtB.height);run(blurM,rtB)}
 const v=player&&state==='race'?clamp(((player.spd||0)-30)/28,0,.55)+(player.boost>0?.6:0):0;outM.uniforms.s.value=lerp(outM.uniforms.s.value,v,.12);run(outM,null)}
function size(){const w=innerWidth,h=innerHeight,p=renderer.getPixelRatio();renderer.setSize(w,h,false);camera.aspect=w/h;rtA.setSize(w*p|0,h*p|0);const W=Math.max(8,w*p/4|0),Y=Math.max(8,h*p/4|0);rtB.setSize(W,Y);rtC.setSize(W,Y);pm.uniforms.h.value=h*p}
let dpr=Math.min(devicePixelRatio||1,2);renderer.setPixelRatio(dpr);addEventListener('resize',size);
function fov(base){/* dikey ekranda da yeterli yatay görüş */const a=camera.aspect,h=a<1?lerp(56,62,a):base*1;camera.fov=a<1?clamp(2*Math.atan(Math.tan(h*Math.PI/360)/a)*57.3,base,88):base;camera.updateProjectionMatrix()}
function chase(dt,snap){const c=player,v=Math.hypot(c.vx,c.vz),va=v>4?Math.atan2(c.vz,c.vx):c.h,t=c.spin>0||c.flip>0?va:c.h+wrapA(va-c.h)*.45;camH=snap?c.h:camH+wrapA(t-camH)*(1-Math.exp(-dt*6.5));const back=5+v*.03+(c.boost>0?.9:0),cy=c.y+(c.air?-.2:0);let x=c.x-Math.cos(camH)*back,z=c.z-Math.sin(camH)*back;{const l=locate(x,z,c.i),w=l.q.hw-.7,o=Math.abs(l.lat)-w;if(o>0){x+=l.q.tz*Math.sign(l.lat)*o;z-=l.q.tx*Math.sign(l.lat)*o}}let ty=lerp(H(x,z),cy,.7)+2.25;
 const L=locate(x,z,c.i);for(const r of ROOFS){const a=Math.abs(wrapS(r.s-L.s)),b=Math.abs(L.lat-r.lat);if(a<r.l+2.5&&b<r.w)ty=Math.min(ty,H(x,z)+r.y-.35)}
 const k=snap?1:1-Math.exp(-dt*10);camP.x=x;camP.z=z;camP.y=lerp(camP.y,Math.max(ty,groundY(x,z,L.s,L.lat)+.8),k);const la=6;camL.set(c.x+Math.cos(camH)*la,lerp(camL.y,c.y+1,snap?1:1-Math.exp(-dt*12)),c.z+Math.sin(camH)*la);
 camera.position.copy(camP);if(shake>.01){camera.position.x+=R(shake*.3);camera.position.y+=R(shake*.25);shake*=Math.exp(-dt*6)}camera.lookAt(camL);c.fv=lerp(c.fv||66,63+v*.33+(c.boost>0?13:0),1-Math.exp(-dt*5));fov(c.fv)}
function note(t){$('note').textContent=t;noteT=2.2}
function hudItem(){const k=player?.item;$('item').innerHTML=k?`<img src="ico/${k}.webp" alt=""><span>${ITEMS[k].n}</span>`:'';$('item').classList.toggle('on',!!k);$('item').setAttribute('aria-label',k?ITEMS[k].n+' kullan':'Joker yok')}
const MF=[0,0,1];function fitMap(){const X=TR.map(q=>q.x),Z=TR.map(q=>q.z),a=Math.min(...X),b=Math.max(...X),c=Math.min(...Z),d=Math.max(...Z);MF[0]=(a+b)/2;MF[1]=(c+d)/2;MF[2]=Math.min(214/(b-a),158/(d-c))}
const mc=$('map').getContext('2d'),mx=x=>120+(x-MF[0])*MF[2],mz=z=>92+(z-MF[1])*MF[2];let lastHud='';
function hud(){const r=rankOf(player)+1,l=clamp(Math.floor(player.prog/LEN)+1,1,laps),t=r+'|'+l;if(t!==lastHud){lastHud=t;$('pos').innerHTML=`${r}<small>/${cars.length}</small>`;$('lap').textContent=`Tur ${l}/${laps}`}
 $('knob').style.transform=`rotate(${(player.st*105).toFixed(1)}deg)`;{const l=driftLv(player),d=player.dch||0,e=$('drift');e.style.setProperty('--p',(l>2?1:(d-(DT[l-1]||0))/(DT[l]-(DT[l-1]||0)))*100+'%');e.dataset.l=l}
 mc.clearRect(0,0,240,184);mc.lineJoin='round';for(const[w,c]of[[15,'#0c0f1390'],[8,'#ffffff']]){mc.lineWidth=w;mc.strokeStyle=c;mc.beginPath();for(let i=0;i<N;i+=12)mc.lineTo(mx(TR[i].x),mz(TR[i].z));mc.closePath();mc.stroke()}for(const c of[...cars].sort((a,b)=>(a===player)-(b===player))){mc.fillStyle='#'+_c.set(c.def.c).getHexString();mc.strokeStyle=c===player?'#fff':'#0c0f13';mc.lineWidth=3;mc.beginPath();mc.arc(mx(c.x),mz(c.z),c===player?10:7,0,7);mc.fill();mc.stroke()}
 const w=player.prog>5&&Math.cos(player.h-at(player.i).ang)<-.45&&player.spd>3&&!player.spin;if(w){$('note').textContent='Ters yön!';noteT=.2}}
function clearRace(){for(const c of cars)scene.remove(c.g.root);cars=[];player=null;for(const l of[oils,bombs,waves,bowls])while(l.length)kill(l,0);for(const b of boxes){b.off=0;b.m.visible=true}resetDyn();if(S.eg){S.eg.gain.value=0;S.sg.gain.value=0}}
function menu(){clearRace();if(inCup){inCup=false;cupBtn()}state='menu';$('hud').hidden=true;$('end').hidden=true;$('menu').hidden=false;choose(sel)}
function choose(i){sel=(i+8)%8;showT=time;save('kgpCar',sel);if(show)scene.remove(show.root);const d=CARS[sel];show=makeCar(d);show.root.position.set(-8,.04,1);$('cn').textContent=d.n;$('cd').textContent=d.d;d.st.forEach((v,k)=>$('b'+k).style.width=v*10+'%')}
function levelUI(){$('tn').textContent=TRACKS[trackId].ad;[...$('diff').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===level))}
function start(){clearRace();camera.clearViewOffset();if(show){scene.remove(show.root);show=null}const o=inCup?[...cup.o]:CARS.map((_,i)=>i).filter(i=>i!==sel).sort(()=>Math.random()-.5).slice(0,5);if(!inCup)o.splice(3,0,sel);cars=o.map((d,i)=>newCar(CARS[d],i));player=cars[3];for(const c of cars)c.want=R(.5);
 state='count';cdT=3.6;raceT=0;shake=0;lastHud='';noteT=0;$('note').textContent='';$('menu').hidden=true;$('end').hidden=true;$('hud').hidden=false;hudItem();for(const c of cars)pose(c,.016);camP.y=player.y+2;chase(.016,true);
 let n='';try{n=localStorage.kgpHelp2}catch{}if(!n){note(matchMedia('(pointer:coarse)').matches?'Gaz otomatik. Kaydır tuşunu virajda basılı tut, bırakınca turbo atar.':'Ok tuşları: direksiyon ve fren. Boşluk: virajda kaydır, bırakınca turbo. Enter: joker');noteT=6;save('kgpHelp2',1)}}
/* sonuç tablosu: rakipler bitirdikçe canlı güncellenir */
let endN=-1;function endTable(){const n=cars.filter(c=>c.fin).length;if(n===endN)return;endN=n;$('el').innerHTML=[...cars].sort((a,b)=>score(b)-score(a)).map((c,i)=>`<li class="${c===player?'me':''}"><b>${i+1}</b><span>${c.def.n}${c===player?' (sen)':''}</span><span>${c.fin?fmt(c.fin):'yolda…'}</span></li>`).join('')}
function finish(){endN=-1;state='end';const r=rankOf(player)+1;sfx.pick();$('msg').textContent=r+'. oldun!';let b=0;try{b=+localStorage['turbinoBest'+(trackId+2)]||0}catch{}const nb=!b||player.best<b;if(nb)save('turbinoBest'+(trackId+2),player.best);setTimeout(()=>{if(state!=='end')return;$('back').textContent=inCup?'Menü':'Araba değiştir';$('again').textContent=inCup?'Puan durumu':'Tekrar yarış';$('et').textContent=['Birinci! '+TRACKS[trackId].win,'İkinci, ucu ucuna.','Üçüncü, kürsüdesin.','Dördüncü oldun.','Beşinci oldun.','Altıncı oldun.'][r-1];endTable();$('eb').textContent=`En iyi turun ${fmt(player.best)}${nb?', yeni rekor!':` · rekor ${fmt(b)}`}`;$('hud').hidden=true;$('end').hidden=false},2300)}
for(const k in ITEMS)new Image().src='ico/'+k+'.webp';
/* girişler */
$('prev').onclick=()=>choose(sel-1);$('next').onclick=()=>choose(sel+1);$('go').onclick=()=>{audioInit();inCup=false;start()};$('again').onclick=()=>{audioInit();inCup?cupScore():start()};$('back').onclick=$('quit').onclick=menu;
const goTrack=d=>{const i=(trackId+d+TRACKS.length)%TRACKS.length;$('lt').textContent=TRACKS[i].ad+' hazırlanıyor…';$('load').hidden=false;setTimeout(()=>{loadTrack(i);save('turbinoPist',i);levelUI();$('load').hidden=true},60)};$('tp').onclick=()=>goTrack(-1);$('tx').onclick=()=>goTrack(1);
[...$('diff').children].forEach((b,i)=>b.onclick=()=>{level=i;save('kgpLvl',i);levelUI()});$('snd').onclick=()=>{S.on=!S.on;if(S.m)S.m.gain.value=S.on?.5:0;$('snd').style.opacity=S.on?1:.4};
const hold=(id,k)=>{const e=$(id);e.addEventListener('pointerdown',v=>{v.preventDefault();e.setPointerCapture(v.pointerId);inp[k]=1;e.classList.add('down')});for(const n of['pointerup','pointercancel','lostpointercapture'])e.addEventListener(n,()=>{inp[k]=0;e.classList.remove('down')})};hold('drift','drift');hold('brake','brake');
$('item').addEventListener('pointerdown',e=>{e.preventDefault();if(player&&state==='race')useItem(player)});
/* direksiyon: parmağı sağa sola kaydır, simit döner */
{const e=$('steer');let id=null;const mv=v=>{const r=e.getBoundingClientRect(),m=59,a=clamp(v.clientX-r.left-r.width/2,-m,m)/m;inp.ax=Math.sign(a)*Math.pow(Math.abs(a),1.25)};e.addEventListener('pointerdown',v=>{v.preventDefault();id=v.pointerId;e.setPointerCapture(id);mv(v)});e.addEventListener('pointermove',v=>{if(v.pointerId===id)mv(v)});for(const n of['pointerup','pointercancel','lostpointercapture'])e.addEventListener(n,v=>{if(v.pointerId===id){id=null;inp.ax=0}})}
const KEY={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowDown:'brake',KeyS:'brake',Space:'drift'};
addEventListener('keydown',e=>{if(state==='menu'){if(e.code==='ArrowLeft')choose(sel-1);if(e.code==='ArrowRight')choose(sel+1);return}if(KEY[e.code]){inp[KEY[e.code]]=1;e.preventDefault()}if(e.code==='Enter'&&state==='race'&&!e.repeat){useItem(player);e.preventDefault()}});addEventListener('keyup',e=>{if(KEY[e.code])inp[KEY[e.code]]=0});
addEventListener('blur',()=>{for(const k in inp)inp[k]=0});for(const n of['gesturestart','gesturechange','contextmenu','dblclick'])document.addEventListener(n,e=>e.preventDefault(),{passive:false});
/* iPhone çift dokunma ve iki parmak yakınlaştırmasını kapat; düğmeler çalışmaya devam eder */
{let lt=0;document.addEventListener('touchstart',e=>{if(e.touches.length>1||!e.target.closest('button,.card'))e.preventDefault()},{passive:false});
document.addEventListener('touchmove',e=>{if(!e.target.closest('.card'))e.preventDefault()},{passive:false});
document.addEventListener('touchend',e=>{const t=e.timeStamp,b=e.target.closest('button');if(t-lt<400){e.preventDefault();if(b&&!b.classList.contains('pad'))b.click()}lt=t},{passive:false})}
document.addEventListener('visibilitychange',()=>{if(S.ctx)document.hidden?S.ctx.suspend():S.ctx.resume()});
function tick(dt){time+=dt;windU.value=time;
 if(state==='menu'){if(show){const w=innerWidth,h=innerHeight;if(h<=430&&w>h)camera.setViewOffset(w,h,w*.23,0,w,h);const a=.62+(time-showT)*.3,p=camera.aspect<1;camera.position.set(-8+Math.cos(a)*4.4,1.55,1+Math.sin(a)*4.4);camera.lookAt(-8,p?-.15:.1,1);fov(p?50:42);show.root.rotation.y=0}}
 else if(player){if(state==='count'){const o=Math.ceil(cdT);cdT-=dt;const n=Math.ceil(cdT);if(n!==o&&n>=0)sfx.beep(n===0);$('msg').textContent=n>3?'':n>0?n:'';if(cdT<=0){state='race';$('msg').textContent='Bas!';setTimeout(()=>{if(state==='race')$('msg').textContent=''},800)}}
  else{raceT+=dt}
  const n=Math.max(1,Math.ceil(dt*90)),h=dt/n;for(let i=0;i<n;i++){for(const c of cars)step(c,h);collide();dyn(h)}items(dt);for(const c of cars)pose(c,dt);chase(dt);if(state==='end'&&!$('end').hidden)endTable();if(state!=='end'||!$('hud').hidden)hud();if(noteT>0&&(noteT-=dt)<=0)$('note').textContent='';
  if(S.eg){const v=Math.abs(player.spd||0),t=S.ctx.currentTime;S.o.forEach((o,i)=>o.frequency.setTargetAtTime((70+v*8.5+(player.boost>0?70:0)+(state==='count'?Math.sin(time*9)*12+25:0))*(i?2.01:1),t,.05));S.f.frequency.setTargetAtTime(500+v*55,t,.05);S.eg.gain.setTargetAtTime(state==='end'?.03:.1,t,.1);S.sg.gain.setTargetAtTime(!player.air&&v>6&&(player.drift>.45||player.spin>0)?.13:0,t,.05)}}
 else if(state==='podium')podTick(dt);
 else return;
 particles(dt);const f=player&&state!=='menu'?player:{x:-8,y:0,z:1,h:0},k=player?16:0,sx=f.x+Math.cos(f.h)*k,sz=f.z+Math.sin(f.h)*k,q=1.5;sun.target.position.set(Math.round(sx/q)*q,f.y,Math.round(sz/q)*q);sun.position.copy(sun.target.position).addScaledVector(sunDir,130);sky.position.set(camera.position.x,0,camera.position.z)}
/* kare süresi uzarsa çözünürlüğü kademeli düşür */
let last=0,acc=0,fr=0;function loop(t){requestAnimationFrame(loop);const raw=(t-last)/1000;last=t;if(raw<=0||raw>1)return;tick(Math.min(raw,.05));draw();acc+=raw;if(++fr===60){const a=acc/60;if(a>.0235&&dpr>.85){dpr=Math.max(.85,dpr*.84);renderer.setPixelRatio(dpr);size()}acc=fr=0}}
