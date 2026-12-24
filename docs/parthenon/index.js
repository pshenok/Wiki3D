import {box,stone,ivory,trim,warm,dark,round,poly,steps,column,exhibit} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,0.74,0,9,6,0.71,0.46])
  const peristyle=w.detail('peristyle',[1.35,0.62,3.52],[1.35,0.62,3.52,2.69,2.1,0.48,0.2])
  const cella=w.detail('cella',[0,1,0],[0,1,0,6,6,0.47,1.12])
  const pediment=w.detail('pediment',[0,1.91,3.59],[0,1.91,3.59,4.74,2.68,0.21,0.23])
  steps(w.root,4.19,8.09,.12)
  for(let i=0;i<8;i++)for(let j=0;j<17;j++){
    if(i&&i<7&&j&&j<16)continue
    const x=(i-3.5)*.44,z=(j-8)*.44
    round(peristyle,ivory,.121,1.18,x,.59,z,.094,16)
    round(peristyle,stone,.092,.073,x,1.2,z,.14,16)
    box(peristyle,ivory,.284,.062,.284,x,1.26,z)
  }
  for(const s of [-1,1]){
    box(cella,stone,.16,1.32,5.22,s*1.064,.66,0)
    for(let i=0;i<6;i++)column(cella,(i-2.5)*.4,0,s*2.97,1.3,.082)
    box(cella,trim,2.22,1.31,.14,0,.66,2.31*s)
    box(cella,dark,.58,1.08,.19,0,.54,2.31*s)
    box(pediment,stone,.274,.34,7.26,s*1.54,1.46,0)
    box(pediment,ivory,.352,.077,7.54,s*1.54,1.66,0)
    box(pediment,stone,3.34,.34,.26,0,1.46,s*3.52)
    for(let i=-7;i<=7;i++)box(pediment,trim,.081,.182,.04,i*.22,1.54,3.66*s)
    poly(pediment,ivory,[[-1.81,0],[0,.44],[1.81,0]],.64,0,1.619,3.36*s)
    box(pediment,warm,1.89,.079,.81,.886*s,1.854,3.36).rotation.z=-s*.244
    box(pediment,warm,1.89,.079,.81,.886*s,1.854,-3.36).rotation.z=-s*.244
  }
  box(cella,trim,2.21,1.3,.15,0,.65,-.81)
  return w
}
