import {globe} from '../jupiter/index.js'
import * as T from '../lib/three.module.min.js'
import {exhibit} from '../lib/exhibit.js'
import {mesh,trim,steel,light,brass} from '../gears/parts.js'
export function create(){
  const w=exhibit([0,0,0,9.8,6.81,.17,.257])
  const storm=w.detail('vortex',[.27,-.439,1.727],[0,0,0,4.21,4.24,.13,-.151])
  const rings=w.detail('rings',[-2.918,0,.431],[0,0,0,8.91,8.53,-.4,1.29])
  const moon=w.detail('triton',[0,0,0],[0,0,0,1.17,1.17,.47,.21])
  const {cos,sin}=Math
  globe(storm,1.81,(x,y,z)=>{
    const q=y+.013*sin(22*x+4*z)+.004*cos(43*x)
    const col=new T.Color(0x1e419e).lerp(new T.Color(0x6bc0f3),.53+.169*cos(q*18)+.051*sin(q*91))
    if(z>0){
      const d=((x-.15)/.246)**2+((y+.239)/.119)**2
      if(d<1.4)col.lerp(new T.Color(0x112c6a),Math.min(1,2.12*(1.4-d)))
      if(d>1.1&&d<1.58&&y>-.239)col.lerp(new T.Color(0xe2f7ff),.81)
    }
    return [col]
  },148).scale.y=.978
  for(const [i,r] of [2.47,2.84,3.05,3.31,3.91].entries()){
    trim(rings,i%2?steel:light,r,i===2?.046:.014,0,0,0,124).rotation.x=Math.PI/2
  }
  for(let j=0;j<4;j++){
    const arc=mesh(rings,brass,new T.TorusGeometry(3.91,.042,6,24,.092+j*.019))
    arc.rotation.order='YXZ'
    arc.rotation.set(Math.PI/2,1.8+j*.27,0)
  }
  globe(moon,.376,(x,y,z)=>[new T.Color(0xe1ac9c).lerp(new T.Color(0xf6ffff),.5+.27*sin(12*x+21*y)+.2*cos(46*z))],51)
  const view=w.view
  w.view=(id,a)=>id==='triton'?{...view(id,a),center:moon.position.toArray()}:view(id,a)
  w.motion.push((t,id)=>{
    const a=.24-.187*t
    storm.rotation.y=id?0:.23*t
    moon.position.set(4.54*cos(a),1.71*sin(a),-4.2*sin(a))
    if(id==='triton')moon.position.set(4.54,0,0)
  })
  return w
}
