import {T,box,path,surface,metal} from '../lib/forms.js'
import {exhibit} from '../lib/exhibit.js'
import {cyan} from '../lib/kinetics.js'
import {bed,sea,shale,track} from '../lib/survey.js'
const {sin,cos}=Math
export function create(){
  const w=exhibit([0,0,0,8.74,7.75,.44,.62])
  const cliff=w.detail('canyon',[0,.93,-1.9],[0,.85,-1.76,6.74,4.57,.55,.51])
  const fan=w.detail('fan',[1.21,-.5,1.03],[0,-.47,.52,8.56,6.11,.43,.71])
  const streams=w.detail('channels',[-1,.16,.47],[0,.23,0,7.94,6.81,.16,1.02])
  box(fan,bed,7.25,.51,5.93,0,-1.28,0)
  for(const s of [-1,1])for(let i=0;i<16;i++){
    const y=.63+.81*sin(i*.24)+.19*cos(i*1.32)
    box(cliff,i%3?bed:shale,.209,1+y,1.76,s*(.42+i*.206),(y-1)/2,-2.11)
  }
  box(cliff,bed,6.76,1.46,1.73,0,-.27,-2.09)
  box(cliff,sea,.55,.092,1.73,0,.481,-2.09)
  for(let i=0;i<35;i++){
    const r=4.1-i*.115,y=-1+i*.042
    const slice=surface(fan,i%5?metal(0xf3bd79):metal(0xeaaa6a),(u,v)=>{
      const a=1.84*(u-.5)
      return [r*v*sin(a),y,-1.24+r*v*cos(a)]
    },42,1)
    slice.material.side=T.DoubleSide
    path(fan,bed,u=>[r*sin(1.84*(u-.5)),y-.014,-1.24+r*cos(1.84*(u-.5))],.026,44)
  }
  for(let i=-2;i<=2;i++)track(w,streams,cyan,u=>{
    const a=i*.372+.116*sin(8*u+i)
    return [4*u*sin(a),.551-1.425*u,-1.24+4*u*cos(a)]
  },3,.27,.038)
  return w
}
