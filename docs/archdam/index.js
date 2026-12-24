import {exhibit} from '../lib/exhibit.js'
import {T,metal} from '../lib/forms.js'
import {group,box,plate,light,dark,copper,steel,brass} from '../gears/parts.js'
const {PI,sin,sqrt}=Math
const blue=metal(0x1475ba),wood=metal(0x925535)

export function create(){
  const w=exhibit([0,0.236,0,12.86,8.85,0.488,0.519])
  const a=w.detail('wall',[0,0.381,-0.711],[0,0.381,-0.711,6.18,5.1294,0.74,0.789])
  const b=w.detail('rock',[3.294,0.267,0.663],[3.294,0.267,0.663,5.498,4.56334,0.251,0.563])
  const c=w.detail('reservoir',[-0.27,1.183,-1.784],[-0.27,1.183,-1.784,6.832,5.67056,-2.501,0.818])

  // Curved plan in XZ. Both edges meet the canyon walls.
  const arch=x=>.217*x*x-1.212
  const water=new T.Shape()
  water.moveTo(-3.035,-3.135)
  water.lineTo(3.035,-3.135)
  for(let i=30;i>=-30;i--){
    const x=i*.101
    water.lineTo(x,arch(x))
  }
  const pool=plate(c,blue,water,3.296,0,0,0,.01)
  pool.rotation.x=PI/2
  pool.position.y=1.412-.01
  for(let i=0;i<36;i++){
    const x=-3.052+(i+.5)*6.104/36
    const z=arch(x)
    const slope=.434*x
    const section=group(a,null,x,0,z)
    section.rotation.y=-Math.atan(slope)
    const length=.173*sqrt(1+slope*slope)
    box(section,i%4===0?steel:light,length,3.911,.438,0,.038,.218)
    box(section,dark,length+.012,.12,.536,0,2.032,.218)
    for(const side of [-1,1])box(section,brass,length+.006,.077,.055,0,2.116,.218+side*.221)
  }
  for(const side of [-1,1]){
    for(let j=0;j<7;j++){
      const shift=.137*j
      const d=3.471+(.174*sin(j*4))
      box(b,j%2?wood:copper,1.896-shift*.481,.637,6.001,side*(d+shift*.476),-1.783+j*.641,.081)
      if(j<5)box(b,j%2?wood:copper,1.354,.641,2.139,side*(2.178+shift*1.512),-1.783+j*.641,1.744)
    }
  }
  // A small station sits below the arch, facing the downstream reach.
  box(c,blue,4.631,.169,3.29,0,-1.819,1.412)
  box(a,steel,3.177,.676,.841,0,-1.458,.341)
  box(a,dark,3.361,.082,.9,0,-1.103,.341)
  for(let j=-3;j<=3;j++){
    box(a,dark,.258,.312,.031,j*.429,-1.447,.772)
    box(a,brass,.26,.052,.05,j*.429,-1.239,.774)
  }
  for(let i=0;i<5;i++){
    const flow=group(c,null,0,1.438,-2.789)
    const x=(i-2)*.876
    box(flow,light,.463,.04,.054,x,0,0)
    w.motion.push(t=>flow.position.z=-2.936+((i*.715+t*.41)%1.296))
  }
  return w
}
