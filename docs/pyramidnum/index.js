import {group,bead} from '../lib/forms.js'
import {exhibit} from '../lib/exhibit.js'
import {brass} from '../gears/parts.js'
import {red,blue,cyan,ivory} from '../lib/kinetics.js'
const {cos,sqrt}=Math
export const rowCount=n=>n*(n+1)/2
export function create(){
  const w=exhibit([0,.24,0,6.92,6.91,.39,.53])
  const base=w.detail('base',[0,-1.57,0],[0,-1.57,0,6.83,6.5,.25,1.19])
  const stack=w.detail('stack',[0,0,.55],[0,0,0,6.27,6.1,.52,.49])
  const apex=w.detail('apex',[0,0,0],[0,1.53,0,4.33,4.33,.21,.36])
  for(let i=0;i<6;i++){
    const n=6-i,g=group(i===0?base:i===5?apex:stack)
    for(let j=0;j<n;j++)for(let k=0;k<=j;k++){
      bead(g,[blue,cyan,ivory,cyan,red,brass][i],.449,(k-j/2)*.9,0,(j-2*(n-1)/3)*.45*sqrt(3),18)
    }
    w.motion.push(t=>g.position.y=-1.77+i*(.9*sqrt(2/3)+.113*(1-cos(t))))
  }
  w.motion.push(()=>apex.userData.anchor=[0,apex.children[0].position.y,0])
  return w
}
