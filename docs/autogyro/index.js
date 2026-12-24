import {exhibit} from '../lib/exhibit.js'
import {plate,bead,box,group,bar,paint,cyl,steel,light,dark,charcoal,brass,tau} from '../gears/parts.js'
import {T} from '../lib/forms.js'
function profile(p,m,d,xy,z=0){
  const outline=new T.Shape(xy.map(([x,y])=>new T.Vector2(x,y)))
  return plate(p,m,outline,d,0,0,z,.012)
}
function propeller(parent,x,y,z,r,material,count=2){
  const hub=group(parent,null,x,y,z)
  cyl(hub,steel,.117*r,.21*r,0,0,0,24,'x')
  for(let i=0;i<count;i++){
    const blade=group(hub)
    blade.rotation.x=i*tau/count
    bead(blade,material,r*.53,0,.47*r,0).scale.set(.068,1,.174)
    box(blade,brass,.054*r,.062*r,.12*r,0,.94*r,0)
  }
  return hub
}
export function create(){
  const w=exhibit([0,0.435,0,8.33,6.345,0.704,0.306])
  const orange=paint(0xff6739),glass=paint(0x315a77)
  const rotor=w.detail('rotor',[0,1.828,0],[0,1.821,0,8.242,6.187,.721,.666])
  const engine=w.detail('drive',[-.732,.111,.16],[-.621,.081,0,3.665,3.616,-2.045,.206])
  const fuselage=w.detail('body',[1.133,-.33,.514],[.03,-.627,0,6.471,3.527,.28,.244])
  bead(fuselage,orange,1,.91,-.341,0,32).scale.set(1.284,.582,.609)
  bead(fuselage,glass,1,.668,-.113,0,32).scale.set(.882,.853,.533)
  bar(fuselage,light,.066,[.866,.631,0],[1.726,-.184,0])
  bar(fuselage,steel,.077,[.613,-.704,0],[-2.693,-.818,0])
  box(fuselage,light,.648,.075,2.223,-2.361,-.791,0)
  for(const s of [-1,1]){
    profile(fuselage,orange,.097,[[-2.924,-1.145],[-2.296,-1.105],[-2.065,-.708],[-2.52,.596],[-2.929,.589]],1.021*s)
    box(fuselage,light,.584,.074,.111,-2.633,.091,1.021*s)
    bar(fuselage,dark,.051,[.512,-.631,.29*s],[.051,-1.27,1.083*s])
  }
  bar(fuselage,steel,.049,[1.551,-.642,0],[1.769,-1.326,0])
  for(const [x,y,z,r] of [[1.769,-1.326,0,.196],[.051,-1.27,1.083,.252],[.051,-1.27,-1.083,.252]]){
    cyl(fuselage,charcoal,r,.184,x,y,z)
    cyl(fuselage,steel,r*.51,.201,x,y,z)
  }
  box(engine,dark,.573,.53,.707,-.343,.098,0)
  for(let i=0;i<5;i++)box(engine,steel,.056,.582,.762,-.569+i*.106,.098,0)
  const prop=propeller(engine,-.812,.129,0,.967,brass,3)
  bar(rotor,steel,.092,[.012,-.622,0],[0,1.816,0])
  for(const s of [-1,1])bar(rotor,dark,.038,[.453,-.426,.472*s],[0,1.427,0])
  const head=group(rotor,null,0,1.816,0)
  head.rotation.z=.117
  const blades=group(head)
  cyl(blades,orange,.219,.168,0,0,0,20,'y')
  for(const s of [-1,1]){
    box(blades,steel,3.548,.062,.297,1.83*s,0,0)
    box(blades,orange,.24,.071,.3,3.55*s,0,0)
    box(blades,dark,.104,.063,.302,3.27*s,0,0)
  }
  w.motion.push(t=>{
    blades.rotation.y=2.222*t-.69
    prop.rotation.x=-6*t
  })
  return w
}
