import {collection} from '../lib/forms.js'
import {dark,cyl} from '../gears/parts.js'
import {rim,sand,bed,sea,grass,snow,shale} from '../lib/survey.js'
const {PI,sin,cos,min}=Math
export function create(){
  return collection([['mountain',0],['collapse',1],['lake',2]],(g,k)=>{
    for(let i=0;i<13;i++){
      const r=1.58-.054*i,y=-.73+.074*i
      cyl(g,i%3?bed:shale,r,.083,0,y,0,64,'y',r-.054)
    }
    if(!k){
      cyl(g,bed,.88,1.01,0,.69,0,56,'y',.19)
      cyl(g,snow,.42,.347,0,1.034,0,56,'y',.19)
      cyl(g,dark,.131,.015,0,1.22,0,32,'y')
    }else{
      for(let i=0;i<12;i++)rim(g,i%3?bed:sand,0,.16+.049*i,0,1.21-i*.026,1.21-i*.026,.102)
      cyl(g,bed,1.223,.37,0,-.021,0,64,'y')
      if(k===1){
        const plug=cyl(g,shale,.777,.41,0,0,0,56,'y',.47)
        return t=>{
          g.rotation.x=.72
          plug.position.y=.43+.57*cos(PI*min(1,(t%5)/3.1))
        }
      }
      cyl(g,sea,.989,.313,0,.313,0,68,'y')
      cyl(g,grass,.312,.351,-.457,.616,.19,34,'y',.105)
      rim(g,bed,-.457,.8,.19,.093,.09,.031)
    }
    return t=>g.rotation.set(.57+.21*sin(.7*t),t*.31,0)
  },3.71)
}
