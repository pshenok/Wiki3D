import {box,bead,frosted,sky} from '../lib/forms.js'
import {cyl,steel,dark,brass,trim} from '../gears/parts.js'
import {red,blue,cyan,ivory,arrow} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

const interval=1.44
const location=u=>u<.6?-2.778+u*3.817:-.488+(u-.6)*6.06
// Three illustrative mean coefficients in K/bar across an equal pressure drop.
// The smooth sweep connects the two measured states.
export function state(t){
  const q=t/interval%4
  const phase=.09+.28*Math.min(3.16,q)
  const x=location(phase)
  const f=Math.max(0,Math.min(1,(x+.783)/.59))
  const dp=-2*f*f*(3-2*f)
  const changes=[.5,0,-.5].map(mu=>mu*dp)
  return {phase,x,dp,changes}
}
export function create(){
  const w=exhibit([0,0,0,7.16,5.59,.093,.114])
  w.interval=interval
  const glass=frosted(sky,.14)
  for(const [i,key] of ['cool','ideal','warm'].entries()){
    const y=(1-i)*1.84,out=[blue,cyan,red][i]
    const p=w.detail(key,[-2.86,y+(i===2?-.395:.408),0],[0,y,0,7.09,2.43,.097,.22])
    cyl(p,glass,.398,4.81,-.428,y,0,32,'x')
    for(const x of [-2.84,1.975]){
      trim(p,steel,.41,.063,x,y,0).rotation.y=Math.PI/2
    }
    for(const x of [-.656,-.313]){
      cyl(p,brass,.526,.119,x,y,0,30,'x')
    }
    cyl(p,dark,.459,.27,-.487,y,0,32,'x')
    for(const d of [-1,0,1])box(p,brass,.28,.05,.044,-.49,y+d*.214,.417)
    const flow=arrow(p,ivory,.463,.055)
    flow.position.set(-3.369,y,0)
    flow.rotation.z=-Math.PI/2
    const beads=Array.from({length:8},()=>bead(p,cyan,.109,0,y,.11,12))
    beads[0].name='marked'
    const ring=trim(p,ivory,.242,.051,0,y,.349,28)
    ring.name='sample'
    box(p,dark,.685,1.42,.211,2.766,y,0)
    for(const d of [-1,0,1])box(p,d?steel:ivory,d?.381:.591,.041,.081,2.82,y+d*.49,.118)
    const dot=bead(p,cyan,.134,2.573,y,.176,18)
    dot.name='reading'
    w.motion.push((t,id)=>{
      p.visible=!id||id===key
      const s=state(t)
      ring.position.x=s.x
      dot.position.y=y+.49*s.changes[i]
      dot.material=Math.abs(s.changes[i])>.02?out:cyan
      beads.forEach((b,j)=>{
        const phase=(s.phase+j/8)%1
        b.position.x=location(phase)
        b.position.y=y+.077*Math.sin(10*phase+j)
        if(!j)ring.position.y=b.position.y
        b.material=b.position.x<-.49?cyan:out
      })
    })
  }
  w.update()
  return w
}
