import {model,bead,bar,metal,ink,aqua,gold,coral,tau} from '../lib/forms.js'
import {arrow} from '../lib/kinetics.js'
import {waveTube} from '../lib/wave-tube.js'

const span=3.6,height=1.19,frequency=.16,steps=8,segments=160
export function create(){
  const {root,targets,part}=model()
  const line=part('wave'),amp=part('amplitude'),period=part('wavelength'),marker=part('particle')
  const wave=waveTube(line,metal(aqua),9,.065,segments,height)
  wave.tube.name='string'
  const dot=bead(marker,metal(coral),.18,0,0,0,18)
  dot.name='bead'
  const bright=ink(gold),ivory=ink(0xffedd1),guide=ink(0x809db7)
  bar(root,guide,.012,[-4.6,0,-.14],[4.6,0,-.14],6)
  bar(marker,guide,.016,[0,-height,-.12],[0,height,-.12],6)
  const direction=arrow(line,ivory,1.65,.045)
  direction.rotation.z=-Math.PI/2
  direction.position.set(-.825,1.77,0)
  const ruler=(p,m,a,b)=>{
    bar(p,m,.032,a,b,8)
    for(const v of [a,b])bead(p,m,.079,...v,10)
  }
  ruler(amp,bright,[0,0,.12],[0,height,.12])
  ruler(period,ivory,[0,1.73,0],[span,1.73,0])
  for(const x of [0,span])bar(period,ivory,.017,[x,height,0],[x,1.73,0],6)
  // The bracket moves by one division on each step.
  for(let i=1;i<steps;i++){
    const x=i*span/steps
    bar(period,ivory,.016,[x,1.73,0],[x,1.61,0],6)
  }
  amp.userData.anchor=[0,height/2,.12]
  period.userData.anchor=[span/2,1.73,0]
  let last
  function update(t=0,id=''){
    amp.visible=!id||id==='amplitude'
    period.visible=!id||id==='wavelength'
    marker.visible=!id||id==='wave'||id==='particle'
    direction.visible=id==='wave'
    if(last===t)return
    last=t
    const phi=(t*frequency+.25)%1
    // Choose adjacent crests on either side of the center. This keeps
    // both ends of the ruler clear of the phone zoom controls.
    const crest=span*((phi+.25)%1-1)
    for(const ring of wave.rings){
      const angle=tau*(ring.x/span-phi)
      ring.y=height*Math.sin(angle)
      ring.slope=height*tau/span*Math.cos(angle)
    }
    wave.bend()
    amp.position.x=period.position.x=crest
    dot.position.y=wave.rings[segments/2].y
    marker.userData.anchor[1]=dot.position.y
    const sample=wave.rings[Math.round(segments*5/6)]
    line.userData.anchor[0]=sample.x
    line.userData.anchor[1]=sample.y
  }
  function view(id,aspect=1){
    return {center:[id?.18:0,.25,0],span:10.56/Math.min(2,Math.max(1,aspect)),yaw:0,pitch:0}
  }
  update()
  return {root,targets,update,view,interval:1/(steps*frequency)}
}
