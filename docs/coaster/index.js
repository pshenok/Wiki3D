import {box,group,path,bar,bead} from '../lib/forms.js'
import {steel,brass,dark,cyl} from '../gears/parts.js'
import {blue,red,ivory,cyan} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

const a=1.11,k=.87,interval=1.15,omega=Math.PI/(4*interval)
// Distance along this track from the bottom is 4a sin(angle).
// Height is distance squared divided by 8a. Gravity gives harmonic motion.
function track(q){
  const angle=Math.asin(q)
  return {x:a*(2*angle+Math.sin(2*angle)),h:2*a*q*q,angle}
}
export function state(t){
  const phi=omega*t,point=track(-k*Math.cos(phi)),speed=4*a*k*omega*Math.sin(phi)
  const gravity=4*a*omega**2
  return {...point,speed,gravity,potential:gravity*point.h,kinetic:.5*speed**2}
}

export function create(){
  const w=exhibit([0,.117,0,7.81,4.8,.09,.25])
  w.interval=interval
  const rise=w.detail('rise',[-3.27,2.21,-.36],[0,.51,0,7.86,4.12,.05,.18])
  const car=w.detail('car',[0,0,.25],[0,.4,0,3.69,2.19,.19,.34])
  const strip=w.detail('strip',[1.97,-1.43,0],[0,-1.35,0,5.66,.95,.03,.17])
  const y=-.128,mark=y+track(k).h
  for(const sign of [-1,1]){
    const x=sign*3.27
    box(rise,dark,.46,.128,1.07,x,-.906,0)
    bar(rise,steel,.059,[x,-.89,-.36],[x,mark+.68,-.36])
    box(rise,brass,.39,.145,.124,x+sign*.157,mark+.626,-.36)
    box(rise,ivory,.42,.049,.28,x,mark,-.26)
  }
  for(let j=-6;j<=6;j++)box(rise,ivory,.252,.03,.048,.449*j,mark,-.25)
  for(const z of [-.3,.3])path(rise,steel,u=>{
    const p=track((u*2-1)*.955)
    return [p.x,y+p.h,z]
  },.056,90)
  for(let i=-13;i<=13;i++){
    const {x,h,angle}=track(.935*i/13)
    const tie=box(rise,cyan,.087,.084,.854,x,y+h-.067,0)
    tie.rotation.z=angle
    if(i%3===0)bar(rise,dark,.076,[x,-.808,-.22],[x,y+h-.07,-.22])
  }
  box(rise,dark,6.53,.147,.81,0,-.832,0)
  const cart=group(car)
  cart.name='axle'
  box(cart,red,.764,.25,.68,0,.316,0)
  box(cart,dark,.674,.091,.638,0,.48,0)
  for(const z of [-.39,.39]){
    cyl(cart,dark,.18,.119,0,0,z,22)
    cyl(cart,brass,.114,.141,0,0,z,20)
    box(cart,red,.198,.216,.076,0,.174,z)
  }
  box(strip,dark,5.43,.571,.37,0,-1.49,-.04)
  const height=box(strip,blue,1,.309,.27,0,-1.49,.121)
  const motion=box(strip,brass,1,.309,.27,0,-1.49,.121)
  height.name='height'
  motion.name='motion'
  for(let i=-2;i<=2;i++)box(strip,ivory,.04,.13,.09,1.265*i,-1.268,.228)
  w.motion.push(t=>{
    const s=state(t),amount=s.kinetic/(s.kinetic+s.potential)
    cart.position.set(s.x,s.h+y,0)
    cart.rotation.z=s.angle
    car.userData.anchor=[s.x,s.h+y-.111,.452]
    for(const [part,f,start] of [[height,1-amount,-2.53],[motion,amount,2.53-amount*5.06]]){
      part.visible=f>1e-9
      part.scale.x=Math.max(f*5.06,1e-8)
      part.position.x=start+f*2.53
    }
  })
  const fixed=w.view
  w.view=(key,aspect)=>{
    const v=fixed(key,aspect)
    if(key==='car')v.center=[cart.position.x,cart.position.y+.17,0]
    return v
  }
  w.update()
  return w
}
