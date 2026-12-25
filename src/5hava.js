/* ---------- GÜN SAATİ, HAVA, LASTİK İZİ, ARABA KİRİ, TEKRAR ----------
   scn.saat: 0 sabah 1 öğle 2 akşam 3 gece 4 değişken · scn.hava: 0 açık 1 yağmur 2 fırtına 3 kar 4 rüzgar 5 değişken. Hepsi yalnız görüntüdür. */
const SAAT=[{n:'Sabah',d:[.72,.36,.5],h:[.94,.80,.67],z:[.28,.48,.76],b:[1,.93,.86],s:.8,c:0xffcd98,he:.8,ei:.85,ok:[1.05,1.05,1.08],dk:0,ex:1.02},
 {n:'Öğle',d:[-.62,.5,.42],h:[.80,.89,.92],z:[.20,.49,.80],b:[1,1,1],s:1,c:0,he:1,ei:1,ok:[1.3,1.3,1.3],dk:0,ex:1},
 {n:'Akşam',d:[-.86,.27,.3],h:[1,.56,.30],z:[.13,.18,.40],b:[1,.62,.45],s:.9,c:0xffb27a,he:.7,ei:.62,ok:[.9,.76,.72],dk:.45,ex:1.08},
 {n:'Gece',d:[-.45,.62,.5],h:[.034,.050,.090],z:[.007,.012,.032],b:[.06,.075,.11],s:.13,c:0x9db6ff,he:.17,ei:2.6,ok:[.2,.22,.27],dk:1,ex:1.35}];
const HAVA=['Açık','Yağmur','Fırtına','Kar','Rüzgar'],scn={saat:4,hava:5,tek:1,dir:1};
try{const o=JSON.parse(localStorage.turbinoSahne||'null');if(o)for(const[k,n]of[['saat',5],['hava',6],['tek',2],['dir',3]])if(Number.isInteger(o[k])&&o[k]>=0&&o[k]<n)scn[k]=o[k];if(!o&&gfx.rain===0){scn.hava=0;gfx.rain=1}}catch{}
let sT=1,sW=1,raced=false;const bag=(l)=>{let b=[];return()=>{if(!b.length)b=[...l].sort(()=>Math.random()-.5);return b.pop()}},nextT=bag([0,1,2,3]),nextW=bag([0,0,1,2,3,4]);
/* değişkende her yarışta yeni saat ve hava gelir, hepsi sırayla görülür */
function roll(){sT=scn.saat<4?scn.saat:nextT();sW=scn.hava<5?scn.hava:nextW()}
const sky3=sky.material.uniforms,envC=new Map();
const sceneNow=()=>{const out=TRACK.env==='dis',w=out&&gfx.rain?sW:0;return{out,w,wet:w===1||w===2,ov:w>0&&w<4,snow:w===3,t:SAAT[sT],dark:Math.max(SAAT[sT].dk,out&&(w===1||w===2)&&sT!==1?.75:w===1||w===2?.55:0)}};
function light(){const N=sceneNow(),{out,t,ov,snow,w}=N,T=TRACK,L=(u,a)=>u.value.setRGB(...a);sunDir.set(...t.d).normalize();L(sky3.hz,t.h);L(sky3.zn,t.z);L(sky3.cb,t.b);const k=snow?2.3:w===2?.8:1;L(sky3.ok,t.ok.map(v=>v*k));sky3.w.value=ov?1:0;sky3.st.value=sT===3&&!ov?1:0;sky3.fl.value=0;sky3.sg.value.setRGB(...(sT===3?[.10,.13,.2]:sT===2?[1,.45,.15]:[1,.75,.4]));
 const key=sT+'|'+(ov?w:0);if(out){if(!envC.has(key)){if(envC.size>3){const[a,b]=envC.entries().next().value;b.dispose();envC.delete(a)}envC.set(key,envSky(snow?0xb9c2cc:sT===3?0x14181c:ov?0x23282b:0x6d7358))}scene.environment=envC.get(key)}else scene.environment=ENV.ic;
 const nt=sT===3;scene.environmentIntensity=T.ei*(out?ov?(snow?1.15:3):t.ei:[.9,1,.75,.3][sT]);sun.intensity=T.sun*(out?t.s*(ov?(snow?.4:.3):1):nt?.07:t.s);sun.color.set(ov?0xb9cbe6:t.c||T.sunC);
 hemi.intensity=T.hemi*(out?ov?(snow?1.1:.75)*(nt?.3:sT===2?.8:1):t.he:nt?.5:[.95,1,.75][sT]);hemi.color.set(out?ov?0xb4c6dc:nt?0x8fa6d8:sT===2?0xf0c0a8:0xe8e6e0:nt?0xffd2a0:0xe8e6e0);
 const f=ov?[.115,.145,.18].map((v,i)=>v*t.ok[i]*k):t.h.map((v,i)=>v*[.72,.78,.8][i]);scene.fog.color.setRGB(...f);scene.fog.near=ov?40:sT===0?60:T.fog[0];scene.fog.far=ov?360:sT===0?T.fog[1]*.75:T.fog[1];renderer.toneMappingExposure=T.exp*(out?ov?(snow?1:nt?1.6:1.35):t.ex:nt?1.15:1);
 U.uS.value=snow?1:0;U.uD.value=N.wet?1:0;U.uW.value=!out||snow?0:N.wet?1:.45;return N}

/* yıldırım: gökyüzü kısa süre aydınlanır, gök gürültüsü arkadan gelir */
let bolt=5,flash=0,hemi0=0;const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function havaTick(dt){if(NOW.w!==2){if(flash>0){flash=0;hemi.intensity=hemi0;sky3.fl.value=0}return}if(flash<=0&&(bolt-=dt)<=0){bolt=7+Math.random()*9;flash=.55;hemi0=hemi.intensity;const d=.4+Math.random()*1.6;setTimeout(()=>{if(state!=='menu'){noise(2.6,420,.5);tone(58,28,2.2,'sine',.45)}},d*1000)}
 if(flash>0){flash-=dt;const k=calm?.25*smooth(0,.55,flash):smooth(0,.4,flash)*(.75+.25*Math.sin(flash*24));hemi.intensity=hemi0*(1+k*2.6);sky3.fl.value=k*.32;if(flash<=0){hemi.intensity=hemi0;sky3.fl.value=0}}}

/* kar taneleri ve uçuşan yapraklar: yağmurla aynı yöntem, hepsi ekran kartında */
const fallM=(kind)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{...rainU,li:{value:new THREE.Color()}},vertexShader:`attribute vec4 s;uniform float uT,px;uniform vec3 c;varying float a;varying vec2 q;varying vec3 k;
 void main(){vec3 B=vec3(46.,24.,46.),V=${kind?'vec3(9.+s.w*6.,-(1.6+s.w*1.6),4.)':'vec3(1.6,-(3.2+s.w*2.6),.8)'};vec3 p=s.xyz*B+V*uT;p.x+=sin(uT*(.8+s.w)+s.y*40.)*${kind?'1.8':'.9'};p.z+=cos(uT*(.6+s.z)+s.x*40.)*${kind?'1.4':'.8'};${kind?'p.y+=sin(uT*(1.6+s.x)+s.z*30.)*1.1;':''}
 p=mod(p-c,B)-B*.5+c+vec3(0.,5.,0.);q=vec2(position.x,position.y*2.-1.);vec4 m;${kind?`float r=uT*(2.+s.w*4.)+s.x*50.,e=uT*(1.5+s.z*3.);vec3 X=vec3(cos(r),sin(e)*.5,sin(r)),Y=normalize(cross(X,vec3(sin(e),.3,cos(e))));m=viewMatrix*vec4(p+(X*q.x*.34+Y*q.y*.2),1.);k=mix(vec3(.62,.20,.04),vec3(.72,.44,.07),s.y);if(s.z>.8)k=vec3(.26,.32,.07);`:'m=viewMatrix*vec4(p,1.);float w=max(.035+s.w*.045,-m.z*px*1.6);m.xy+=q*w;k=vec3(.92,.95,1.);'}
 a=smoothstep(.7,2.2,-m.z)*smoothstep(23.,14.,length(p-c));gl_Position=projectionMatrix*m;}`,
 fragmentShader:`varying float a;varying vec2 q;varying vec3 k;uniform vec3 li;void main(){float l=${kind?'1.-smoothstep(.75,.95,length(vec2(q.x,q.y*(1.+abs(q.x)))))':'smoothstep(1.,.35,length(q))*.9'};if(l*a<.02)discard;gl_FragColor=vec4(k*li*${kind?'(.75+.25*step(.08,abs(q.y)))':'1.'},l*a);}`});
const snowP=new THREE.Mesh(rainG,fallM(0)),leafG=new THREE.InstancedBufferGeometry();leafG.index=rainG.index;leafG.setAttribute('position',rainG.attributes.position);leafG.setAttribute('s',rainG.attributes.s);const leafP=new THREE.Mesh(leafG,fallM(1));for(const m of[snowP,leafP]){m.frustumCulled=false;m.visible=false;m.renderOrder=5;scene.add(m)}

/* sokak lambaları: gece en yakın üçü gerçekten aydınlatır, hepsinde hale görünür */
const LAMPS=[],LP=[0,1,2].map(()=>{const l=new THREE.PointLight(0xffc27a,0,52,1.25);l.visible=false;scene.add(l);return l});let halo=null;
const haloT=tex2(64,64,g=>{const r=g.createRadialGradient(32,32,1,32,32,31);r.addColorStop(0,'rgba(255,236,200,1)');r.addColorStop(.18,'rgba(255,205,130,.5)');r.addColorStop(1,'rgba(255,170,80,0)');g.fillStyle=r;g.fillRect(0,0,64,64)});
const haloM=new THREE.PointsMaterial({map:haloT,size:9,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});haloM.color.setScalar(1.6);
function lampSet(){if(halo){halo.geometry.dispose();WORLD.remove(halo);halo=null}const on=NOW.out&&NOW.dark>.4&&LAMPS.length>0;if(on){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(LAMPS.flatMap(l=>[l.x,l.y,l.z]),3));halo=new THREE.Points(g,haloM);WORLD.add(halo)}for(const l of LP)l.visible=on&&sT===3}
function lampTick(){if(!LP[0].visible)return;const x=player&&state!=='menu'?player.x+Math.cos(player.h)*12:-8,z=player&&state!=='menu'?player.z+Math.sin(player.h)*12:1,n=LAMPS.map(l=>[(l.x-x)**2+(l.z-z)**2,l]).sort((a,b)=>a[0]-b[0]);LP.forEach((p,i)=>{const q=n[i];if(!q){p.intensity=0;return}p.position.set(q[1].x,q[1].y-1.2,q[1].z);p.intensity=430*smooth(105,60,105+60-Math.sqrt(q[0]))})}

/* lastik izi: halka tampon, sert zeminde yalnız kayınca, yumuşak zeminde sürekli */
const KN=2600,kPos=new Float32Array(KN*12),kCol=new Float32Array(KN*16),kT=new Float32Array(KN*4).fill(-999),kG=new THREE.BufferGeometry();let kI=0;{const ix=new Uint16Array(KN*6);for(let i=0;i<KN;i++)ix.set([i*4,i*4+2,i*4+1,i*4+1,i*4+2,i*4+3],i*6);kG.setIndex(new THREE.BufferAttribute(ix,1));for(const[n,a,s]of[['position',kPos,3],['c',kCol,4],['b',kT,1]]){const q=new THREE.BufferAttribute(a,s);q.setUsage(THREE.DynamicDrawUsage);kG.setAttribute(n,q)}}
const kM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-4,uniforms:{uT:windU,life:{value:18}},vertexShader:'attribute vec4 c;attribute float b;uniform float uT,life;varying vec4 k;void main(){k=c;vec4 m=modelViewMatrix*vec4(position,1.);k.a*=smoothstep(life,life*.45,uT-b)*smoothstep(110.,60.,-m.z);gl_Position=projectionMatrix*m;}',fragmentShader:'varying vec4 k;void main(){if(k.a<.01)discard;gl_FragColor=k;}'}),kMesh=new THREE.Mesh(kG,kM);kMesh.frustumCulled=false;kMesh.renderOrder=1;scene.add(kMesh);
const skReset=()=>{kT.fill(-999);kG.attributes.b.needsUpdate=true};
const SOFT={kum:[.045,.028,.012,.4],derin:[.045,.028,.012,.4],islak:[.03,.02,.012,.42],path:[.02,.012,.006,.42]};
function skid(c,v){if(!gfx.skid)return;const snow=U.uS.value>0,hd=!SOFT[c.sf]&&!snow,go=!c.air&&!c.flip&&v>3.5&&(!hd||(c.drift>.5&&v>9)||c.spin>0||(c.thr<0&&v>14)||(c===player&&inp.brake&&v>12));if(!go||Math.hypot(c.x-camera.position.x,c.z-camera.position.z)>100){c.kl=null;return}
 const h=-c.g.root.rotation.y,fx=Math.cos(h),fz=Math.sin(h),k=snow?[.02,.026,.034,.46]:SOFT[c.sf]||[.012,.012,.014,U.uD.value?.3:.5],w=c.g.ww*.5,pts=[-1,1].map(e=>{const x=c.x-fx*.6-fz*.45*e,z=c.z-fz*.6+fx*.45*e;return[x,groundY(x,z,c.s,c.lat+.45*e)+.045,z]});
 if(c.kl){const dx=pts[0][0]-c.kl[0][0],dz=pts[0][2]-c.kl[0][2],d=Math.hypot(dx,dz);if(d<.42)return;if(d<4)for(let e=0;e<2;e++){const a=c.kl[e],b=pts[e],vx=b[0]-a[0],vz=b[2]-a[2],l=Math.hypot(vx,vz)||1,nx=-vz/l*w,nz=vx/l*w,i=kI;kI=(kI+1)%KN;const p=c.kn?.[e]||[nx,nz];
   kPos.set([a[0]-p[0],a[1],a[2]-p[1],a[0]+p[0],a[1],a[2]+p[1],b[0]-nx,b[1],b[2]-nz,b[0]+nx,b[1],b[2]+nz],i*12);const a0=c.ka||0,a1=k[3];for(let j=0;j<4;j++)kCol.set([k[0],k[1],k[2],j<2?a0:a1],i*16+j*4);kT.fill(time,i*4,i*4+4);(c.kn??=[])[e]=[nx,nz];
   for(const[n,s]of[['position',12],['c',16],['b',4]]){const q=kG.attributes[n];q.addUpdateRange(i*s,s);q.needsUpdate=true}}c.ka=k[3]}else{c.ka=0;c.kn=null}c.kl=pts}

/* araba kiri: toprakta çamur, kumda kum birikir, yağmur ve su yıkar; çarpınca boya çizilir */
const DIRT={path:[.10,.062,.034,.075],derin:[.42,.32,.19,.055],kum:[.42,.32,.19,.055],islak:[.24,.18,.11,.05]};
function grime(c,v,dt){const u=c.g.u;if(!u)return;if(!c.air&&v>5){const k=DIRT[c.sf];if(k){c.mud=Math.min(1,(c.mud||0)+k[3]*dt*(NOW.wet?1.5:1));_c.setRGB(k[0],k[1],k[2]);u.mc.value.lerp(_c,dt*.6)}else if(NOW.wet)c.mud=Math.max(0,(c.mud||0)-dt*.012);else if((c.mud||0)<.22)c.mud=(c.mud||0)+dt*.0022}
 u.mud.value=gfx.car?c.mud||0:0;u.dmg.value=gfx.car>1?c.dmg||0:0;
 /* ıslak ve karlı yolda tekerin arkasından sıçrayan su */
 if((NOW.wet||NOW.snow)&&!c.air&&v>12&&(c===player||Math.hypot(c.x-camera.position.x,c.z-camera.position.z)<55)&&Math.random()<dt*[0,14,26,40][gfx.rain]){const e=Math.random()<.5?-1:1,fx=Math.cos(c.h),fz=Math.sin(c.h),s=NOW.snow;puff(c.x-fx*.8-fz*.45*e,c.y+.2,c.z-fz*.8+fx*.45*e,c.vx*.45-fz*e*1.6+R(1.2),2.2+Math.random()*2.6,c.vz*.45+fx*e*1.6+R(1.2),.42,.22,s?.75:1.05,...(s?[.9,.93,.98,.5]:[.66,.72,.78,.2]),9)}}
const dent=(c,v)=>{c.dmg=Math.min(1,(c.dmg||0)+v)};
/* boyanın üstündeki her şey tek gölgelendiricide: kapı çizgisi, çamur, çizik, su damlası */
function carMats(def,G){const[lv,no]=LIV[def.k],ar=G.arch||[9,9,0,0,9],u={ac:{value:new THREE.Color(def.a)},lv:{value:lv},no:{value:no},nm:{value:numTex(no)},ar:{value:new THREE.Vector4(...ar)},az:{value:ar[4]},mud:{value:0},dmg:{value:0},mc:{value:new THREE.Color(.16,.11,.07)},pn:{value:/hatch|sport|rally|coupe|van|monster/.test(def.k)?1:0}},o={u};
 for(const k of['paint','gloss','glass']){const m=CM[k].clone();m.onBeforeCompile=()=>{};patch(m,'araba'+k,()=>{const r=RIM(1);return{
  color_fragment:`${k==='paint'?`vec3 fn=normalize(cross(dFdx(vLP),dFdy(vLP)));if(abs(vLP.z)>az&&abs(fn.y)<.8&&(distance(vLP.xy,ar.xz)<ar.w||distance(vLP.xy,ar.yz)<ar.w))discard;
  float aw=fwidth(vW)*.75+1e-4,gl=smoothstep(-aw,aw,vW),tr=smoothstep(-.017-aw,-.017+aw,vW)*(1.-gl),be=0.;{float z=abs(vLP.z),e=fwidth(vLP.z)+.002,ey=fwidth(vLP.y)+.002;if(lv==1)be=smoothstep(.035-e,.035,z)*(1.-smoothstep(.115,.115+e,z));else if(lv==2){float q=vLP.y-.30-(vLP.x+.95)*.13;be=smoothstep(0.,ey,q)*(1.-smoothstep(.085,.085+ey,q))*step(.3,z);be=max(be,smoothstep(.105,.105+ey,q)*(1.-smoothstep(.125,.125+ey,q))*step(.3,z));be*=step(abs(fn.y),.75);}else if(lv==3)be=smoothstep(.70,.70+ey,vLP.y)*(1.-smoothstep(.755,.755+ey,vLP.y))*step(.3,z);else if(lv==4)be=(1.-smoothstep(.27,.27+ey,vLP.y+(vLP.x)*.05))*step(.3,z);}
  diffuseColor.rgb=mix(diffuseColor.rgb,ac,be);if(no>0&&abs(vLP.z)>.3){vec2 q=vec2(vLP.x-.02,vLP.y-(no==4?.44:.36))/.098;if(vLP.z<0.)q.x=-q.x;float d=length(q),e=fwidth(d);vec3 t=texture2D(nm,q*.5+.5).rgb;diffuseColor.rgb=mix(diffuseColor.rgb,t,1.-smoothstep(1.-e,1.,d));}
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.013,.015),tr);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.014,.019,.024),gl);`:''}float mn=texture2D(nT,vLP.xy*.33+vLP.z*.19).a*.55+texture2D(nT,vLP.zx*.7+vLP.y*.5).r*.45,md=mud<=0.?0.:smoothstep(1.02-mud*.98,1.2-mud*.8,mn*.78+(.8-vLP.y)*.5)*${k==='glass'?'.55':'.93'};
  float sc=dmg<=0.?0.:smoothstep(.76,.86,texture2D(nT,vec2(vLP.x*.22+vLP.y*.09,vLP.y*4.3+vLP.z*3.1)).a+dmg*.07-.04)*smoothstep(1.-dmg,1.25-dmg,texture2D(nT,vLP.xz*.4+.3).r+.25)*${k==='glass'?'.25':'.62'};
  ${k==='paint'?'if(pn>0.&&vW<-.004){float w=fwidth(vLP.x)*.8+.0035,l=9.;if(abs(vLP.z)>.3&&vLP.y>.2)l=min(abs(vLP.x-.3),abs(vLP.x+.26));diffuseColor.rgb*=1.-.75*smoothstep(w*1.6,w*.5,l);}':''}
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.42,.44),sc);diffuseColor.rgb=mix(diffuseColor.rgb,mc*(.7+mn*.6),md);`,
  roughnessmap_fragment:(k==='paint'?'roughnessFactor=mix(mix(roughnessFactor,.7,tr),.05,gl);':'')+'roughnessFactor=mix(mix(roughnessFactor,.5,sc),.97,md);',metalnessmap_fragment:(k==='paint'?'metalnessFactor=mix(metalnessFactor*(1.-tr),.35,gl);':'')+'metalnessFactor*=1.-md;',
  clearcoat_normal_fragment_maps:'#ifdef USE_CLEARCOAT\nif(uD>0.&&uCar>1.){float h=texture2D(nT,vLP.xz*1.15+vLP.y*.8).b;vec3 X=normalize(dFdx(vViewPosition)),Y=normalize(dFdy(vViewPosition));clearcoatNormal=normalize(clearcoatNormal+(X*dFdx(h)+Y*dFdy(h))*1.1);}\n#endif',
  lights_physical_fragment:'#ifdef USE_CLEARCOAT\nmaterial.clearcoat*=1.-max(md,sc*.8);\n#endif',...r}},u,'uniform float mud,dmg,pn,az;uniform vec3 mc,ac;uniform int lv,no;uniform sampler2D nm;uniform vec4 ar;varying float vW;\n',k==='paint'?'attribute float w;varying float vW;\n':'varying float vW;\n',k==='paint'?'vW=w;':'vW=-1.;');o[k]=m}
 return o}

/* yarış sonu ağır çekim: son saniyeler kaydedilir, pist kenarından yarı hızda oynatılır */
let rec=[],recA=0,rep=null;const qa=new THREE.Quaternion(),qb=new THREE.Quaternion();
function recTick(dt){if(!player||(state!=='race'&&state!=='end')||rep)return;recA+=dt;if(recA<1/30)return;recA%=1/30;rec.push({t:time,c:cars.map(c=>{const r=c.g.root,q=r.quaternion;return[r.position.x,r.position.y,r.position.z,q.x,q.y,q.z,q.w,c.g.body.rotation.x,c.g.body.rotation.z,c.st,c.wa]})});if(rec.length>150)rec.shift()}
function repStart(done){const n=rec.length;if(n<70)return done();const cl=rec.slice(-Math.min(n,100)),pi0=cars.indexOf(player),m=cl[cl.length*.62|0].c[pi0],e=cl[cl.length-1].c[pi0],a=locate(m[0],m[2]),b=locate(e[0],e[2]),cam=(l,ds,sd,h)=>{const s=l.s+ds,p=P(s,sd*(P(s).hw-1));return V(p.x,groundY(p.x,p.z,s,sd*(p.hw-1))+h,p.z)};
 rep={cl,t:cl[0].t,done,pi:pi0,cut:cl[0].t+(cl.at(-1).t-cl[0].t)*.55,c1:cam(a,-5,1,.75),c2:cam(b,7,-1,1.5),sh:0};$('hud').hidden=true;$('rep').hidden=false;pts.visible=false;pvOk=false}
function repEnd(run){if(!rep)return;const d=rep.done;rep=null;$('rep').hidden=true;pts.visible=true;pvOk=false;if(run)d()}
function repTick(dt){rep.t+=dt*.42;const l=rep.cl;let i=l.findIndex(f=>f.t>rep.t);if(i<0)return repEnd(true);i=Math.max(1,i);const A=l[i-1],B=l[i],k=clamp((rep.t-A.t)/Math.max(.001,B.t-A.t),0,1);cars.forEach((c,j)=>{const a=A.c[j],b=B.c[j];if(!a||!b)return;const r=c.g.root;r.visible=true;r.position.set(lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k));r.quaternion.slerpQuaternions(qa.set(a[3],a[4],a[5],a[6]),qb.set(b[3],b[4],b[5],b[6]),k);c.g.body.rotation.x=lerp(a[7],b[7],k);c.g.body.rotation.z=lerp(a[8],b[8],k);for(const w of c.g.wheels){if(w.f)w.p.rotation.y=-lerp(a[9],b[9],k)*.42;w.s.rotation.z=lerp(a[10],b[10],k)}});
 const p=cars[rep.pi].g.root.position,s=rep.t>rep.cut?1:0;if(s!==rep.sh){rep.sh=s;pvOk=false}const c=s?rep.c2:rep.c1;camera.position.copy(c);camera.lookAt(p.x,p.y+.5,p.z);const d=c.distanceTo(p);fov(clamp(2*Math.atan(2.3/Math.max(d,2.5))*57.3,9,58))}
$('rg').onclick=()=>repEnd(true);

/* ayar ekranı: her değişiklik arkadaki sahnede hemen görünür */
let gPause=false;const LV=['Kapalı','Düşük','Orta','Yüksek'];
const SR=[['saat','Gün saati',[...SAAT.map(s=>s.n),'Değişken']],['hava','Hava',[...HAVA,'Değişken']],['tek','Yarış sonu ağır çekim',['Kapalı','Açık']],['dir','Direksiyon',['Yumuşak','Normal','Hassas']]];
function gfxUI(){$('gs').innerHTML=SR.map(([k,n,l])=>`<div class="gr"><span>${n}</span><div class="seg" role="group" aria-label="${n}">${l.map((t,i)=>`<button data-s="${k}" data-v="${i}" aria-pressed="${scn[k]===i}">${t}</button>`).join('')}</div></div>`).join('');$('gp').innerHTML=GP.map(([n,v],i)=>`<button data-p="${i}" aria-pressed="${GFX.every(([k],j)=>gfx[k]===v[j])}">${n}</button>`).join('');$('gl').innerHTML=GFX.map(([k,n])=>`<div class="gr"><span>${n}</span><div class="seg" role="group" aria-label="${n}">${LV.map((l,i)=>`<button data-k="${k}" data-v="${i}" aria-pressed="${gfx[k]===i}">${l}</button>`).join('')}</div></div>`).join('')}
function gfxSet(o){Object.assign(gfx,o);save('turbinoGfx',JSON.stringify(gfx));dpr=Math.min(devicePixelRatio||1,2);renderer.setPixelRatio(dpr);acc=fr=0;gfxApply();$('gfx').querySelectorAll('[data-k]').forEach(b=>b.setAttribute('aria-pressed',gfx[b.dataset.k]===+b.dataset.v));$('gp').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',GFX.every(([k],j)=>gfx[k]===GP[i][1][j])));$('gh').hidden=TRACK.env==='dis'}
const gfxOpen=v=>{if(v){gfxUI();$('gh').hidden=TRACK.env==='dis'}$('gfx').hidden=!v;gPause=v&&!net.on;$('menu').classList.toggle('dim',v)};
$('gb').onclick=$('gb2').onclick=()=>gfxOpen(true);$('gx').onclick=()=>gfxOpen(false);
$('gfx').addEventListener('click',e=>{const b=e.target.closest('button');if(b?.dataset.s){scn[b.dataset.s]=+b.dataset.v;save('turbinoSahne',JSON.stringify(scn));if(b.dataset.s==='saat'||b.dataset.s==='hava'){if(b.dataset.s==='hava'&&scn.hava&&!gfx.rain)gfx.rain=1;roll();gfxApply()}gfxUI()}else if(b?.dataset.k)gfxSet({[b.dataset.k]:+b.dataset.v});else if(b?.dataset.p)gfxSet(Object.fromEntries(GFX.map(([k],i)=>[k,GP[b.dataset.p][1][i]])))});
