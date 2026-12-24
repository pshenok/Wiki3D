import {collection,bead,bar,metal,tau} from '../lib/forms.js'
const {sin,cos}=Math
const carbon=metal(0x487099),hydrogen=metal(0xf5faff),bond=metal(0x94bbcf)
export function create(){
  return collection([['staggered',1],['eclipsed',0],['rotation',2]],(g,mode)=>{
    bar(g,bond,.09,[0,0,-.66],[0,0,.66])
    const rear=[]
    for(const s of [-1,1]){
      const c=[0,0,s*.66]
      bead(g,carbon,.28,...c,24)
      for(let j=0;j<3;j++){
        const a=tau*j/3,h=[.86*sin(a),.86*cos(a),s*.964]
        const arm=bar(g,s>0?metal(0xffb239):metal(0x14cbbd),.063,c,h)
        const ball=bead(g,hydrogen,.175,...h,20)
        if(s<0)rear.push([arm,ball,arm.position.clone(),ball.position.clone(),arm.quaternion.clone()])
      }
    }
    return t=>{
      const angle=mode===2?t*.84:mode*tau/6
      const axis=g.position.clone().set(0,0,1)
      for(const [arm,h,p,q,r] of rear){
        arm.position.copy(p).applyAxisAngle(axis,angle)
        h.position.copy(q).applyAxisAngle(axis,angle)
        arm.quaternion.setFromAxisAngle(axis,angle).multiply(r)
      }
      g.rotation.y=.4+.4*sin(t*.72)
    }
  },3.09)
}
