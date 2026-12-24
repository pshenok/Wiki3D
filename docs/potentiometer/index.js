import {exhibit} from '../lib/exhibit.js'
import {box,path,bead,cyl,board,casework,graphite,brass,nickel,light,dim} from '../lib/digital.js'
import {copper} from '../gears/parts.js'
import {white} from '../lib/electrical.js'
const {sin,cos}=Math
export function create(){
  const w=exhibit([0,-.35,0,5.34,5.84,.54,.43])
  const track=w.detail('track',[-1.74,.77,.45],[0,0,0,5.02,4.81,.13,.38])
  const tap=w.detail('wiper',[0,0,.98],[0,0,.66,4.27,4.03,.54,.4])
  const pins=w.detail('output',[0,-2.54,0],[0,-1.85,0,4.77,3.51,-.28,.57])
  cyl(track,nickel,2.27,.63,0,0,-.38,64)
  cyl(track,board,2.145,.099,0,0,0,64)
  const at=a=>[1.766*sin(a),1.766*cos(a),.13]
  path(track,graphite,u=>at(5.1*u-2.55),.164,108)
  for(let i=-1;i<=1;i++){
    box(pins,brass,.343,1.39,.113,1.12*i,-2.171,.05)
    cyl(pins,graphite,.091,.18,1.12*i,-2.68,.06,22)
    if(i)bead(track,copper,.196,...at(i*2.55))
    else box(pins,brass,.19,1.516,.103,0,-.76,.084)
  }
  box(tap,brass,.274,1.89,.134,0,.86,.464)
  bead(tap,copper,.192,0,1.766,.388)
  cyl(tap,nickel,.571,1.45,0,0,.759)
  cyl(tap,casework,.501,.15,0,0,1.54)
  box(tap,white,.095,.52,.06,0,.221,1.626)
  const lights=Array.from({length:13},(_,i)=>bead(pins,light,.067,...at(-2.4+.4*i).map((v,j)=>j===2?.36:v*.77),12))
  w.motion.push(t=>{
    const a=2.55*sin(t)
    tap.rotation.z=-a
    lights.forEach((p,i)=>p.material=a>=-2.4+.4*i?light:dim)
  })
  return w
}
