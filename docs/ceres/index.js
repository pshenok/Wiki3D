import {T,group,bar,tau,metal} from '../lib/forms.js'
import {exhibit} from '../lib/exhibit.js'
import {steel,cyl} from '../gears/parts.js'
import {ivory} from '../lib/kinetics.js'
import {rock,ball,rim,snow} from '../lib/survey.js'
const {sin,cos,sqrt,exp}=Math
export function create(){
  const w=exhibit([0,0,0,5.23,5.23,.09,.17])
  const crust=w.detail('crust',[0,-.8,1.86],[0,0,0,5,5,-.88,.28])
  const crater=w.detail('occator',[-.83,.71,1.64],[-.83,.71,1.61,2.41,2.39,-.52,.36])
  const dome=w.detail('ahuna',[1.4,-.54,1.66],[1.26,-.46,1.61,2.69,2.65,1.36,.14])
  rock(crust,2,0x90898a,(x,y,z)=>z>0?-.076*exp(-21*((x+.42)**2+(y-.35)**2)):0)
  const axis=new T.Vector3(0,1,0)
  for(const [g,x,y] of [[crater,-.42,.35],[dome,.613,-.25]]){
    const n=new T.Vector3(x,y,sqrt(1-x*x-y*y))
    const feature=group(g)
    feature.position.copy(n).multiplyScalar(g===crater?1.92:1.97)
    feature.quaternion.setFromUnitVectors(axis,n)
    if(g===crater){
      cyl(feature,metal(0x514f62),.56,.13,0,-.052,0,60,'y')
      rim(feature,steel,0,.004,0,.55,.55,.064)
      for(let j=0;j<17;j++){
        const r=.019*j
        ball(feature,snow,r*cos(j*1.74),.03,r*sin(j*1.74),.149-r*.27,.038,.073)
      }
    }else{
      for(let j=0;j<7;j++)cyl(feature,metal(j%2?0xb3a093:0xd9bcaa),.45-.047*j,.078,0,j*.068,0,14,'y',.4-.047*j)
      for(let j=0;j<13;j++){
        const a=j*tau/13
        bar(feature,ivory,.018,[.45*cos(a),.017,.45*sin(a)],[.14*cos(a),.426,.14*sin(a)])
      }
    }
  }
  return w
}
