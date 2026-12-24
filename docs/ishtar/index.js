import {metal,bar,box,bead,group,sin,cos,PI,stone,ivory,trim,bronze,poly,exhibit} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,1.71,0.32,7.92,6.23,0.31,0.39])
  const gateway=w.detail('gateway',[0,2.71,0.43],[0,1.85,0.17,3.83,3.92,0.43,0.23])
  const glaze=w.detail('glaze',[2.23,2.74,0.856],[1.942,2.28,0.728,2.62,3.14,0.38,0.14])
  const relief=w.detail('relief',[-1.927,1.761,0.94],[-1.93,1.72,0.99,2.29,1.93,-0.25,0.29])
  const blue=metal(0x185599),lapis=metal(0x196dbe)
  box(gateway,trim,6.83,.18,3.9,0,-.11,.82)
  box(gateway,stone,2.06,.07,4.21,0,.01,.91)
  for(const s of [-1,1]){
    const x=s*1.964
    box(glaze,blue,2.041,4.05,1.81,x,2,0)
    for(let i=0;i<17;i++)for(let j=0;j<5;j++)box(glaze,(i+j)%3?lapis:blue,.389,.207,.032,x+(j-2)*.402,.187+i*.224,.92)
    for(const y of [.23,3.644,3.897])box(glaze,bronze,2.082,.067,1.932,x,y,0)
    for(let i=0;i<4;i++)box(glaze,lapis,.259,.343,1.82,x+(i-1.5)*.557,4.13,0)
    for(let i=0;i<3;i++){
      const g=group(relief,null,x,.918+1.066*i,.971)
      if(s<0)g.rotation.y=PI
      const m=i===1?bronze:ivory
      bead(g,m,.221).scale.set(2,.9,.36)
      for(const k of [-1,1])for(const d of [-1,1])bar(g,m,.05,[k*.271,-.091,d*.033],[k*.293+d*.094,-.394,d*.041])
      bar(g,m,.063,[.322,0,0],[.637,-.244,0])
      bead(g,m,.145,-.468,.119,.018)
      for(const q of [-1,1])bar(g,bronze,.032,[-.458,.174,0],[-.45+q*.154,.362,0])
    }
  }
  const arc=[]
  for(let i=0;i<=24;i++)arc.push([.97*cos(PI*i/24),1.69+.97*sin(PI*i/24)])
  poly(gateway,blue,[...arc,[-.97,3.38],[.97,3.38]],1.072)
  for(let i=0;i<17;i++){
    const a=PI*(i+.5)/17
    box(gateway,i%2?ivory:bronze,.122,.18,.062,1.014*cos(a),1.69+1.014*sin(a),.57).rotation.z=a-PI/2
  }
  for(let j=0;j<4;j++)box(gateway,blue,.279,.264,1.133,(j-1.5)*.51,3.482,0)
  box(gateway,bronze,2.1,.067,1.199,0,3.239,0)
  return w
}
