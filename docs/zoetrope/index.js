import {box,bead,group,ivory,trim,warm,bronze,dark,slate,round,ring,onCircle,exhibit} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,1.766,0,6.91,6.712,0.451,0.554])
  const drum=w.detail('drum',[0,1.834,2.689],[0,1.834,2.689,5.414,4.636,0.26,0.551])
  const slits=w.detail('slits',[1.341,3.598,2.188],[1.341,3.598,2.188,3.346,2.69,0.578,0.283])
  const pictures=w.detail('pictures',[0,2.451,-2.012],[0,2.451,-2.012,4.418,3.889,0.083,0.879])
  round(drum,dark,1.443,.274,0,.145,0,1.312)
  round(drum,trim,1.199,.203,0,.371,0,.42)
  round(drum,dark,.243,1.507,0,1.117,0)
  for(let i=0;i<3;i++)bead(drum,warm,.375,0,.676+.349*i,0)
  round(drum,slate,2.739,.219,0,1.746,0)
  const skin=group(drum),slots=group(slits),strip=group(pictures)
  ring(drum,bronze,2.712,1.79,.073)
  onCircle(skin,12,2.516,g=>{
    box(g,slate,1.381,1.434,.126,0,2.493,0)
    box(g,warm,1.395,.099,.144,0,2.058,0)
    box(g,bronze,1.389,.039,.154,0,2.808,0)
  })
  onCircle(slots,12,2.516,g=>{
    box(g,slate,1.172,.82,.129,0,3.59,0)
    box(g,bronze,1.205,.059,.141,0,3.973,0)
  })
  onCircle(strip,12,2.416,(g,i,a)=>{
    box(g,ivory,1.286,1.23,.094,0,2.496,0)
    const h=.682*(1-((i-6)/6)**2)
    const ball=bead(g,warm,.186,0,2.116+h,-.053)
    ball.scale.set(i===0?1.21:1,i===0?.714:1,.31)
    box(g,slate,.378-.254*h,.046,.052,0,1.993,-.055)
  })
  w.motion.push(t=>{
    skin.rotation.y=slots.rotation.y=strip.rotation.y=.93*t
  })
  return w
}
