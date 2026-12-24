import {metal,path,bead,collection} from '../lib/forms.js'
import {trim,cyl,charcoal} from '../gears/parts.js'
import {red,ivory} from '../lib/kinetics.js'
const {sin,cos,PI}=Math
// Equal display widths make the contrasting slopes easy to compare.
export function create(){
  return collection([['shield',0],['cinder',1],['composite',2]],(g,mode)=>{
    const rock=metal([0x655467,0x923e2d,0x685857][mode])
    const accent=metal([0x8b7372,0xd66837,0xecba76][mode])
    const height=[.49,1.17,1.904][mode],mouth=[.21,.386,.159][mode]
    const r=t=>mouth+(1.46-mouth)*(1-t)**[.82,1,1.77][mode]
    const baseY=-height/2
    cyl(g,rock,1.49,.158,0,baseY-.079,0,52,'y')
    for(let i=0;i<14;i++){
      const lo=i/14,hi=(i+1)/14
      const m=mode===2&&i>11?ivory:i%3===0?accent:rock
      cyl(g,m,r(lo)+.009,height/14+.005,0,baseY+height*(lo+hi)/2,0,56,'y',r(hi))
    }
    cyl(g,charcoal,mouth*.93,.012,0,height/2+.011,0,36,'y')
    const rim=trim(g,accent,mouth,.042,0,height/2+.027,0)
    rim.rotation.x=PI/2
    if(mode===1)for(let j=0;j<91;j++){
      const u=.06+.88*(j*.391%1),a=j*2.4
      bead(g,j%3?rock:accent,.057,r(u)*cos(a),baseY+height*u,r(u)*sin(a),8)
    }
    if(!mode)for(let i=0;i<4;i++)path(g,red,t=>{
      const u=.9-.88*t,a=.14+i*1.67+.12*sin(t*9)
      return [r(u)*cos(a),baseY+u*height+.018,r(u)*sin(a)]
    },.026,42)
    return t=>g.rotation.set(.31+.07*sin(t),t*.119,0)
  },3.4)
}
