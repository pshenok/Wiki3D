import {box,metal} from '../lib/forms.js'
import {brass,cyl,steel,dark,charcoal} from '../gears/parts.js'
import {cyan,ivory} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

const interval=2,base=-1.87,unit=.48
export function state(t){
  const q=t/interval%4
  const front=8*Math.sqrt(Math.min(1,q/3))
  return {front,slow:front/4,fast:front*3/4}
}
export function create(){
  const w=exhibit([.28,-.065,0,5.03,5.72,.073,.119])
  w.interval=interval
  const front=w.detail('front',[-1.68,2.34,0],[0,0,0,4.65,5.67,-.31,.115])
  const mixture=w.detail('mixture',[0,-1.87,.23],[0,-.54,0,3.64,3.93,.05,.076])
  const ratio=w.detail('ratio',[2.25,1.91,.11],[.55,0,0,4.88,5.08,-.03,.042])
  const wet=metal(0x97ddd9),navy=metal(0x194ebe),ruby=metal(0xc73743)
  box(front,dark,4.24,.22,1.64,0,-2.56,0)
  box(front,steel,3.68,4.94,.181,0,0,-.063)
  box(front,ivory,3.59,4.87,.048,0,0,.051)
  box(front,cyan,3.59,.53,.033,0,base-.265,.081)
  const region=box(front,wet,3.59,1,.024,0,0,.081)
  const line=box(front,cyan,3.64,.072,.076,0,0,.096)
  line.name='edge'
  box(mixture,charcoal,3.57,.04,.066,0,base,.132)
  for(const x of [-1.135,0,1.135])box(mixture,dark,.034,.14,.06,x,base-.058,.149)
  const seed=cyl(mixture,charcoal,.186,.054,0,base,.234,24)
  const spots=[]
  for(const [i,x] of [-1.135,0,1.135].entries()){
    if(i<2)spots.push({p:cyl(mixture,navy,.164,.054,x,0,.19,24),role:'slow',i})
    if(i>0){
      const p=box(mixture,ruby,.269,.269,.074,x,0,.213)
      p.rotation.z=Math.PI/4
      spots.push({p,role:'fast',i})
    }
  }
  for(const {p,role,i} of spots)p.name=role+i
  box(ratio,dark,.39,4.43,.21,2.21,.046,.015)
  for(let n=0;n<=8;n++)box(ratio,n%4?ivory:brass,n%4?.365:.629,.052,.087,2.136,base+unit*n,.149)
  const gauge=box(ratio,cyan,.151,.12,.081,2.435,0,.174)
  w.motion.push(t=>{
    const s=state(t)
    line.position.y=gauge.position.y=base+unit*s.front
    region.scale.y=Math.max(.0001,unit*s.front)
    region.position.y=base+unit*s.front/2
    seed.visible=s.front<.4
    for(const {p,role,i} of spots){
      p.position.y=base+unit*s[role]
      p.visible=i!==1||!seed.visible
    }
  })
  w.update()
  return w
}
