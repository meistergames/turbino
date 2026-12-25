/* pist değiştirme */
let trackId=-1;
/* yeni pist eklemek için: noktalar + type + h + build + boxes ile TRACKS.push */
function loadTrack(id){if(id===trackId)return;trackId=id;TRACK=TRACKS[id];seed=7;WORLD.traverse(o=>{if(o.isMesh)o.geometry.dispose()});WORLD.clear();for(const l of[RAMPS,CIR,ROOFS,DYN,WET,RUGS,MOVE,HINT,boxes,LAMPS])l.length=0;SEA.on=false;SEA.l=-99;SEA.dg=0;TRACK.pre?.();loadPath(TRACK.cp,TRACK.type);TRACK.build();placeBoxes();for(const f of MOVE)f(time);
 for(const[x,y,z]of ESYA[id][0])LAMPS.push({x,y:y+17.3,z});roll();raced=false;gfxApply();fitMap()}
