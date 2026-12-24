import {group,bar,bead,collection} from '../lib/forms.js'
import {steel,brass} from '../gears/parts.js'
import {red,blue,cyan,ivory} from '../lib/kinetics.js'
const {sin,cos,sqrt}=Math
export function create(){
  return collection([['dispersion',0],['dipole',1],['hydrogen',2]],(g,k)=>{
    if(!k){
      const clouds=[]
      for(const x of [-.717,.717]){
        bead(g,brass,.215,x,0,0)
        const cloud=group(g,null,x,0,0)
        clouds.push(cloud)
        for(let i=0;i<66;i++){
          const a=i*2.4,h=(i-32.5)/33,r=.56*sqrt(1-h*h)
          bead(cloud,blue,.063,r*cos(a),.56*h,r*sin(a),8)
        }
      }
      return t=>{
        g.rotation.set(.22,.46*sin(.57*t),0)
        for(const c of clouds)c.position.x=(c.position.x>0?.717:-.717)+.107*sin(3*t)
      }
    }
    for(let i=0;i<2;i++){
      const x=-1.22+1.73*i
      bead(g,k===1?cyan:red,.358,x,0,0)
      bar(g,steel,.073,[x,0,0],[x+.68,0,0])
      bead(g,ivory,.21,x+.68,0,0)
      if(k===2){
        const a=1.824
        bar(g,steel,.072,[x,0,0],[x+.68*cos(a),.68*sin(a),0])
        bead(g,ivory,.21,x+.68*cos(a),.68*sin(a),0)
      }
    }
    for(let i=0;i<4;i++)bead(g,brass,.046,-.27+i*.123,0,0,10)
    return t=>g.rotation.set(.41*sin(t),.55*cos(.83*t),.46)
  },3.69)
}
