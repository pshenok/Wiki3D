import {tau,collection} from '../lib/forms.js'
import {cyl} from '../gears/parts.js'
import {cyan,ivory} from '../lib/kinetics.js'
import {random} from '../lib/weather.js'
import {ball,sand,bed,sea,grass} from '../lib/survey.js'
const {sin,cos}=Math
export function create(){
  return collection([['fringe',0],['barrier',1],['atoll',2]],(g,k)=>{
    cyl(g,sea,1.52,.44,0,-.59,0,60,'y')
    cyl(g,cyan,1.12,.022,0,-.357,0,60,'y')
    if(k<2){
      const r=k?.56:1.12
      cyl(g,bed,r,.62,0,-.04,0,42,'y',r*.46)
      cyl(g,grass,r*.8,.58,0,.326,0,32,'y',.143)
    }
    const rng=random(17+k)
    for(let i=0;i<117;i++){
      const a=tau*i/117,r=1.12+.158*sin(4*a+k)+.063*cos(8*a)
      if(k&&i>28&&i<36)continue
      ball(g,i%3?ivory:sand,r*cos(a),-.327,r*sin(a),.091+rng()*.064,.173*rng()+.081,.113)
    }
    return t=>g.rotation.set(.73+.17*sin(t),.25*t,0)
  },3.47)
}
