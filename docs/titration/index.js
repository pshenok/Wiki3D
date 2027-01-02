import {box,bead,bar,frosted,sky} from '../lib/forms.js'
import {cyl,trim,steel,brass,dark} from '../gears/parts.js'
import {red,blue,cyan,ivory,arrow} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

const interval=1.85
// Millimoles divided by milliliters give moles per liter.
export function state(t){
  const q=t/interval
  const dose=Math.min(6,(Math.abs(q-Math.round(q))<1e-10?Math.round(q):q)%7)
  const volume=20+5*dose
  const excess=4-dose,net=.05*excess/volume
  // Solve h - Kw/h = net. Use the larger root for the ion in excess.
  const major=(Math.abs(net)+Math.hypot(net,2e-7))/2
  const h=net>=0?major:1e-14/major
  return {dose,volume,excess,h,ph:-Math.log10(h)}
}
export function create(){
  const w=exhibit([0,.06,0,5.94,5.91,.078,.11])
  w.interval=interval
  const dose=w.detail('dose',[-1.14,2.66,.01],[-1.21,1.35,0,2.6,3.24,.124,.11])
  const sample=w.detail('sample',[-2.21,-2.39,.14],[-1.14,-1.38,0,3.16,2.76,.11,.27])
  const meter=w.detail('meter',[1.98,2.19,.08],[1.71,0,0,2.07,4.99,0,.055])
  const glass=frosted(sky,.137),x=-1.14
  cyl(dose,glass,.265,2.28,x,1.537,0,32,'y')
  for(const y of [.397,2.677])trim(dose,steel,.26,.031,x,y,0).rotation.x=Math.PI/2
  for(let j=0;j<=6;j++)box(dose,ivory,.263,.029,.064,x-.324,2.48-j*.344,.187)
  const liquid=cyl(dose,blue,.231,1,x,0,0,32,'y')
  liquid.name='column'
  cyl(dose,steel,.095,.258,x,.215,0,18,'y')
  cyl(dose,brass,.104,.679,x,.284,0,18,'x')
  bar(dose,steel,.062,[-2.114,-2.36,-.234],[-2.114,2.31,-.234])
  bar(dose,dark,.065,[-2.114,1.924,-.234],[x,1.924,-.234])
  const drop=bead(dose,cyan,.081,x,0,0,14)
  box(sample,dark,2.624,.185,2.052,x,-2.402,0)
  cyl(sample,glass,1.008,1.975,x,-1.318,0,44,'y')
  for(const y of [-2.284,-.33])trim(sample,steel,1,.038,x,y,0).rotation.x=Math.PI/2
  const pool=cyl(sample,frosted(0x48c3eb,.18),.966,1,x,0,0,40,'y')
  const chips=Array.from({length:4},(_,i)=>{
    const ball=bead(sample,red,.168,x+(i-1.5)*.39,-1.973,.157,16)
    ball.name='unit'+i
    return ball
  })
  box(meter,dark,.856,4.71,.232,1.908,0,0)
  for(let i=0;i<=14;i++){
    box(meter,i===7?ivory:i<7?red:blue,i===7?1.09:i%2?.474:.699,.105,.104,
      1.897,(i-7)*.303,.164)
  }
  const indicator=arrow(meter,brass,.734,.089)
  indicator.rotation.z=-Math.PI/2
  indicator.name='pointer'
  w.motion.push((t,id)=>{
    const s=state(t),level=2.48-s.dose*.344,h=s.volume*.033
    meter.visible=!id||id==='meter'
    dose.visible=!id||id==='dose'
    sample.visible=!id||id==='sample'
    liquid.position.y=(level+.41)/2
    liquid.scale.y=level-.41
    pool.position.y=-2.26+h/2
    pool.scale.y=h
    const f=s.dose*4%1
    drop.visible=!id&&s.dose>0&&s.dose<6&&f>.01
    drop.position.y=.047-f*f*(2.307-h)
    for(const [i,ball] of chips.entries()){
      const fraction=Math.max(0,Math.min(1,Math.abs(s.excess)-i))
      ball.visible=fraction>1e-6
      ball.scale.setScalar(Math.cbrt(Math.max(fraction,1e-6)))
      ball.material=s.excess>=0?red:blue
    }
    indicator.position.set(.583,(s.ph-7)*.303,.213)
  })
  w.update()
  return w
}
