import {scene,TAU} from '../lib/organics.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos,abs}=Math
export function create(){
  const w=exhibit([0,0.08,0,6.27,6.87,0.24,0.87])
  const {oval,tube,batch}=scene()
  const drupelets=w.detail('drupelets',[1.72,.28,.68],[1.72,.28,.68,4.71,4.71,0.31,0.22])
  const seeds=w.detail('seeds',[-.91,-.59,1.28],[-.91,-.59,1.28,3.57,3.57,-.64,.3])
  const core=w.detail('core',[.28,1.64,0],[.28,1.64,0,4.74,4.74,0.31,0.22])

  // A wedge of outer drupelets is missing to expose the separation plane.
  for(let j=0;j<6;j++){
    const n=[16,16,15,14,10,6][j],r=[1.68,1.83,1.78,1.53,1.08,.54][j]
    for(let i=0;i<n;i++){
      const a=(i+.5*(j%2))*TAU/n
      if(j<4&&a>1.12&&a<2.09)continue
      const x=r*cos(a),y=.862-.57*j,z=r*sin(a)
      oval(drupelets,[x,y,z],[.463,.47,.459],i%3?0xd81a49:0xf43e52,16)
      tube(drupelets,[[x,y,z],[1.17*x,y+.221,1.17*z],[1.27*x,y+.152,1.27*z]],.015,0xf3b678,6)
      if(j<4&&(abs(a-1.12)<.41||abs(a-2.09)<.41)){
        const s=a<1.12?-1:1
        oval(seeds,[x-.366*s,y,z+.19],[.196,.24,.146],0xffc04f,16)
      }
    }
  }
  oval(drupelets,[0,-1.97,0],.49,0xe6294a)
  oval(core,[0,1.62,0],[1.17,1.61,1.17],0xffefc3,31)
  for(let j=0;j<6;j++){
    const a=TAU*j/6
    const l=oval(core,[1.06*cos(a),2.38,1.06*sin(a)],[.781,.161,.323],0x4fa43b)
    l.rotation.y=-a
  }
  w.motion.push(t=>core.position.y=.34*sin(t))
  for(const g of Object.values(w.targets))batch(g)
  return w
}
