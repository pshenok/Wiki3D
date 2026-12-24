import {group,bar,bead,collection} from '../lib/forms.js'
import {steel,dark,brass,cyl,trim} from '../gears/parts.js'
import {red,blue,cyan,ivory} from '../lib/kinetics.js'
const {PI,sin,cos}=Math
export function state(k,t){
  const a=1+.35*sin(t)
  // Relative pressure, volume, absolute temperature.
  return [[1/a,a,1],[1,a,a],[a,1,a]][k]
}
export function create(){
  return collection([['boyle',0],['charles',1],['fixed',2]],(g,k)=>{
    const ram=group(g),dial=group(g,null,.966,.34,.17)
    cyl(g,dark,.911,.163,0,-1.05,0,36,'y')
    for(let i=0;i<=20;i++){
      const a=PI*i/20
      bar(g,steel,.023,[.82*cos(a),-.98,-.82*sin(a)],[.82*cos(a),1.19,-.82*sin(a)])
    }
    trim(g,steel,.82,.052,0,1.19,0).rotation.x=PI/2
    cyl(ram,brass,.803,.146,0,0,0,42,'y')
    cyl(ram,steel,.143,.437,0,.23,0,32,'y')
    cyl(g,dark,.334,.106,0,0,0).position.copy(dial.position)
    trim(dial,ivory,.322,.032,0,0,.052)
    for(let j=-2;j<=2;j++)bead(dial,ivory,.032,.25*sin(j*.47),.25*cos(j*.47),.071,8)
    const hand=group(dial)
    bar(hand,red,.035,[0,0,.084],[0,.244,.084])
    const dots=Array.from({length:22},()=>bead(g,blue,.083,0,0,0,12))
    return t=>{
      const [P,V,T]=state(k,t)
      g.rotation.set(.19,-.23,0)
      ram.position.y=-.97+V*1.48
      hand.rotation.z=-1.66*(P-1)
      dots.forEach((d,i)=>{
        d.material=T>1.12?red:T<.88?blue:cyan
        const a=t*(1+i%4)+i*2.4
        d.position.set(.65*sin(a),-.858+(1.48*V-.31)*(.5+.5*sin(3*t+i*1.93)),.62*cos(a)*sin(i))
      })
    }
  },3.48)
}
