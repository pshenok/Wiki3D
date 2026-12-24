import {bird,ink,white,orange,gold,slate} from '../lib/avian.js'
const {sin,cos,PI}=Math
export function create(){
  const {detail,egg,face,bill,fold,legs,oval,tube,finish}=bird(1.008,0.18)
  const beak=detail('bill',0,1.204,1.341,1.92)
  const head=detail('face',0,1.43,.486,2.597)
  const wings=detail('wings',.756,-.29,-.468,3.394)
  egg(wings,ink,-.101,-.093,.979,1.463,1.057,.687)
  egg(wings,white,-.371,.349,.906,1.168,.816,.664)
  fold(wings,-.195,-.43,.819,1.257,.832,ink,0x293749)
  legs(wings,orange,.428,-1.018,-.157,-1.823,.071,true)
  egg(head,ink,1.121,.168,.83,.978,.951)
  for(const d of [-1,1]){
    egg(head,white,1.258,.424,.323,.603,.623,.312,d*.511)
    oval(head,[.812*d,1.372,.534],[.062,.147,.126],orange)
    oval(head,[.858*d,1.378,.534],[.056,.119,.108],ink)
    oval(head,[.904*d,1.424,.584],.029,white)
    tube(head,[[.801*d,1.256,.52],[.798*d,1.147,.469],[.754*d,1.031,.447]],t=>.04*(1-t),ink)
    oval(beak,[.407*d,1.004,.816],.14,gold)
  }
  bill(beak,.794,1.091,t=>[1.078-.168*t**4,.452*(1-t**2),.674*(1-t**1.51),.317*(1-t)],orange,0xe94713)
  for(const d of [-1,1])for(const [i,c] of [[.031,gold],[.239,slate],[.34,gold],[.636,0xffb438]]){
    const path=[]
    for(let j=0;j<=22;j++){
      const a=PI*(.5-j/22),t=i+.109*cos(a)
      path.push([d*.455*(1-t*t)*cos(a),1.078-.168*t**4+sin(a)*(a>0?.677*(1-t**1.51):.319*(1-t)),.794+1.091*t])
    }
    tube(beak,path,i===.239?.093:.025,c)
  }
  return finish()
}
