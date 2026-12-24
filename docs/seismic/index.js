import {exhibit} from '../lib/exhibit.js'
import {box} from '../lib/forms.js'
import {brass} from '../gears/parts.js'
import {red,blue,cyan} from '../lib/kinetics.js'
const {sin,cos,exp}=Math
export function motion(mode,x,z,t){
  const a=x*1.85-[4.2,2.51,2.19][mode]*t
  if(mode===0)return [.254*cos(a),0]
  if(mode===1)return [0,.318*sin(a)]
  const f=exp(-z*1.16)
  return [.248*sin(a)*f,.342*cos(a)*f]
}
export function create(){
  const w=exhibit([0,0,0,9.86,7.68,.34,.25])
  for(const [i,key] of ['compress','shear','surface'].entries()){
    const y=2.38*(1-i)
    const g=w.detail(key,[-.23,y,.46],[0,y,0,9.48,3.05,.26,.24])
    const tint=[cyan,blue,red][i]
    for(let j=0;j<18;j++)for(let depth=0;depth<3;depth++)for(let k=0;k<3;k++){
      const x=.463*(j-8.5),d=.43*depth
      const b=box(g,j===9?brass:tint,.212,.249,.284,x,y+.43-d,.453*(k-1))
      w.motion.push(t=>{
        const [dx,dy]=motion(i,x,d,t)
        b.position.set(x+dx,y+.43-d+dy,.453*(k-1))
      })
    }
  }
  return w
}
