import {box,bead} from '../lib/forms.js'
import {exhibit} from '../lib/exhibit.js'
import {steel,dark,brass,trim} from '../gears/parts.js'
import {blue,cyan,ivory} from '../lib/kinetics.js'
const {PI,sin,cos,sqrt}=Math
export const interval=mass=>sqrt(mass)*.65
export function create(){
  const w=exhibit([0,0,0,8.8,5.68,.27,.28])
  const port=w.detail('port',[0,1.16,.79],[0,0,0,4.81,5.72,.91,.36])
  for(const [k,key] of ['light','heavy'].entries()){
    const y=1.24-2.48*k,m=k?brass:cyan
    const g=w.detail(key,[-1.85,y,.4],[0,y,0,8.48,3.14,.28,.24])
    box(g,dark,7.6,.13,2.02,0,y-1,0)
    box(g,steel,.11,1.99,1.98,-3.75,y,0)
    for(const s of [-1,1]){
      box(port,blue,.16,.803,2,0,y+.6*s,0)
      box(port,blue,.16,.4,.803,0,y,.6*s)
    }
    trim(port,ivory,.2,.046,.111,y,0).rotation.y=PI/2
    const period=interval(k?4:1)
    for(let j=0;j<24;j++){
      const p=bead(g,m,.112,0,0,0,12)
      w.motion.push(t=>{
        const a=1.5*t/period+j*2.39
        p.position.set(-1.94+1.46*sin(a),y+.79*sin(a*1.23+j),.82*cos(a*.67-j))
      })
    }
    for(let j=0;j<5;j++){
      const p=bead(g,m,.122)
      w.motion.push(t=>{
        const age=(t+j*period)%(5*period)
        const x=(age-period*.5)*(k?1.54:1.98)
        p.visible=x<3.69
        p.position.set(x,y+.13*x*sin(j*3.7),.13*x*cos(j*3.7))
      })
    }
  }
  return w
}
