import {bar,box,bead,stone,trim,warm,bronze,dark,slate,moss,round,exhibit} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,2.16,0,8.4,7.16,0.65,0.41])
  const thatch=w.detail('thatch',[-1.782,3.117,1.46],[-1.669,3.27,0.87,4.42,4.34,0.51,0.41])
  const attic=w.detail('attic',[1.432,2.625,0.58],[1.549,2.69,0,4.32,3.51,0.68,0.52])
  const hearth=w.detail('hearth',[1.292,0.262,0],[1.38,0.52,0.23,2.964,2.032,0.38,0.28])
  box(w.root,moss,6.52,.22,4.59,0,-.152,0)
  box(hearth,trim,5.81,.19,3.469,0,.132,0)
  box(hearth,slate,1.131,.044,.99,1.281,.251,0)
  for(let i=0;i<8;i++)bead(hearth,i%2?bronze:warm,.104,.962+.21*(i%4),.322,.13*(i<4?-1:1))
  round(hearth,dark,.027,.992,1.3,1.127,0)
  round(hearth,slate,.196,.222,1.3,.602,0,.142)
  for(const s of [-1,1]){
    for(let j=-3;j<=3;j++){
      const x=j*.912
      box(hearth,dark,.113,1.552,.137,x,.949,s*1.584)
      if(s===-1||j<0)box(hearth,stone,.872,1.398,.085,x+.439,.92,s*1.584)
      bar(attic,warm,.091,[x,1.529,s*2],[x,5.02,0])
    }
    for(let i=0;i<29;i++){
      const x=(i-14)*.206
      if(s===1&&x>.04)continue
      bar(thatch,i%3?trim:bronze,.18,[x,1.366,s*2.14],[x,5.167,0])
    }
  }
  for(const y of [1.68,2.82,3.808]){
    const d=(5.08-y)*1.061
    for(let k=-2;k<=2;k++)box(attic,dark,5.712,.091,.116,0,y,d*.209*k)
    for(let j=-3;j<=3;j++)box(attic,trim,.106,.087,d,j*.901,y-.094,0)
  }
  bar(thatch,dark,.199,[-3.128,5.131,0],[3.128,5.131,0])
  return w
}
