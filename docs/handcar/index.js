import {exhibit} from '../lib/exhibit.js'
import {metal} from '../lib/forms.js'
import {group,box,bar,bead,trim,cyl,tau,dark,charcoal,steel,brass} from '../gears/parts.js'
const {sin,cos}=Math
const red=metal(0xd6492b),wood=metal(0x925535),black=metal(0x192332)
function rail(w,p,axles,y=0){
  for(const s of [-1,1])box(p,steel,8.44,.134,.132,0,y-.55,s*.881)
  for(let i=-6;i<=6;i++)box(p,wood,.221,.114,2.82,i*.648,y-.67,0)
  for(const x of axles){
    cyl(p,dark,.105,2.11,x,y,0)
    for(const s of [-1,1]){
      const wheel=group(p,null,x,y,s*.88)
      cyl(wheel,steel,.489,.211)
      cyl(wheel,dark,.531,.045,0,0,-s*.124)
      cyl(wheel,charcoal,.37,.234)
      cyl(wheel,brass,.127,.259)
      for(let i=0;i<6;i++)bead(wheel,steel,.041,.284*cos(i*tau/6),.284*sin(i*tau/6),s*.111,8)
      w.motion.push(t=>wheel.rotation.z=-t*1.6)
    }
  }
}
export function create(){
  const w=exhibit([0,0.81,0,9.5,5.75,0.471,0.422])
  const a=w.detail('platform',[0,0.624,0.721],[0,0.624,0.721,5.97,4.9551,0.46,0.32])
  const b=w.detail('handle',[0,2.43,0.529],[0,2.43,0.529,4.7,3.901,0.46,0.32])
  const c=w.detail('drive',[0.61,1.35,0.56],[0.61,1.35,0.56,3.49,2.8967,0.46,0.32])

  rail(w,a,[-1.46,1.46])
  for(let i=-6;i<=6;i++)box(a,wood,.334,.181,2.447,i*.35,.558,0)
  for(const z of [-.341,.341]){
    for(const x of [-.768,.768])bar(b,red,.111,[x,.65,z],[0,2.43,z])
  }
  const lever=group(b,null,0,2.43,0)
  box(lever,red,3.29,.158,.376,0,0,0)
  for(const s of [-1,1])cyl(lever,dark,.103,1.93,s*1.53,0,0)
  const crank=group(c,null,.765,.967,.562)
  box(c,dark,.129,.417,1.199,.765,.78,0)
  trim(crank,black,.353,.052)
  for(let i=0;i<6;i++)bar(crank,steel,.051,[0,0,0],[.353*cos(i*tau/6),.353*sin(i*tau/6),0])
  cyl(crank,brass,.071,.173,.312,0,.09)
  const rod=bar(c,steel,.054,[0,-.5,0],[0,.5,0])
  w.motion.push(t=>{
    const u=t*2.39
    crank.rotation.z=u
    const x=.765+.312*cos(u),y=.967+.312*sin(u)
    // Close the four-bar loop with a fixed-length pushrod.
    const d=Math.hypot(x,y-2.43)
    const q=Math.atan2(y-2.43,x)+Math.acos((.77**2+d*d-1.463**2)/(2*.77*d))
    lever.rotation.z=q
    const X=.77*cos(q),Y=2.43+.77*sin(q)
    rod.position.set((x+X)/2,(Y+y)/2,.652)
    rod.scale.y=Math.hypot(X-x,Y-y)
    rod.rotation.z=Math.atan2(x-X,Y-y)
  })
  cyl(lever,brass,.078,1.31,.77,0,0)
  return w
}
