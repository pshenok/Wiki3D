import {exhibit} from '../lib/exhibit.js'
import {T} from '../lib/forms.js'
import {box,cyl,plate,steel,dark,teal,brass} from '../gears/parts.js'
const {sin,cos,PI,abs,min,max}=Math
export function create(){
  const w=exhibit([0,-0.41,0,9.36,6.53,0.37,0.43])
  const a=w.detail('blank',[0,.81,.87],[0,.81,.87,5.9,5.9,0.51,0.38])
  const b=w.detail('grips',[3.53,0,0],[3.53,0,0,3.53,3.53,0.51,0.38])
  const c=w.detail('form',[0,-.73,.75],[0,-.73,.75,4.6,4.6,0.51,0.38])
  // Two tangent legs meet the circular arc where the sheet touches the form.
  const r=2.64,half=3.64
  const contour=new T.Shape()
  contour.absarc(0,0,r,PI/6,5*PI/6,false)
  contour.closePath()
  plate(c,teal,contour,2.53,0,0,0,.006)
  box(c,steel,2.19,2.21,1.63,0,.271,0)
  for(const s of [-1,1]){
    for(let side of [-1,1])box(b,dark,.8,.31,2.7,half*s,.217*side,0)
    for(let z of [-.85,0,.85])cyl(b,steel,.124,.94,half*s,0,z,6,'y')
  }
  const slices=Array.from({length:72},()=>box(a,brass,.113,.091,2.14))
  w.motion.push(t=>{
    const angle=.27*(1-cos(t*1.53))
    const rise=half*abs(sin(angle))/cos(angle)-r/cos(angle)
    c.position.y=rise-.05
    slices.forEach((d,i)=>{
      const x=half*((i+.5)/36-1)
      const theta=max(-angle,min(angle,Math.asin(max(-1,min(1,x/r)))))
      d.rotation.z=-theta
      d.position.set(x,rise+r/cos(theta)-x*sin(theta)/cos(theta),0)
      d.scale.x=1/cos(theta)
    })
    a.userData.anchor=[0,rise+r,1]
    c.userData.anchor=[0,rise+2.12,1.08]
  })
  return w
}
