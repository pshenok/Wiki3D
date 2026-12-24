import {exhibit} from '../lib/exhibit.js'
import {box,group,metal} from '../lib/forms.js'
import {brass} from '../gears/parts.js'
import {arrow,cyan} from '../lib/kinetics.js'
const {sqrt,exp,abs,max,min}=Math
// Shallow-water speed varies as the square root of the water depth.
export function depth(x){return 2.25-2.05*min(1,max(0,(x+.81)/4.22))}
export function create(){
  const w=exhibit([0,-.47,0,10.38,6.62,.31,.45])
  const source=w.detail('source',[-3.29,-1.75,.91],[-2.89,-1,0,4.68,4.53,.57,.39])
  const deep=w.detail('ocean',[-.72,.14,.71],[-1.59,-.65,0,6.73,4.45,.19,.32])
  const shore=w.detail('shoal',[3.33,.29,.68],[2.67,-.36,0,4.79,4.38,-.31,.38])
  const bed=metal(0xbd7941),sand=metal(0xeba958),water=metal(0x146aa6)
  box(source,metal(0x73504a),9.54,.42,2.49,0,-2.568,0)
  const plate=group(source)
  box(plate,bed,1.97,.442,2.466,-3.704,-2.22,0)
  const uplift=arrow(plate,brass,.86,.094)
  uplift.position.set(-3.68,-2.52,1.29)
  let delay=0
  for(let i=0;i<74;i++){
    const x=-4.62+.116*i,h=depth(x),g=x<1?deep:shore
    if(x>=-2.72)box(g,sand,.118,2.47-h,2.45,x,-(2.47+h)/2,0)
    const col=box(g,water,.117,1,2.31,x,0,-.041)
    const cap=box(g,cyan,.118,.072,2.346,x,0,-.041)
    delay+=.116/sqrt(h)
    const lag=delay
    w.motion.push(t=>{
      const stage=t%9
      const lift=.25*max(0,1-abs(stage-1.05)*1.56)
      plate.position.y=-.25+lift
      const floorY=-h+(x< -2.72?lift:0)
      const top=min(1,stage*1.72)*.224*(2.25/h)**.25*exp(-((stage-lag)**2)*2.14)
      col.scale.y=top-floorY
      col.position.y=(top+floorY)/2
      cap.position.y=top
    })
  }
  box(shore,sand,.94,2.73,2.47,4.4,-1.11,0)
  box(shore,metal(0x73ae49),.87,.101,2.44,4.43,.275,0)
  return w
}
