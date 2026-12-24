import {box,surface,bead} from '../lib/forms.js'
import {brass,teal} from '../gears/parts.js'
import {cyan} from '../lib/kinetics.js'
import {terrain,sea,grass,track,mid} from '../lib/survey.js'
const {sin,cos}=Math
export function create(){
  const w=mid(.43,.49)
  const shore=w.detail('coast',[-3,.18,1.39],[-2.34,-.4,0,5.6,5.14,.47,.45])
  const surfacewater=w.detail('surface',[1.78,.46,1.21],[0,.59,0,8.54,3.9,.19,.43])
  const deep=w.detail('deep',[-.33,-1.18,1.89],[-.1,-.79,.62,8.31,4.12,.19,.24])
  terrain(shore,-4,-2.16,x=>.42+.61*(1+cos(2*x)),-1.9,3.26)
  box(deep,sea,6.16,1.96,3.27,.92,-.92,0)
  box(surfacewater,teal,5.53,.2,3.28,1.235,.14,0)
  for(let j=-1;j<=1;j++)track(w,surfacewater,brass,u=>[-1.88+5.66*u,.46,j*1.28],5,.29)
  for(let i=0;i<3;i++)track(w,deep,cyan,u=>[3.63-5.48*(1-(1-u)**2)+i*.16,-1.62+.36*i+(2.01-.36*i)*u**3,1.72+i*.12],5,.23,.038)
  for(let i=0;i<35;i++)bead(shore,grass,.079,-2.04+.39*(1+cos(2.4*i)),.32+.12*sin(i),1.49*sin(i*1.24),10)
  return w
}
