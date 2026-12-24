import {bar,box,sin,stone,trim,warm,bronze,dark,slate,round,exhibit} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,1,0,8.21,5.77,0.47,0.62])
  const wall=w.detail('wall',[-2.3,0.57,1.58],[-2,0.64,0.94,4.4,3.09,-0.58,0.54])
  const posts=w.detail('posts',[1.93,1.71,-0.82],[1.42,1.41,0,5.48,4.31,0.53,0.32])
  const hearth=w.detail('hearth',[0,0.197,0.07],[0,0.34,0.12,3.39,2.41,0.36,0.91])
  const run=x=>1.73-.038*x*x
  for(let j=0;j<42;j++){
    const x=(j-20.5)*.173,r=run(x)
    box(wall,trim,.172,.137,2*r,x,-.057,0)
    for(const s of [-1,1]){
      if(s===1&&Math.abs(x-1.83)<.451)continue
      const h=s===1?.53:1.344
      box(wall,j%2?warm:dark,.175,h,.107,x,h/2,s*r)
    }
  }
  for(let j=-3;j<=3;j++){
    for(const s of [-1,1]){
      round(posts,dark,.09,1.871,j,1,.822*s,.08,12)
      bar(posts,trim,.063,[j,1.261,s*run(j)],[j,2.533,0])
    }
    bar(posts,dark,.073,[j,1.49,-1.456],[j,1.49,1.456])
  }
  bar(posts,warm,.11,[-3.71,2.5,0],[3.71,2.5,0])
  for(let j=0;j<24;j++){
    const x=.313*(j-11.5)
    bar(wall,j%3?trim:bronze,.177,[x,1.241,-run(x)-.12],[x,2.618,.026])
  }
  for(const s of [-1,1]){
    box(wall,warm,.152,1.22,2.52,s*3.614,.621,0)
    box(hearth,stone,2.11,.13,.103,0,.093,s*.39)
    box(hearth,stone,.153,.13,.75,s*1.022,.091,0)
    bar(hearth,dark,.136,[-.821,.196,-s*.193],[.811,.196,s*.19])
  }
  box(hearth,slate,1.93,.074,.68,0,.073,0)
  for(let j=0;j<7;j++){
    const f=round(hearth,j%2?warm:bronze,.159,.463,.178*(j-3),.433,0,.012,6)
    w.motion.push(t=>f.scale.y=.91+.163*sin(5*t+j*2))
  }
  return w
}
