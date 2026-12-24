import {group,box,cyl,bar,trim,annulus,brass,copper,teal,steel,light,dark,tau} from '../gears/parts.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos}=Math
export function create(){
  const w=exhibit([0,0,0,9.84,4.99,.33,.28])
  const wheel=w.detail('crank',[-1,-.57,-.39],[0,0,-.45,4.71,4.24,-.43,.29])
  const pin=w.detail('pin',[0,0,.59],[0,0,.2,4,3.93,.33,.26])
  const slot=w.detail('yoke',[0,1.61,.17],[0,0,.05,4.94,4.51,.17,.25])
  const guide=w.detail('guides',[2.34,.04,.12],[2.49,-.49,.11,3.54,3.14,.68,.29])
  const base=w.root,r=1.17
  box(base,dark,6.61,.25,1.97,0,-2,-.34)
  cyl(wheel,steel,.21,1.39,0,0,-1.11)
  const ring=group(wheel,null,0,0,-.55)
  annulus(ring,teal,1.08,1.52,.34)
  trim(ring,light,1.47,.043,0,0,.16)
  cyl(ring,dark,.49,.4)
  for(let i=0;i<6;i++){
    const a=tau*i/6
    bar(ring,teal,.114,[0,0,0],[1.19*cos(a),1.19*sin(a),0])
    cyl(ring,steel,.053,.046,1.38*cos(a),1.38*sin(a),.19,6)
  }
  box(ring,copper,1.4,.34,.123,.61,0,.242)
  cyl(ring,light,.184,.13,0,0,.35,6)
  cyl(pin,steel,.126,.89,0,0,.125)
  cyl(pin,brass,.251,.399,0,0,.145)
  cyl(pin,copper,.28,.095,0,0,.414)
  cyl(pin,light,.141,.12,0,0,.505,6)
  for(const s of [-1,1]){
    box(slot,brass,.19,3,.35,s*.348,0,.14)
    box(slot,brass,.885,.214,.35,0,s*1.6,.14)
    cyl(slot,steel,.153,3.35,s*2.11,0,.14,32,'x')
    cyl(slot,copper,.232,.126,s*3.758,0,.14,32,'x')
    for(const d of [-1,1])cyl(slot,light,.046,.047,s*.337,d*1.6,.34,6)
    const post=group(guide,null,s*2.18,0,.14)
    box(post,steel,.424,1.82,.38,0,-.977,0)
    box(post,teal,.854,.13,.99,0,-1.816,0)
    cyl(post,teal,.374,.553,0,0,0,40,'x')
    for(const j of [-1,1])cyl(post,brass,.271,.074,j*.31,0,0,40,'x')
  }
  w.motion.push(t=>{
    const a=1.33*t
    ring.rotation.z=a
    pin.position.set(r*cos(a),r*sin(a),0)
    slot.position.x=pin.position.x
  })
  return w
}
