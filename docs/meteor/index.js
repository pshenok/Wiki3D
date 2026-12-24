import {T,group,mesh,bead,box,paint,path,metal,ink} from '../lib/forms.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos}=Math
export function create(){
  const w=exhibit([0,0,0,8.7,6.48,.22,.19])
  const rock=w.detail('body',[-3.12,2.49,0],[-3.04,2.37,0,3.21,2.38,.43,.31])
  const trail=w.detail('streak',[.21,.27,0],[0,.46,0,5.2,3.81,.24,.21])
  const fragment=w.detail('remnant',[2.69,-2,0],[2.55,-1.96,0,3.02,2.61,.27,.45])
  const stone=paint(0x947864,.26,.85)
  function lump(g,x,y,r){
    const shape=new T.IcosahedronGeometry(r,1),a=shape.attributes.position
    for(let i=0;i<a.count;i++){
      const p=new T.Vector3().fromBufferAttribute(a,i)
      p.multiplyScalar(1+.19*sin(p.x*14+p.z*7)*cos(5*p.y))
      a.setXYZ(i,p.x,p.y,p.z)
    }
    shape.computeVertexNormals()
    return mesh(g,stone,shape,x,y,0)
  }
  const body=lump(rock,-3.12,2.5,.53)
  for(let i=0;i<3;i++)box(w.root,ink(0x459ada,.06+i*.027),7.85,1.04,1.4,0,1-i*1.08,0)
  const track=u=>[-2.49+4.65*u,1.93-3.48*u,0]
  for(let i=0;i<7;i++){
    const plume=group(trail)
    path(plume,ink([0xfdebbb,0xffb827,0xff6a36][i%3],.86),u=>{
      const [x,y]=track((u-.02*i)*.68+.27)
      return [x,y+(1-u)*.28*sin(2.4*i),.27*(1-u)*cos(2.4*i)]
    },.026,29)
  }
  const glow=bead(trail,ink(0xfff0bd),.172,...track(.94),24)
  const lightball=bead(trail,ink(0xff992e,.27),.385,...track(.94),24)
  box(fragment,metal(0x8a5741),4.54,.52,2.53,1.75,-2.59,0)
  box(fragment,metal(0xbc9053),4.54,.129,2.53,1.75,-2.26,0)
  lump(fragment,2.69,-2.03,.25)
  for(let i=0;i<9;i++)lump(fragment,2.69+.57*cos(i*2.4),-2.16,.075).position.z=.59*sin(i*2.4)
  w.motion.push(t=>{
    body.rotation.set(.35*t,.46*t,0)
    lightball.scale.setScalar(.87+.13*sin(t*5))
    glow.scale.setScalar(1+.18*cos(6*t))
  })
  return w
}
