import {path,bar,bead,tau} from '../lib/forms.js'
import {exhibit} from '../lib/exhibit.js'
import {steel,brass} from '../gears/parts.js'
import {red,blue,cyan} from '../lib/kinetics.js'
const {sin,cos}=Math
// A horizontal generator rotates twice while it rises four units.
export const screw=(u,r)=>[r*cos(2*tau*u),4*u-2,r*sin(2*tau*u)]
export function create(){
  const w=exhibit([0,0,0,5.47,6.21,.52,.39])
  const spine=w.detail('axis',[0,-2.24,0],[0,0,0,4.82,6,.23,.19])
  const rim=w.detail('rim',[2,0,0],[0,0,0,5.38,5.95,.48,.29])
  const line=w.detail('line',[0,0,0],[0,0,0,5.16,6.2,.43,.6])
  bar(spine,steel,.104,[0,-2.48,0],[0,2.48,0])
  for(const k of [-1,1]){
    bead(spine,brass,.183,0,2.36*k,0)
    path(rim,k>0?cyan:blue,u=>screw(u,2*k),.075,154)
  }
  for(let j=0;j<=56;j++)bar(rim,j%7?blue:cyan,.026,screw(j/56,-2),screw(j/56,2))
  bar(line,brass,.089,[-2,0,0],[2,0,0])
  for(const k of [-2,2])bead(line,red,.174,k,0,0)
  w.motion.push(t=>{
    const u=.5-.5*cos(.78*t)
    line.rotation.y=-2*tau*u
    line.position.y=4*u-2
    line.userData.anchor=[1.32,0,0]
  })
  return w
}
