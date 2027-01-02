import {box,bead,group,path,frosted,sky,aqua} from '../lib/forms.js'
import {brass,steel,dark,cyl,trim} from '../gears/parts.js'
import {exhibit} from '../lib/exhibit.js'
const radius=1.18,leg=2.05,arc=Math.PI*radius,length=2*leg+arc
const floor=-1.72,low=-1.44

// Two equal tanks. With speed proportional to sqrt(head), the square
// root of the level difference falls linearly until the surfaces meet.
export function state(t){
  const f=Math.max(0,1-t%9/7),drop=.86*f*f
  return {left:1.6+drop,right:1.6-drop,distance:7*(1-f*f)}
}
function route(s){
  if(s<leg)return [-radius,low+s,0]
  if(s>=leg+arc)return [radius,low+length-s,0]
  const a=(s-leg)/radius
  return [-radius*Math.cos(a),low+leg+radius*Math.sin(a),0]
}

export function create(){
  const w=exhibit([0,0,0,4.87,4.4,.2,.21])
  w.interval=3.5
  w.nextStep=t=>t<3.5?3.5:t<7?7:0
  const levels=w.detail('levels',[-2.05,.83,0],[0,0,0,4.8,4.29,.14,.23])
  const crest=w.detail('crest',[0,1.9,0],[0,1.07,0,3.33,2.44,.1,.14])
  const tube=w.detail('tube',[1.18,-1.4,0],[0,-.96,0,3.79,2.29,.22,.14])
  const water=frosted(sky,.36),top=frosted(aqua,.83)
  function tank(x){
    box(levels,dark,2,.16,1.42,x,floor-.08,0)
    for(const z of [-.64,.64]){
      for(const u of [-.93,.93])box(levels,steel,.048,2.74,.048,x+u,floor+1.37,z)
      box(levels,steel,1.91,.05,.05,x,1.02,z)
    }
    for(const u of [-.93,.93])box(levels,steel,.05,.05,1.33,x+u,1.02,0)
    const liquid=box(w.root,water,1.85,1,1.27,x,0,0)
    liquid.name=x<0?'left':'right'
    const surface=group(levels,null,x,0,0)
    box(surface,top,1.85,.022,1.27,0,0,0)
    box(surface,brass,1.85,.042,.045,0,0,.64)
    return h=>{
      liquid.scale.y=h
      liquid.position.y=floor+h/2
      surface.position.y=floor+h
    }
  }
  const left=tank(-radius),right=tank(radius)
  const glass=frosted(0x79dbff,.37)
  path(crest,glass,u=>route(leg+arc*u),.142,48)
  for(const x of [-radius,radius]){
    cyl(tube,glass,.142,leg,x,low+leg/2,0,24,'y')
    for(const y of [low,low+leg])trim(tube,steel,.152,.027,x,y).rotation.x=Math.PI/2
  }
  const beads=Array.from({length:21},()=>bead(w.root,brass,.079,0,0,0,12))
  w.motion.push(t=>{
    const s=state(t)
    left(s.left)
    right(s.right)
    beads.forEach((b,i)=>b.position.set(...route((i*length/beads.length+s.distance)%length)))
  })
  w.update()
  return w
}
