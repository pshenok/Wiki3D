import {exhibit} from '../lib/exhibit.js'
import {box,group} from '../lib/forms.js'
import {cyl,brass,steel,dark} from '../gears/parts.js'
import {arrow,base,red,blue,cyan} from '../lib/kinetics.js'
const {PI,floor}=Math
// Each side of the balance carries three identical units of torque.
export const pairs=[[1,3],[2,1.5],[3,1]]
export function create(){
  const w=exhibit([0,.55,0,8.72,6.13,.28,.31])
  w.interval=1.95
  const fulcrum=w.detail('pivot',[0,-.76,.36],[0,-.74,0,3.88,3.08,.41,.3])
  const beam=w.detail('arm',[-2.07,0,0],[0,0,0,8.52,3,.19,.57])
  const load=w.detail('weights',[2.17,.71,0],[1.95,.97,0,5.29,4.17,-.22,.29])
  base(fulcrum,0,-1.44,0,2.64,1.61)
  for(const s of [-1,1])cyl(fulcrum,blue,.69,1.27,0,-.658,.487*s,4,'y',.104)
  cyl(fulcrum,brass,.176,1.46,0,0,0)
  box(beam,steel,7.84,.215,.753)
  for(let j=-7;j<=7;j++)box(beam,dark,.055,j%2?.085:.184,.026,.5*j,.105-(j%2?.042:.092),.38)
  const stacks=[-1,1].map(s=>{
    const g=group(s<0?beam:load,null,3*s,.11,0)
    for(let i=0;i<3;i++)cyl(g,s<0?cyan:brass,.449,.417,0,.221+i*.44,0,40,'y')
    const force=arrow(g,red,1,.068)
    force.rotation.z=PI
    return {g,force}
  })
  w.motion.push(t=>{
    const [mass,distance]=pairs[floor(t/w.interval)%3]
    stacks.forEach(({g,force},i)=>{
      const n=i?mass:1
      g.position.x=i?distance:-3
      for(let j=0;j<3;j++)g.children[j].visible=j<n
      force.position.y=n*.44+n*.548+.064
      force.scale.y=n*.548
    })
    load.userData.anchor=[distance,.22*mass,.31]
  })
  return w
}
