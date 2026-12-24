import {exhibit} from '../lib/exhibit.js'
import {bead,cyl,bar,brass,copper,dark,charcoal,steel,box,trim,paint} from '../gears/parts.js'
const wood=paint(0x973c1c,.12,.4),red=paint(0xcf3441,.12,.4)
function oval(g,m,x,y,z,a,b,c){const p=bead(g,m,1,x,y,z,32);p.scale.set(a,b,c);return p}
export function create(){
  const w=exhibit([0,0.1,0,8.41,7.02,0.49,0.26])
  const boss=w.detail('boss',[0,0,0.63],[0,0,0.63,3.81,3.81,0.33,0.32])
  const face=w.detail('face',[1.54,-0.14,0.2],[1.54,-0.14,0.2,5.37,5.37,0.33,0.32])
  const rack=w.detail('rack',[0.83,2.63,0],[0.83,2.63,0,6.81,3.56,0.32,0.15])
  cyl(face,charcoal,2.278,.738,0,0,-.22,72)
  cyl(face,steel,2.117,.083,0,0,.187,72)
  for(let i=0;i<6;i++)trim(face,i%2?dark:brass,2.17-i*.12,.029,0,0,.248)
  cyl(face,dark,1.482,.086,0,0,.229,72)
  oval(boss,brass,0,0,.261,.568,.568,.567)
  trim(boss,copper,.644,.061,0,0,.302)
  box(rack,wood,7.24,.28,.44,0,2.922,0)
  for(const s of [-1,1]){
    box(rack,wood,.33,5.734,.36,s*3.038,.167,0)
    box(rack,red,.603,.238,2.293,s*3.038,-2.63,0)
    box(rack,brass,.51,.18,.51,s*3.038,2.38,0)
    bar(rack,red,.052,[s*.91,2.9,0],[s*.51,2.13,0])
    bead(rack,brass,.184,s*3.038,3.172,0)
  }
  return w
}
