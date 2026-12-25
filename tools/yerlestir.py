"""Eşyaları pist kenarındaki boş yerlere dağıtır, src/2esya.js dosyasını yazar. Kullanım: rc/t.py yanında çalışır."""
import json,math,random,base64,sys
import numpy as np
from t import run
INFO=json.load(open('/tmp/m/info.json'))
# ad: adet, ölçek, yatık mı
S=[dict(covered_car=(1,1),wooden_picnic_table=(1,1),garden_gnome=(3,1.4),fire_hydrant=(2,1),metal_trash_can=(2,1),trashbag=(3,1),watering_can_metal_01=(2,1.6),wooden_bucket_01=(2,1),potted_plant_02=(3,1),concrete_cat_statue=(2,1.9),old_tyre=(2,1,1),food_apple_01=(3,1.7),cardboard_box_01=(3,1.2),wooden_crate_01=(1,1),rubber_duck_toy=(1,1.2),baseball_01=(3,1.8),WetFloorSign_01=(1,1),football=(2,1.1)),
 dict(sofa_03=(1,1.7),ArmChair_01=(2,1.8),dining_chair_02=(3,1.9),potted_plant_01=(2,1.7),Television_01=(1,1.9),boombox=(2,1.6),alarm_clock_01=(3,2.4),rubber_duck_toy=(3,1.4),chess_set=(1,1.8),food_apple_01=(4,2),bananas=(2,1.4),croissant=(3,2),carrot_cake=(2,2),book_encyclopedia_set_01=(1,2),football=(1,1.3),classic_laptop=(1,1.6)),
 dict(wooden_picnic_table=(2,1),painted_wooden_bench=(4,1.2),fire_hydrant=(1,1),football=(3,1.2),baseball_01=(4,1.8),metal_trash_can=(3,1),rubber_duck_toy=(3,1.2),wooden_bucket_01=(3,1),food_apple_01=(4,1.8),trashbag=(1,1),potted_plant_02=(2,1.1),concrete_cat_statue=(1,2),old_tyre=(2,1,1),garden_gnome=(2,1.4)),
 dict(lifebuoy=(4,1,1),lambis_shell=(9,2.6),treasure_chest=(2,1.3),rock_07=(9,2.8),dead_tree_trunk=(3,1),plastic_monobloc_chair_01=(5,1.1),bananas=(3,1.2),football=(2,1.2),wooden_bucket_01=(3,1),wooden_crate_01=(3,1.1),rubber_duck_toy=(2,1.3)),
 dict(tool_cart=(2,1.3),metal_tool_chest=(2,1.5),Barrel_01=(4,1),barrel_03=(4,1),old_tyre=(6,1,1),Drill_01=(3,2.4),cross_pein_hammer=(3,2,1),combination_wrench=(5,2.4),measuring_tape_01=(3,2.8),screwdriver=(4,2.2,1),metal_jerrycan=(4,1.3),propane_tank=(3,1),lubricant_spray=(4,2.4),cardboard_box_01=(5,1.5),wooden_ladder=(1,1),WetFloorSign_01=(2,1.1),korean_fire_extinguisher_01=(2,1.2),wooden_crate_01=(3,1.1),concrete_road_barrier=(2,.8)),
 dict(SchoolDesk_01=(5,1.5),SchoolChair_01=(5,1.5),standing_chalkboard_01=(2,1),vintage_microscope=(2,2),vintage_stapler=(3,2.4),clipboard=(3,1.8),book_encyclopedia_set_01=(1,2),boombox=(1,1.5),korean_fire_extinguisher_01=(2,1.2),football=(3,1.2),food_apple_01=(4,1.8),WetFloorSign_01=(2,1.1),alarm_clock_01=(2,2.4),metal_trash_can=(2,1),painted_wooden_bench=(2,1.2))]
OUT=[];R=random.Random(11)
def f(pg):
    for tr in range(6):
        d=pg.evaluate("""tr=>{const g=__g,T=g.THREE;g.scn.saat=1;g.scn.hava=0;g.loadTrack(tr);const xs=g.TR.map(q=>q.x),zs=g.TR.map(q=>q.z),x0=Math.min(...xs)-34,x1=Math.max(...xs)+34,z0=Math.min(...zs)-34,z1=Math.max(...zs)+34,W=Math.ceil((x1-x0)*2),H=Math.ceil((z1-z0)*2);
         const c=new T.OrthographicCamera(-(x1-x0)/2,(x1-x0)/2,(z1-z0)/2,-(z1-z0)/2,.1,200),top=tr===1||tr===4?16:40;c.position.set((x0+x1)/2,top,(z0+z1)/2);c.up.set(0,0,-1);c.lookAt((x0+x1)/2,0,(z0+z1)/2);
         const rt=new T.WebGLRenderTarget(W,H,{type:T.FloatType}),m=new T.ShaderMaterial({side:2,vertexShader:'varying float y;void main(){vec4 w=modelMatrix*vec4(position,1.);y=w.y;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'varying float y;void main(){gl_FragColor=vec4(y,0.,0.,1.);}'});
         const s=g.scn3,vis=s.children.map(o=>o.visible);s.children.forEach(o=>o.visible=o===g.WORLD);s.overrideMaterial=m;const bg=s.background;g.rdr.setRenderTarget(rt);g.rdr.setClearColor(0x000000,1);g.rdr.clear();g.rdr.render(s,c);const b=new Float32Array(W*H*4);g.rdr.readRenderTargetPixels(rt,0,0,W,H,b);s.overrideMaterial=null;s.children.forEach((o,i)=>o.visible=vis[i]);g.rdr.setRenderTarget(null);
         const y=new Float32Array(W*H);for(let i=0;i<y.length;i++)y[i]=b[i*4];let bin='';const u=new Uint8Array(y.buffer);for(let i=0;i<u.length;i+=32768)bin+=String.fromCharCode(...u.subarray(i,i+32768));return{W,H,x0,z1,h:btoa(bin),tr:g.TR.map((q,i)=>[q.x,q.z,q.tx,q.tz,q.hw,g.P(i*g.LEN/g.N).y]),ds:g.LEN/g.N,box:null}}""",tr)
        W,H=d['W'],d['H'];h=np.frombuffer(base64.b64decode(d['h']),np.float32).reshape(H,W)
        # satır 0 = görüntünün altı = z1 tarafı
        T=np.array(d['tr']);occ=np.zeros((H,W),bool)
        def at(x,z):return int((x-d['x0'])*2),int((d['z1']-z)*2)
        def free(x,z,r,lat):
            q=np.hypot(T[:,0]-x,T[:,1]-z)-T[:,4]
            if q.min()<r+lat:return None
            i,j=at(x,z);k=int(r*2)+1
            if i-k<0 or j-k<0 or i+k>=W or j+k>=H:return None
            a=h[j-k:j+k+1,i-k:i+k+1]
            if occ[j-k:j+k+1,i-k:i+k+1].any() or a.max()-a.min()>.55:return None
            if a.max()>T[int(q.argmin()),5]+2.4:return None
            return float(np.median(a))
        def take(x,z,r):
            i,j=at(x,z);k=int(r*2)+2;occ[max(0,j-k):j+k+1,max(0,i-k):i+k+1]=True
        lamps=[];L=len(T);
        if tr in(0,2,3,5):
            n=int(L*d['ds']/62)
            for a in range(n):
                sd=1 if a%2 else -1;done=False
                for off in range(0,int(26/d['ds']),4):
                    q=T[(int(a*L/n)+off)%L]
                    for l in(2.2,3.4,5,7):
                        for s2 in(sd,-sd):
                            x=q[0]-q[3]*s2*(q[4]+l);z=q[1]+q[2]*s2*(q[4]+l);y=free(x,z,1,1)
                            if y is not None:lamps.append([round(x,1),round(y,2),round(z,1),round(math.atan2(q[3]*0+(-s2*q[2]),s2*q[3]),2)]);take(x,z,2);done=True;break
                        if done:break
                    if done:break
        items=[];want=[]
        for n,v in S[tr].items():
            for _ in range(v[0]):want.append((n,v[1],len(v)>2))
        want.sort(key=lambda w:-INFO[w[0]][0]*INFO[w[0]][2]*w[1]**2)
        big=[w for w in want if max(INFO[w[0]])*w[1]>9];rest=[w for w in want if w not in big];R.shuffle(rest);miss=0
        for n,sc,lay in big+rest:
            w,hh,dd=[v*sc for v in INFO[n]]
            if lay:dd=hh if hh>dd else dd
            r=math.hypot(w,dd)/2*(.86 if max(w,dd)>3 else 1);best=None
            for t in range(900):
                q=T[R.randrange(L)];s2=R.choice((-1,1));l=r+R.uniform(.8,3 if t<350 else 14);x=q[0]-q[3]*s2*(q[4]+l);z=q[1]+q[2]*s2*(q[4]+l);y=free(x,z,r,.6)
                if y is None:continue
                near=min((math.hypot(x-o[1],z-o[3])/(3 if o[0]==n else 1) for o in items),default=99);sco=min(near,14)-abs(l-r)*.5
                if best is None or sco>best[0]:best=(sco,x,y,z,q,s2)
                if t>500 and best:break
            if not best:miss+=1;continue
            _,x,y,z,q,s2=best;take(x,z,r);ry=math.atan2(-s2*-q[3]*-1,1) if 0 else math.atan2(s2*q[3],-s2*q[2])+R.uniform(-.5,.5)
            items.append([n,round(x,1),round(y,2),round(z,1),round(ry,2),sc]+([1] if lay else []))
        print(tr,'lamba',len(lamps),'esya',len(items),'yer yok',miss);OUT.append([lamps,items])
run(f,400,300)
names=sorted({i[0] for o in OUT for i in o[1]})
js="/* tools/yerlestir.py üretir: her pist için [lambalar, eşyalar]. Eşya: [ad no, x, y, z, yön, ölçek, yatık] */\nconst ESYA_AD="+json.dumps(names)+",ESYA=["+",\n".join(json.dumps([o[0],[[names.index(i[0])]+i[1:] for i in o[1]]],separators=(',',':')) for o in OUT)+"];\n"
open('/home/claude/turbino/src/2esya.js','w').write(js);print(len(js))
