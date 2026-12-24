import {exhibit} from '../lib/exhibit.js'
import {metal} from '../lib/forms.js'
import {group,box,bar,bead,cyl,tau,light,dark,charcoal,steel,brass} from '../gears/parts.js'
const {sin,cos}=Math
const red=metal(0xd6492b),glass=metal(0x153854),cream=metal(0xffdfa1),maroon=metal(0x8c3020),wood=metal(0x925535),black=metal(0x192332)
function cabin(p,x,y,length,beam){
  box(p,light,length,.66,beam,x,y,0)
  box(p,dark,length+.136,.088,beam+.129,x,y+.346,0)
  for(const s of [-1,1]){
    for(let i=-1;i<=1;i++)box(p,glass,.257*length,.292,.034,x+length*.304*i,y+.088,s*beam*.5)
    for(let j=-2;j<=2;j++)box(p,glass,.045,.292,.152*beam,x+s*length*.5,y+.088,j*beam*.19)
  }
}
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
  const w=exhibit([0,1.12,0,9.88,5.87,0.64,0.308])
  const a=w.detail('body',[0,1.68,1.03],[0,1.68,1.03,5.74,4.7642,0.46,0.32])
  const b=w.detail('cupola',[-0.91,3.17,0.59],[-0.91,3.17,0.59,3.57,2.9631,0.46,0.32])
  const c=w.detail('step',[2.95,1.14,0.83],[2.95,1.14,0.83,4.27,3.5441,0.46,0.32])

  rail(w,a,[-2.56,-1.68,1.68,2.56])
  box(a,dark,6.97,.246,2.33,0,.61,0)
  box(a,red,5.23,1.777,2.26,0,1.586,0)
  box(a,black,5.52,.139,2.51,0,2.52,0)
  for(const s of [-1,1]){
    for(let j=-2;j<=2;j++)box(a,glass,.537,.661,.046,j*1.023,1.79,s*1.14)
    box(a,cream,5.226,.111,.033,0,1.185,s*1.14)
    box(a,maroon,.079,1.66,.808,2.623*s,1.561,0)
    for(let j=-1;j<=1;j++)bar(c,brass,.039,[s*3.417,.751,.861*j],[s*3.417,1.593,.861*j])
    bar(c,brass,.049,[s*3.417,1.593,-1.068],[s*3.417,1.593,1.068])
    for(let z of [-1,1])for(let j=0;j<3;j++)box(c,steel,.664,.068,.221,s*3.071,.71-j*.257,z*(1.031+j*.086))
  }
  cabin(b,-.91,2.952,1.58,1.987)
  return w
}
