import {exhibit} from '../lib/exhibit.js'
import {T,path,surface,metal} from '../lib/forms.js'
import {box,bar,bead,trim} from '../gears/parts.js'
const {PI,sin,cos,sqrt}=Math
const cream=metal(0xffdfa1),ochre=metal(0xec9c27),wood=metal(0x925535)

export function create(){
  const w=exhibit([0,0.05,0,8.91,5.47,0.61,0.537])
  const a=w.detail('canoe',[0.77,0.056,-1],[0.77,0.056,-1,5.12,4.2496,0.46,0.32])
  const b=w.detail('booms',[-1.32,0.467,0.24],[-1.32,0.467,0.24,4.14,3.4362,0.46,0.32])
  const c=w.detail('float',[0,-0.25,1.61],[0,-0.25,1.61,5.13,4.2579,0.46,0.32])

  const carved=(p,m,z,r,h)=>{
    const skin=metal(m)
    skin.side=T.DoubleSide
    function shell(u,v){
      const q=u*2-1,t=v*PI
      return [q*r,.21*q*q-h*sin(t)*sqrt(1-q*q),z+.47*h*cos(t)*(1-q**4)]
    }
    surface(p,skin,shell,48,16)
    for(const v of [0,1])path(p,wood,u=>shell(u,v),.052)
  }
  carved(a,0xd27e42,-1,3.97,.824)
  for(let i=-2;i<=2;i++)box(a,cream,.267,.068,.731,i*.89,.042,-1)
  for(const s of [-1,1]){
    const x=s*1.307
    path(b,wood,u=>[x,.091+.422*sin(PI*u),-1.46+3.07*u],.073)
    for(const z of [-1.31,-.61,1.573])for(let j=-2;j<=2;j++)trim(b,cream,.118,.022,x+.044*j,.091+.422*sin((z+1.46)*PI/3.07),z).rotation.y=PI/2
  }
  bead(c,ochre,1,0,-.151,1.61,36).scale.set(2.96,.239,.244)
  for(const s of [-1,1])bar(c,wood,.068,[1.307*s,-.11,1.61],[1.307*s,.16,1.61])
  w.motion.push(t=>w.root.rotation.x=.094*sin(1.57*t))
  return w
}
