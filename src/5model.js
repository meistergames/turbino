/* ---------- GERÇEK EŞYA MODELLERİ: Poly Haven (CC0), mdl/*.glb. Yalnız o pistin eşyaları iner, yakındakiler çizilir ---------- */
const mdlC=new Map();let mdlL=null,dressN=0;const MDL=new THREE.Group(),mdlI=[],mdlM=[];scene.add(MDL);
const loader=()=>mdlL??=Promise.all([import('three/addons/loaders/GLTFLoader.js'),import('three/addons/libs/meshopt_decoder.module.js')]).then(([a,b])=>new a.GLTFLoader().setMeshoptDecoder(b.MeshoptDecoder)).catch(e=>{mdlL=null;throw e});
/* model → [{geo, mat, matris}] ; ıslaklık ve kar tüm eşyalarda ortak çalışır */
const model=n=>{if(!mdlC.has(n)){const p=loader().then(l=>l.loadAsync('mdl/'+n+'.glb')).then(g=>{g.scene.updateMatrixWorld(true);const o=[];g.scene.traverse(m=>{if(!m.isMesh)return;const t=m.material,lamp=n==='street_lamp_01'&&t.transparent;patch(t,'esya',()=>({color_fragment:SNOW(0)+'\nif(uD>0.)diffuseColor.rgb*=.78;',roughnessmap_fragment:'if(uD>0.)roughnessFactor*=.6;'}));if(lamp){t.emissive=new THREE.Color(0xffc880);t.emissiveIntensity=0;t.opacity=1;t.userData.lamp=1}t.envMapIntensity=1;mdlM.push(t);o.push({g:m.geometry,m:t,x:m.matrixWorld.clone(),tr:t.transparent})});return o});p.catch(()=>mdlC.delete(n));mdlC.set(n,p)}return mdlC.get(n)};
const LOAD_AT=[0,.45,.75,1];
let dressK='';function dress(){const k=trackId+'|'+gfx.model;if(k!==dressK){dressK=k;const id=++dressN,[lm,es]=ESYA[trackId];mdlI.length=0;MDL.clear();
  const by=new Map(),add=(n,m)=>{by.has(n)||by.set(n,[]);by.get(n).push(m)};
  for(const[x,y,z,r]of lm)add('street_lamp_01',mat(x,y-.1,z,r));
  es.forEach((e,i)=>{if((i*.618)%1<LOAD_AT[gfx.model]){const[n,x,y,z,r,s,lay]=e;add(ESYA_AD[n],lay?mat(x,y+.02,z,r).multiply(new THREE.Matrix4().makeRotationX(-Math.PI/2)).scale(V(s*5,s*5,s*5)).multiply(new THREE.Matrix4().makeTranslation(0,0,YAT[ESYA_AD[n]]||.03)):mat(x,y,z,r,0,0,s*5))}});
  for(const[n,l]of by)model(n).then(ps=>{if(id!==dressN)return;for(const p of ps){const im=new THREE.InstancedMesh(p.g,p.m,l.length);im.frustumCulled=false;im.castShadow=!p.tr;im.receiveShadow=true;MDL.add(im);mdlI.push({im,l:l.map(m=>(n==='street_lamp_01'?m.clone().scale(V(5,5,5)):m.clone()).multiply(p.x)),r:n==='street_lamp_01'?170:110})}mdlCull(true)}).catch(e=>console.warn('model yok',n,e?.message))}
 for(const m of mdlM)if(m.userData.lamp)m.emissiveIntensity=NOW.out&&NOW.dark>.4?3.2*(.6+gfx.bloom*.2):0}
/* yatık duran eşyanın yarı kalınlığı (metre) */
const YAT={old_tyre:.08,lifebuoy:.08,cross_pein_hammer:.012,screwdriver:.012};
let mdlT=0;const _p=new THREE.Vector3();
function mdlCull(now){if(!now&&++mdlT%12)return;const c=camera.position;for(const o of mdlI){let n=0;for(const m of o.l){_p.setFromMatrixPosition(m);if((_p.x-c.x)**2+(_p.z-c.z)**2<o.r*o.r)o.im.setMatrixAt(n++,m)}o.im.count=n;o.im.visible=n>0;o.im.instanceMatrix.needsUpdate=true}}
