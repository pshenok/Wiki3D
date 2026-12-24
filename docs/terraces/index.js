import {metal,box,bead,stone,trim,slate,jade,moss,round,exhibit} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,1.44,0,7.7,6.87,0.61,0.56])
  const walls=w.detail('walls',[-1.55,1.52,0.18],[-1,1.43,0.5,4.95,3.81,0.33,0.43])
  const fill=w.detail('fill',[2.29,1.54,-1.21],[2,1.61,-0.24,5.2,4.3,1.38,0.42])
  const beds=w.detail('beds',[-0.05,3.21,-1.6],[0,2.17,-0.73,5.33,4,0.31,1.07])
  const soil=metal(0x855332)
  box(w.root,slate,5.29,.38,4.95,0,-.21,0)
  for(let i=0;i<5;i++){
    const z=1.79-.91*i,y=.68*i
    if(i)box(fill,trim,4.83,y,.92,0,y/2,z)
    for(const [h,delta,m] of [[.27,.135,slate],[.15,.345,stone],[.19,.515,soil]])box(fill,m,4.83,h,.8,0,y+delta,z-.06)
    for(let j=0;j<3;j++)for(let k=0;k<10;k++){
      const q=j%2?.066:0
      box(walls,[stone,trim,slate][(i+j+k)%3],.473,.216,.18,k*.482-2.169+q,y+.111+j*.226,z+.421-.022*j)
    }
    for(let k=0;k<9;k++){
      const x=.46*k-1.86
      box(beds,jade,.438,.081,.65,x,y+.65,z-.04)
      for(let j=0;j<2;j++)round(beds,moss,.073,.19,x,y+.765,z-.22+.36*j,.017,6)
    }
    for(let k=0;k<5;k++)bead(fill,trim,.069,2.416,y+.147,z-.365+.14*k,9)
  }
  return w
}
