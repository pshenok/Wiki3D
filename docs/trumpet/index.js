import * as T from '../lib/three.module.min.js'
import {exhibit} from '../lib/exhibit.js'
import {group,mesh,cyl,bar,trim,light,steel,brass,copper} from '../gears/parts.js'
import {path} from '../lib/forms.js'

export function create(){
  const w=exhibit([0,0,0,7.8,3.98,.58,.28])
  const cup=w.detail('cup',[-3.65,.52,.44],[-3.14,.54,.42,2.26,1.44,-.942,.368])
  const valves=w.detail('valves',[0,.95,0],[0,0,0,3.76,3.7,.41,.29])
  const bell=w.detail('bell',[3,.47,-.42],[2.99,.51,-.41,3.41,3.04,1.035,.24])
  function lathe(p,m,z,points){
    const g=new T.LatheGeometry(points.map(([x,r])=>new T.Vector2(r,x)),64)
    mesh(p,m,g,0,.52,z).rotation.z=-Math.PI/2
  }
  lathe(cup,light,.44,[[-3.85,.243],[-3.86,.292],[-3.75,.292],[-3.49,.166],[-3.36,.115],[-2.76,.087],[-2.76,.054],[-3.53,.061],[-3.71,.199],[-3.85,.243]])
  bar(cup,brass,.099,[-3,.52,.44],[1.96,.52,.44])
  const bend=(p,x,y,z,d,r)=>path(p,brass,t=>[x+d*r*Math.sin(Math.PI*t),y+r*Math.cos(Math.PI*t),z],.102,30)
  bend(cup,1.96,-.02,.44,1,.54)
  bar(cup,brass,.105,[1.96,-.56,.44],[.438,-.56,.08])
  bar(bell,brass,.105,[-.438,-.56,-.08],[-2.22,-.56,-.42])
  bend(bell,-2.22,-.02,-.42,-1,.54)
  lathe(bell,brass,-.42,[[-2.22,.1],[.8,.157],[1.81,.219],[2.44,.309],[2.94,.456],[3.25,.633],[3.45,.91],[3.56,1.249],[3.58,1.249],[3.5,.89],[3.29,.61],[2.99,.422],[2.44,.268],[1.81,.17],[.8,.11],[-2.22,.067]])
  trim(bell,brass,1.25,.045,3.57,.52,-.42).rotation.y=Math.PI/2
  for(let i=-1;i<=1;i++){
    const x=i*.481
    cyl(valves,copper,.214,2.32,x,.016,0,24,'y')
    for(const y of [-1.1,-.88,.963,1.12])cyl(valves,brass,.24,.077,x,y,0,24,'y')
    const key=group(valves,null,x,0,0)
    cyl(key,steel,.075,.543,0,1.36,0,20,'y')
    cyl(key,brass,.204,.106,0,1.62,0,20,'y')
    cyl(key,light,.178,.038,0,1.69,0,20,'y')
    w.motion.push(t=>{key.position.y=-.346*Math.max(0,Math.cos(1.5*t-i*2.09))**3})
    const end=i===-1?-1.54:i===1?1.97:.7,z=i===0?.81:.339
    for(const y of [-.82,-.28])bar(valves,brass,.095,[x,y,.106],[end,y,z])
    bend(valves,end,-.55,z,i===-1?-1:1,.27)
  }
  return w
}
