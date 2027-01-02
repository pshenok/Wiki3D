import {T,mesh,box,bead,bar,metal,frosted} from '../lib/forms.js'
import {brass,steel,light,dark,cyl,trim} from '../gears/parts.js'
import {exhibit} from '../lib/exhibit.js'
import {arrow,ivory,cyan} from '../lib/kinetics.js'

// NASA Glenn's troposphere fit, divided by its value at sea level.
export function state(t){
  const altitude=2750*(1-Math.cos(Math.PI*t/5))
  const pressure=(1-.00649*altitude/288.14)**5.256
  return {altitude,pressure,mm:760*pressure}
}

export function create(){
  const w=exhibit([.04,0,0,4.6,4.4,.17,.16])
  w.interval=5
  const air=w.detail('air',[1.78,-.54,0],[0,-.16,0,4.4,4.1,.19,.23])
  const column=w.detail('column',[-1.42,.07,0],[-.95,-.08,0,2.6,4.3,.14,.1])
  const gap=w.detail('gap',[-.88,1.99,0],[-.88,1.03,0,1.85,2.52,.21,.08])
  const x=-.88,y=-1.58,h=3.04
  const glass=frosted(0xb6e9ff,.2)
  cyl(column,dark,1.14,.2,x,y-.33,0,48,'y')
  cyl(column,steel,1.05,.24,x,y-.12,0,48,'y')
  trim(column,brass,1.07,.046,x,y,0).rotation.x=Math.PI/2
  // The moving column is measured from the exposed pool, not the base.
  const liquid=cyl(column,light,.204,1,x,0,0,32,'y')
  liquid.name='mercury'
  const rim=trim(column,brass,.213,.028,x,0,0)
  rim.rotation.x=Math.PI/2
  mesh(w.root,glass,new T.CylinderGeometry(.245,.245,3.56,36,1,true),x,y+1.78,0)
  cyl(gap,brass,.285,.12,x,y+3.56,0,36,'y')
  cyl(gap,dark,.23,.09,x,y+3.66,0,36,'y')
  bar(column,dark,.054,[x-.4,y,0],[x-.4,y+h+.12,0])
  for(let i=0;i<=4;i++)box(column,ivory,.23,.04,.07,x-.4,y+h*i/4,.06)

  const arrows=[-.74,.71].map(dx=>{
    const a=arrow(air,cyan,1,.061)
    a.rotation.z=Math.PI
    a.position.x=x+dx
    return a
  })
  // A cut block of mountain with a snow cap and a pin on its near slope.
  cyl(air,dark,1.15,.18,1.21,y-.28,-.18,8,'y')
  cyl(air,metal(0x35858a),1.08,2.55,1.21,y+1.08,-.18,8,'y',.32)
  cyl(air,ivory,.32,1.05,1.21,y+2.88,-.18,8,'y',.016)
  const pin=bead(air,brass,.145,0,0,0,24)
  w.motion.push(t=>{
    const {altitude,pressure,mm}=state(t),f=altitude/5500
    pin.position.set(1.21,y+f*3.38,.94-.99*f)
    liquid.scale.y=h*mm/760
    liquid.position.y=y+liquid.scale.y/2
    rim.position.y=y+liquid.scale.y
    for(const a of arrows){
      a.scale.y=pressure
      a.position.y=y+.08+pressure
    }
  })
  w.update()
  return w
}
