import {exhibit} from '../lib/exhibit.js'
import {box,group} from '../lib/forms.js'
import {brass,dark} from '../gears/parts.js'
import {base,red,blue,cyan,ivory,roller} from '../lib/kinetics.js'
export function centers(t,stick){
  const dt=t-2
  if(dt<0)return [-.84+1.32*dt,.84]
  return stick?[-.84+.66*dt,.84+.66*dt]:[-.84,.84+1.32*dt]
}
export function create(){
  const w=exhibit([0,.41,0,9.92,5.93,.29,.44])
  const rebound=w.detail('elastic',[-1,1.39,-1.07],[0,1.46,-1.07,9.72,3.42,.15,.29])
  const stick=w.detail('inelastic',[1,-.39,1.07],[0,-.48,1.07,9.72,3.42,.15,.29])
  const rails=w.detail('momentum',[0,-1,1.76],[0,.4,0,9.82,5.48,.42,.73])
  ;[rebound,stick].forEach((g,k)=>{
    const y=k?-.55:1.43,z=k?1.07:-1.07
    base(rails,0,y-.707,z,9.38,1.55)
    for(let j=-4;j<=4;j++)box(rails,brass,.079,.104,.071,j,y-.675,z+.792)
    const cars=[cyan,k?red:blue].map((m,i)=>{
      const body=group(g)
      box(body,m,1.51,.54,.973)
      box(body,ivory,.86,.088,.72,0,.312,0)
      box(body,dark,.16,.151,.57,i?-.76:.76,0,0)
      const wheels=[]
      for(const x of [-.47,.47])for(const d of [-.52,.52])wheels.push(roller(body,.217,x,-.303,d))
      return {body,wheels}
    })
    w.motion.push(t=>{
      const positions=centers(t%4,!!k)
      positions.forEach((x,i)=>{
        cars[i].body.position.set(x,y,z)
        for(const wheel of cars[i].wheels)wheel.rotation.z=-x/.217
      })
      g.userData.anchor=[positions[k],y,z+.57]
    })
  })
  return w
}
