/* ---------- ÇEVRİMİÇİ: telefonlar PeerJS ile doğrudan bağlanır, ortada oyun sunucusu yok ----------
   Herkes kendi arabasını hesaplar ve saniyede 20 kez durumunu yollar. Odayı kuran botları da yürütür ve mesajları dağıtır.
   Joker atışı olay olarak gider, her telefon mermiyi kendi çizer; isabete vurulan arabanın sahibi karar verir. */
const net={on:false,host:false,peer:null,cs:new Map(),up:null,me:0,code:'',list:[],busy:false,grid:null,t0:0,rtt:.08,ready:null,q:0,sa:0,sec:0,nid:1,fin:0,try:0,tm:0};
const HZ=1/20,ABC='ABCDEFGHJKLMNPRSTUVYZ',NMAX=6,esc=s=>String(s).replace(/[&<>"']/g,m=>'&#'+m.charCodeAt(0)+';'),nameOf=s=>String(s??'').trim().slice(0,12)||'Oyuncu';
let myName='';try{myName=localStorage.turbinoAd||''}catch{}
const inClaude=/claude|anthropic/.test(location.hostname);
const oSay=(t='')=>$('os').textContent=t;
let peerLib=null;const loadPeer=()=>peerLib??=new Promise((ok,no)=>{const s=document.createElement('script');s.src='lib/peerjs.min.js';s.onload=()=>ok(window.Peer);s.onerror=()=>{peerLib=null;no(new Error('lib'))};document.head.append(s)});
const tx=(c,m)=>{if(c?.open)try{c.send(m)}catch{}},all=(m,but)=>{for(const g of net.cs.values())if(g.p!==but)tx(g.c,m)},say=m=>net.host?all(m):tx(net.up,m);
/* ekran */
function netOpen(code){$('oda').hidden=false;$('o1').hidden=false;$('o2').hidden=true;$('on').value=myName;$('ok').value=code||'';oSay(inClaude?'Çevrimiçi yarış oyunun kendi linkinde çalışır, bu önizlemede kapalı.':'');for(const b of['oh','oj'])$(b).disabled=inClaude}
const shareUrl=()=>location.origin+location.pathname+'?oda='+net.code;
function netUI(){if(!net.on||state!=='menu')return;$('oda').hidden=false;$('o1').hidden=true;$('o2').hidden=false;$('oc').textContent=net.code;
 $('ol').innerHTML=net.list.map(p=>`<li class="${p.p===net.me?'me':''}"><b>${p.p?'':'★'}</b><span>${esc(p.n)}</span><span>${CARS[p.c].n}</span></li>`).join('')+(net.list.length<NMAX?`<li class="bot"><b></b><span>${NMAX-net.list.length} bilgisayar arabası</span><span></span></li>`:'');
 $('oa').textContent=CARS[sel].n;$('op').textContent=TRACKS[net.host?trackId:net.track||0].ad;for(const i of['ot1','ot2'])$(i).style.visibility=net.host?'':'hidden';
 $('od').textContent='Bot: '+['Kolay','Normal','Zor'][net.host?level:net.level||0];$('od').disabled=!net.host;
 const g=$('og');g.disabled=!net.host||net.list.length<2;g.textContent=net.host?(net.list.length<2?'Arkadaş bekleniyor':'Yarışı başlat'):net.busy?'Yarış sürüyor…':'Kurucu başlatacak'}
function roomPush(){if(!net.host)return;all({t:'room',l:net.list,k:trackId,v:level,b:net.busy});netUI()}
/* kur, katıl, ayrıl */
function netLeave(msg){if(!net.on&&!net.peer)return;const p=net.peer;clearTimeout(net.tm);clearInterval(net.iv);Object.assign(net,{on:false,host:false,peer:null,up:null,busy:false,grid:null,ready:null,t0:0,list:[],code:''});net.cs.clear();try{p?.destroy()}catch{}
 if(state==='menu'){$('o1').hidden=false;$('o2').hidden=true;oSay(msg||'')}}
function peerUp(p){net.iv=setInterval(beat,1000);p.on('disconnected',()=>{if(net.peer===p&&!p.destroyed)setTimeout(()=>{if(net.peer===p&&!p.destroyed&&p.disconnected)try{p.reconnect()}catch{}},1500)})}
async function netHost(){if(net.peer)return;oSay('Oda kuruluyor…');let P;try{P=await loadPeer()}catch{return oSay('Bağlantı dosyası yüklenemedi, sayfayı yenile.')}
 const code=Array.from({length:4},()=>ABC[Math.random()*ABC.length|0]).join(''),p=net.peer=new P('turbino-'+code,window.__peerOpt);let up=false;
 p.on('open',()=>{if(up||net.peer!==p)return;up=true;Object.assign(net,{on:true,host:true,me:0,nid:1,code,list:[{p:0,n:nameOf(myName),c:sel}]});oSay();netUI()});
 p.on('error',e=>{if(net.peer!==p||up)return;netLeave();if(e.type==='unavailable-id')netHost();else oSay('Bağlantı sunucusuna ulaşılamadı. İnterneti kontrol edip tekrar dene.')});
 p.on('connection',c=>c.on('open',()=>{if(net.peer!==p)return;const g={c,p:0,at:performance.now(),q:-1};c.on('data',m=>{if(net.peer===p)hostGot(g,m)});const bye=()=>{if(net.peer===p)gone(g)};c.on('close',bye);c.on('error',bye)}));peerUp(p)}
async function netJoin(code){code=String(code).toLocaleUpperCase('tr').replace(/İ/g,'I').replace(/[^A-Z]/g,'');if(code.length!==4)return oSay('Kod 4 harf olmalı.');if(net.peer)return;oSay('Oda aranıyor…');let P;try{P=await loadPeer()}catch{return oSay('Bağlantı dosyası yüklenemedi, sayfayı yenile.')}
 const p=net.peer=new P(undefined,window.__peerOpt);let n=0,lost=false;const fail=t=>{if(net.peer===p)netLeave(t)};net.tm=setTimeout(()=>fail('Bağlantı kurulamadı. İkiniz de aynı Wi-Fi ağındayken deneyin.'),25000);
 const go=()=>{if(net.peer!==p||net.on)return;const c=p.connect('turbino-'+code,{reliable:false,serialization:'json'});c.on('open',()=>{if(net.peer!==p||net.on||(net.up&&net.up!==c&&net.up.open))return c.close();net.up=c;net.at=performance.now();net.hq=-1;tx(c,{t:'hi',n:nameOf(myName),c:sel})});
  c.on('data',m=>{if(net.up===c)guestGot(m,code)});const bye=()=>{if(net.up===c&&!lost){lost=true;hostGone()}};c.on('close',bye);c.on('error',bye)};
 p.on('open',()=>{if(!net.on)go()});p.on('error',e=>{if(net.peer!==p||net.on)return;if(e.type==='peer-unavailable'&&n++<1)setTimeout(go,2000);else fail(e.type==='peer-unavailable'?`${code} kodlu oda bulunamadı.`:'Bağlantı sunucusuna ulaşılamadı. İnterneti kontrol edip tekrar dene.')});peerUp(p)}
/* kurucu ayrılınca yarış yarıda kalmaz: kalan arabaları bu telefon sürer */
function hostGone(){const racing=state!=='menu';for(const c of cars)c.rem=false;if(racing&&!net.t0){netLeave();menu();netOpen();oSay('Odayı kuran ayrıldı.');return}netLeave('Odayı kuran ayrıldı.');if(racing){note('Odayı kuran ayrıldı');endN=-1;endBtn()}}
function gone(g){if(!net.cs.delete(g.p))return;const w=net.list.find(p=>p.p===g.p);net.list=net.list.filter(p=>p.p!==g.p);for(const c of cars)if(c.pid===g.p){c.pid=0;c.rem=false;c.lim=1;if(c.tag)c.tag.visible=false;c.name='';note(nameOf(w?.n)+' ayrıldı')}if(net.ready){net.ready.delete(g.p);tryGo()}all({t:'left',p:g.p});roomPush();endN=-1;try{g.c.close()}catch{}}
function beat(){const n=performance.now();if(net.host){for(const g of[...net.cs.values()])if(n-g.at>(net.busy&&net.t0?6500:45000))gone(g)}else if(net.up){tx(net.up,{t:'pi',a:n});if(net.on&&n-net.at>(net.busy&&net.t0?6500:45000)){const u=net.up;hostGone();try{u.close()}catch{}}}if(state==='end'&&net.on)endBtn()}
/* mesajlar: karşıdan gelen her şey denetlenir */
const okCar=c=>Number.isInteger(c)&&c>=0&&c<CARS.length?c:0,okI=(i,n)=>Number.isInteger(i)&&i>=0&&i<n;
function hostGot(g,m){if(!m||typeof m!=='object')return;g.at=performance.now();
 if(m.t==='hi'&&!g.p){/* aynı telefon ikinci kez bağlanırsa eskisini bırak */for(const o of[...net.cs.values()])if(o.c.peer===g.c.peer)gone(o);if(net.list.length>=NMAX){tx(g.c,{t:'full'});setTimeout(()=>g.c.close(),500);return}g.p=net.nid++;net.cs.set(g.p,g);net.list.push({p:g.p,n:nameOf(m.n),c:okCar(m.c)});tx(g.c,{t:'you',p:g.p});sfx.pick();roomPush();return}
 if(!g.p)return;
 if(m.t==='pi')tx(g.c,{t:'po',a:m.a});
 else if(m.t==='car'){const p=net.list.find(p=>p.p===g.p);if(p)p.c=okCar(m.c);roomPush()}
 else if(m.t==='rdy'&&net.ready){net.ready.delete(g.p);tryGo()}
 else if(m.t==='s'&&net.busy){if(!(m.q>g.q))return;g.q=m.q;if(!Array.isArray(m.a))return;const a=m.a.filter(v=>Array.isArray(v)&&okI(v[0],cars.length)&&cars[v[0]].pid===g.p);for(const v of a)netState(v,m.m);all({t:'s',o:g.p,q:m.q,m:m.m,a},g.p)}
 else if(m.t==='u'&&net.busy&&okI(m.c,cars.length)&&cars[m.c].pid===g.p){netFire(m);all(m,g.p)}}
function guestGot(m,code){if(!m||typeof m!=='object')return;const n=performance.now();net.at=n;
 if(m.t==='full')netLeave('Oda dolu.');
 else if(m.t==='you'){clearTimeout(net.tm);Object.assign(net,{on:true,host:false,me:m.p,code});oSay();if(net.list.length)netUI()/* 'room' mesajı bundan önce gelmiş olabilir */}
 else if(m.t==='po'){const r=clamp((n-m.a)/1000,0,1);net.rtt=lerp(net.rtt,r,r<net.rtt?.5:.15)}
 else if(m.t==='room'&&Array.isArray(m.l)){net.list=m.l.slice(0,NMAX).map(p=>({p:+p.p||0,n:nameOf(p.n),c:okCar(p.c)}));net.track=okI(m.k,TRACKS.length)?m.k:0;net.level=okI(m.v,3)?m.v:1;net.busy=!!m.b;netUI()}
 else if(m.t==='load'&&Array.isArray(m.g)&&okI(m.k,TRACKS.length)&&m.g.some(v=>v.p===net.me)){net.grid=m.g.slice(0,NMAX).map(v=>({c:okCar(v.c),p:Number.isInteger(v.p)?v.p:-1,n:v.n?nameOf(v.n):''}));net.busy=true;net.t0=0;net.hq={};$('oda').hidden=true;withTrack(m.k,()=>{if(!net.on)return;start();tx(net.up,{t:'rdy'})})}
 else if(m.t==='go'&&cars.length&&isFinite(m.t0)&&isFinite(m.m)){time=m.m+net.rtt/2;net.t0=m.t0}
 else if(m.t==='s'&&net.busy&&cars.length&&net.t0&&Array.isArray(m.a)){const o=m.o||0;if(m.q<=(net.hq[o]??-1))return;net.hq[o]=m.q;if(!o&&isFinite(m.m)){const e=m.m+net.rtt/2-time;time+=Math.abs(e)>.35?e:clamp(e,-.03,.03)*.2}for(const v of m.a)if(Array.isArray(v)&&okI(v[0],cars.length))netState(v,m.m)}
 else if(m.t==='u'&&net.busy&&okI(m.c,cars.length))netFire(m)
 else if(m.t==='left'){const c=cars.find(c=>c.pid===m.p);if(c){c.pid=0;if(c.tag)c.tag.visible=false;note(nameOf(c.name)+' ayrıldı');c.name='';endN=-1}}
 else if(m.t==='lob'){net.busy=false;toLobby()}}
/* yarış akışı: herkes pisti yükler, hepsi hazır olunca aynı anda geri sayım */
function netStart(){if(!net.host||net.busy||net.list.length<2)return;const hum=[...net.list].sort(()=>Math.random()-.5).map(p=>({c:p.c,p:p.p,n:p.n})),used=new Set(hum.map(h=>h.c)),g=CARS.map((_,i)=>i).filter(i=>!used.has(i)).sort(()=>Math.random()-.5).slice(0,NMAX-hum.length).map(c=>({c,p:-1,n:''}));g.splice(Math.min(3,NMAX-hum.length),0,...hum);
 net.grid=g;net.busy=true;net.t0=0;net.ready=new Set(net.cs.keys());for(const v of net.cs.values())v.q=-1;roomPush();all({t:'load',k:trackId,g});$('oda').hidden=true;start();net.tm=setTimeout(()=>{net.ready?.clear();tryGo()},20000)}
function tryGo(){if(!net.ready||net.ready.size)return;clearTimeout(net.tm);net.ready=null;net.t0=time+3.8;all({t:'go',t0:net.t0,m:time})}
function toLobby(){clearRace();$('hud').hidden=$('end').hidden=true;$('menu').hidden=false;state='menu';choose(sel);netUI()}
function netBack(){if(!net.host)return;net.busy=false;net.t0=0;all({t:'lob'});toLobby();roomPush()}
/* sonuç ekranı düğmesi: kurucu herkesi odaya geri götürür */
function endBtn(){const b=$('again');if(!net.on){b.disabled=false;if(b.dataset.n){b.textContent='Tekrar yarış';b.dataset.n=''}return}b.dataset.n='1';$('back').textContent='Odadan çık';const w=cars.filter(c=>c.pid>0&&!c.fin).length;b.disabled=!net.host||(w>0&&raceT-player.fin<40);b.textContent=net.host?(b.disabled?'Yoldakiler bekleniyor':'Odaya dön'):'Kurucu bekleniyor'}
/* araba durumu */
const r2=v=>Math.round(v*100)/100,packCar=(c,i)=>[i,r2(c.x),r2(c.z),r2(c.y),Math.round(wrapA(c.h)*1000)/1000,r2(c.vx),r2(c.vz),r2(c.vy),r2(c.st),r2(c.drift),r2(c.boost),r2(c.spin),r2(c.flip),r2(c.ft),c.sd,r2(c.inv),c.air?1:0,r2(c.prog),c.lap,r2(c.fin)];
function netTick(dt){if(!net.t0||(net.sa+=dt)<HZ)return;net.sa%=HZ;const a=[];cars.forEach((c,i)=>{if(!c.rem)a.push(packCar(c,i))});const m={t:'s',q:++net.q,m:Math.round(time*1000)/1000,a};if(net.host){for(const g of net.cs.values())if(!(g.c.dataChannel?.bufferedAmount>3e4))tx(g.c,m)}else if(!(net.up?.dataChannel?.bufferedAmount>3e4))tx(net.up,m)}
function netState(v,m){const c=cars[v[0]];if(!c.rem||v.length<20||!v.every(Number.isFinite))return;const age=clamp(time-m||0,0,.3),T=c.T,h=v[4],o={x:v[1]+v[5]*age,z:v[2]+v[6]*age,y:v[3],h,vx:v[5],vz:v[6],vy:v[7],pr:v[17]+Math.hypot(v[5],v[6])*age,m,w:0,a:0};
 if(T&&m>T.m){o.w=clamp(wrapA(h-T.h0)/Math.max(.02,m-T.m),-4,4)}o.h0=h;o.h=h+o.w*age;c.T=o;c.st=clamp(v[8],-1,1);c.drift=v[9];c.boost=clamp(v[10],0,4);c.sd=v[14]<0?-1:1;c.inv=Math.max(c.inv,clamp(v[15],0,5));
 if(v[11]>0||c.spin>0)c.spin=clamp(v[11]-age,0,4);if(v[12]>0||c.flip>0){c.flip=clamp(v[12]-age,0,4);c.ft=clamp(v[13],.2,4)}c.air=!!v[16];c.lap=v[18];if(v[19]>0&&!c.fin)c.fin=v[19]}
/* uzaktaki araba: son bilinen hızla ilerlet, gerçek yerine yumuşakça çek */
function remStep(c,dt){c.inv=Math.max(0,c.inv-dt);c.boost=Math.max(0,c.boost-dt);c.spin=Math.max(0,c.spin-dt);c.flip=Math.max(0,c.flip-dt);const T=c.T;if(!T)return;T.a+=dt;const live=T.a<.45,k=1-Math.exp(-dt*9);if(live){T.x+=T.vx*dt;T.z+=T.vz*dt;T.h+=T.w*dt;T.pr+=Math.hypot(T.vx,T.vz)*dt;c.x+=T.vx*dt;c.z+=T.vz*dt;c.h+=T.w*dt;c.vx=T.vx;c.vz=T.vz}else{c.vx*=.95;c.vz*=.95}
 const ex=T.x-c.x,ez=T.z-c.z,j=ex*ex+ez*ez>150?1:k;c.x+=ex*j;c.z+=ez*j;c.h+=wrapA(T.h-c.h)*(j===1?1:1-Math.exp(-dt*12));let L=locate(c.x,c.z,j===1?-1:c.i);const w=L.q.hw-.62,o=Math.abs(L.lat)-w;if(o>0){const s=Math.sign(L.lat);c.x+=L.q.tz*s*o;c.z-=L.q.tx*s*o;L=locate(c.x,c.z,L.i)}
 c.s=L.s;c.i=L.i;c.lat=L.lat;c.prog=lerp(c.prog,T.pr,j===1?1:k);const g=groundY(c.x,c.z,L.s,L.lat);if(c.air){T.vy-=27*dt;T.y+=T.vy*dt;c.y=Math.max(g,lerp(c.y+T.vy*dt,T.y,k));c.vy=T.vy}else{c.y=Math.abs(g-c.y)>2?g:lerp(c.y,g,1-Math.exp(-dt*30));c.vy=0}
 const fx=Math.cos(c.h),fz=Math.sin(c.h);c.spd=c.vx*fx+c.vz*fz;if(!c.air&&Math.abs(c.spd)>6&&(c.drift>.45||c.spin>0)&&Math.random()<dt*46)dust(c,.8);if(c.boost>0&&Math.random()<dt*80)puff(c.x-fx*1.1,c.y+.35,c.z-fz*1.1,-fx*6+R(1),R(.6),-fz*6+R(1),.16,.42,.08,1,.45+Math.random()*.3,.12,.8)}
/* jokerler */
function netUse(c,k,a){if(net.on)say({t:'u',c:cars.indexOf(c),k,g:a.tg?cars.indexOf(a.tg):-1,d:a.d||1,r:r2(a.r||0)})}
function netFire(m){const c=cars[m.c];if(!c.rem||!Object.hasOwn(ITEMS,m.k))return;fire(c,m.k,{tg:okI(m.g,cars.length)?cars[m.g]:null,d:m.d<0?-1:1,r:+m.r||0})}
/* botların yakınlık ayarı tek kişiye değil, insan oyuncuların ortalamasına göre */
const refProg=()=>{if(!net.on)return player.prog;let s=0,n=0;for(const c of cars)if(c.pid>=0&&c.name){s+=c.prog;n++}return n?s/n:player.prog};
function nameTag(c){const t=tex2(256,64,g=>{g.font='800 40px "Saira Condensed",sans-serif';const w=Math.min(250,g.measureText(c.name).width+36);g.fillStyle='#0c0f13c8';g.beginPath();g.roundRect(128-w/2,6,w,52,16);g.fill();g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(c.name,128,34,220)}),s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,fog:false,color:0xdddddd}));s.scale.set(3.2,.8,1);s.position.y=2.3;c.g.root.add(s);c.tag=s}
function netGrid(){net.sa=0;net.grid.forEach((g,i)=>{const c=cars[i];c.pid=g.p;c.name=g.n;c.rem=net.host?g.p>0:g.p!==net.me;if(g.p>=0&&g.p!==net.me)nameTag(c)});return cars[net.grid.findIndex(g=>g.p===net.me)]}
/* düğmeler */
$('net').onclick=()=>{audioInit();netOpen()};$('ob').onclick=()=>{netLeave();$('oda').hidden=true};$('oq').onclick=()=>{netLeave();netOpen()};
const keepName=()=>{myName=$('on').value.trim().slice(0,12);save('turbinoAd',myName)};$('oh').onclick=()=>{keepName();netHost()};$('oj').onclick=()=>{keepName();netJoin($('ok').value)};$('ok').addEventListener('keydown',e=>{if(e.key==='Enter')$('oj').click()});
const oCar=d=>{choose(sel+d);if(net.host){net.list[0].c=sel;roomPush()}else tx(net.up,{t:'car',c:sel});netUI()};$('oc1').onclick=()=>oCar(-1);$('oc2').onclick=()=>oCar(1);
$('ot1').onclick=()=>goTrack(-1);$('ot2').onclick=()=>goTrack(1);$('od').onclick=()=>{if(!net.host)return;level=(level+1)%3;save('kgpLvl',level);levelUI();roomPush()};$('og').onclick=()=>{audioInit();netStart()};
$('oy').onclick=async()=>{const u=shareUrl(),t='Turbino yarışına gel! Oda kodu: '+net.code;try{if(navigator.share)await navigator.share({title:'Turbino',text:t,url:u});else{await navigator.clipboard.writeText(t+' '+u);$('oy').textContent='Kopyalandı';setTimeout(()=>$('oy').textContent='Davet et',1500)}}catch{}};
document.addEventListener('visibilitychange',()=>{const p=net.peer;if(!document.hidden&&p&&p.disconnected&&!p.destroyed)try{p.reconnect()}catch{}});
addEventListener('pagehide',()=>{try{net.peer?.destroy()}catch{}});
const netInvite=()=>{const c=new URLSearchParams(location.search).get('oda');if(c&&/^[a-z]{4}$/i.test(c)){netOpen(c.toUpperCase());if(!inClaude)oSay('Adını yaz ve Katıl düğmesine bas.')}};
