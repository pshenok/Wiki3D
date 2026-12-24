import {metal,bar,box,bead,group,ivory,trim,warm,dark,round,poly,exhibit} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,1.51,0,9.24,6.13,0.44,0.29])
  const towers=w.detail('towers',[0,2.59,1.71],[0,2.59,1.71,4.51,3.92,0.31,0.31])
  const timber=w.detail('timber',[1.37,1.23,1.78],[1.37,1.23,1.78,2.36,2.12,0.64,0.12])
  const roof=w.detail('roof',[0.74,1.55,-0.47],[0.74,1.55,-0.47,5,4,0.25,1.05])
  const earth=metal(0xbd693b),sand=metal(0xd99259)
  box(w.root,trim,7.39,.384,4.88,0,-.2,0)
  box(roof,earth,6.5,1.478,3.37,0,.74,-.169)
  box(roof,sand,6.53,.095,3.4,0,1.494,-.169)
  for(let i=-5;i<=5;i++)for(let j=-2;j<=1;j++)round(roof,warm,.101,.13,i*.538,1.61,.63*j-.04,.047,12)
  for(let i=-6;i<=6;i++){
    const tall=i%4===0,x=i*.497,h=tall?(i===0?3.77:3.35):1.906,b=tall?.77:.262
    const g=group(tall?towers:timber,null,x,0,1.531)
    poly(g,sand,[[-b/2,0],[b/2,0],[b*.305,h],[-b*.305,h]],tall?.738:.426)
    round(g,earth,b*.37,.286,0,h+.14,0,.044,6)
    bead(g,ivory,.075,0,h+.32,0)
    if(tall)box(g,dark,.168,.307,.04,0,h-.49,.377)
    for(let j=0;j<(tall?7:4);j++)for(let k of (tall?[-1,1]:[0])){
      bar(timber,dark,.039,[x+k*.184,.32+j*.379,1.46],[x+k*.184,.35+j*.379,tall?2.203:1.993])
    }
  }
  for(const s of [-1,1])for(let j=0;j<7;j++){
    const z=-1.7+.45*j
    round(timber,sand,.21,1.71,3.25*s,.855,z,.126,4)
    for(let k=1;k<5;k++)bar(timber,dark,.041,[3.25*s,k*.328,z],[3.71*s,k*.328,z])
  }
  return w
}
