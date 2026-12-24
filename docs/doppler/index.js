import {group,bar,bead,tau,path,metal,ink,gold} from '../lib/forms.js'
import {cyl} from '../gears/parts.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos,PI,max,min}=Math
export function create(){
  const w=exhibit([0,0,0,11.04,7.68,.25,.51])
  const core=w.detail('source',[0,0,0],[0,0,0,5,3.1,.53,.26])
  const ahead=w.detail('ahead',[1.19,0,0],[1.47,0,0,5.26,4.4,.27,.86])
  const behind=w.detail('behind',[-3,0,0],[-2.16,0,0,6.4,5.14,.46,.91])
  // Source frame. Each crest expands at c = 1 while its center drifts at -0.5.
  bead(core,metal(gold),.248,0,0,0,26)
  bar(core,ink(gold),.029,[0,.41,0],[1.03,.41,0])
  cyl(core,ink(gold),.119,.312,1.13,.41,0,18,'x',0)
  for(const [g,s] of [[ahead,1],[behind,-1]]){
    const color=s===1?0x32efde:0x858dff
    for(let i=0;i<6;i++){
      const ring=group(g),m=ink(color,.85)
      // The hemisphere boundary is the plane x = 0 through the source.
      for(let j=0;j<4;j++){
        const a=j*PI/4
        path(ring,m,u=>{
          const q=s===1?(u-.5)*tau/3:PI+(u-.5)*tau*2/3
          return [cos(q),sin(q)*cos(a),sin(q)*sin(a)]
        },.009,42)
      }
      w.motion.push(t=>{
        const r=.63*(i+t%1)
        ring.position.x=-.5*r
        ring.scale.setScalar(max(.001,r))
        m.opacity=.77*min(1,(3.78-r)*2.1)
      })
    }
  }
  const base=w.view
  w.view=(id,aspect)=>({...base(id,aspect),...(!id?{center:[-1.81,0,0]}:{})})
  return w
}
