import {box,group,PI,stone,ivory,trim,round,column,exhibit} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,0.746,0,9.32,6.84,0.613,0.49])
  const stepsix=w.detail('stepsix',[0,1.744,-1.174],[0,1.744,-1.174,4.87,3.83,0.31,0.31])
  const court=w.detail('court',[0,0.078,1.312],[0,0.078,1.312,4.73,3.22,0.221,0.785])
  const walls=w.detail('walls',[2.225,0.281,2.75],[2.225,0.281,2.75,3.48,2.66,0.859,0.44])
  box(w.root,trim,5.4,.132,7.817,0,-.08,0)
  for(let i=0;i<6;i++){
    const g=group(stepsix,null,0,.391*i,-1.041)
    round(g,i%2?stone:ivory,2.471-.31*i,.399,0,.183,0,2.321-.31*i,4).rotation.y=PI/4
    g.scale.z=.902
  }
  box(court,stone,3.806,.074,2.758,0,.011,2.151)
  for(const s of [-1,1]){
    box(walls,ivory,5.21,.456,.148,0,.222,3.741*s)
    for(let j=0;j<15;j++)box(walls,stone,.203,.466,.235,(j-7)*.354,.228,3.741*s)
    for(let j=0;j<24;j++){
      if(s===1&&j===21)continue
      box(walls,ivory,.144,.456,.312,2.488*s,.223,(j-11.5)*.311)
      box(walls,stone,.243,.469,.165,2.488*s,.229,(j-11.5)*.311)
    }
    for(let j=0;j<8;j++)column(court,.722+j*.206,0,2.963+.191*s,.442,.048)
  }
  return w
}
