import {exhibit,stone,ivory,trim,dark,warm,slate,metal,box,round,bar,bead,tree,group,PI} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,2.15,0,11.09,8.1,.61,.46])
  const base=w.detail('terraces',[2.12,1.57,2.39],[0,1.46,0,9.77,6.1,.8,.35])
  const stair=w.detail('stairs',[0,1.63,2.78],[0,1.64,2.4,5.02,5.13,.47,.35])
  const temple=w.detail('temple',[0,4,.855],[0,4,0,3.95,2.68,.46,.38])
  const heads=w.detail('serpents',[-.61,.23,4.42],[0,.51,4.1,2.9,1.91,.35,.39])
  box(w.root,slate,8.97,.28,8.97,0,-.17,0)
  box(w.root,metal(0x809e57),8.94,.078,8.94,0,-.032,0)
  for(const s of [-1,1])for(const d of [-1,1])for(let i=0;i<3;i++)tree(w.root,s*(4.16-i*.307),d*(3.54+.28*i),.48+(i%2)*.29)
  for(let j=0;j<9;j++){
    const width=7.81-j*.62
    const layer=round(base,j%2?stone:ivory,width*.7071,.342,0,.167+.38*j,0,(width-.15)*.7071,4)
    layer.rotation.y=PI/4
    box(base,trim,width-.08,.063,width-.08,0,.346+.38*j,0)
  }
  for(let j=0;j<4;j++){
    const g=group(stair);g.rotation.y=PI*j/2
    for(let i=0;i<36;i++)box(g,stone,1.17,.11,.12,0,.046+.095*i,4.24-.088*i)
    for(const x of [-.62,.62]){
      const rail=box(g,ivory,.149,.216,4.672,x,1.747,2.71)
      rail.rotation.x=.821
    }
  }
  for(const x of [-.62,.62]){
    box(heads,stone,.372,.36,.52,x,.228,4.32)
    box(heads,trim,.29,.057,.178,x,.179,4.537)
    for(const side of [-1,1])bead(heads,dark,.046,x+.177*side,.307,4.37,10)
  }
  box(temple,stone,1.68,.92,1.55,0,3.89,0)
  box(temple,dark,1.22,.76,.066,0,3.81,.781)
  for(const x of [-.23,.23])round(temple,trim,.059,.76,x,3.81,.848)
  for(const side of [-1,1])box(temple,dark,.03,.72,.44,side*.84,3.8,0)
  for(let i=0;i<4;i++)box(temple,i%2?ivory:trim,1.94-.078*i,.082,1.77-.078*i,0,4.27+i*.081,0)
  return w
}
