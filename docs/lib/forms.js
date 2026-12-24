// Shared drawing parts for mathematical and physical demonstrations.
import * as T from './three.module.min.js'
import {group,mesh,bar,bead,box,paint,tau} from '../gears/parts.js'
export {T,group,mesh,bar,bead,box,paint,tau}
export const V=xyz=>new T.Vector3(...xyz)
export const aqua=0x20c8cc, gold=0xffaf38, coral=0xff684d, sky=0x4098ff, mint=0x56e38d, grape=0xa082ff
export const metal=c=>paint(c,.24,.3)
export const ink=(c,a=1)=>new T.MeshBasicMaterial({color:c,transparent:a<1,opacity:a,depthWrite:a===1,side:T.DoubleSide})
export const frosted=(c,a)=>new T.MeshStandardMaterial({color:c,roughness:.3,transparent:true,opacity:a,depthWrite:false,side:T.DoubleSide})
export function path(p,m,f,r=.02,n=96,closed=false){
  const points=Array.from({length:n+1},(_,i)=>V(f(i/n)))
  if(closed)points.pop()
  const curve=new T.CatmullRomCurve3(points,closed)
  return mesh(p,m,new T.TubeGeometry(curve,n,r,7,closed))
}
export function surface(p,m,f,nu=64,nv=12){
  const points=[],tri=[]
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
    const k=j*(nu+1)+i
    points.push(...f(i/nu,j/nv))
    if(j<nv&&i<nu)tri.push(k,k+1,k+1+nu,k+1,k+2+nu,k+1+nu)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setIndex(tri)
  g.computeVertexNormals()
  return mesh(p,m,g)
}
export function model(){
  const root=new T.Group(),targets={}
  const part=(id,anchor,p=root)=>targets[id]=group(p,anchor||[0,0,0])
  return {root,targets,part}
}
// Place related specimens in two staggered rows, switching to a column on
// portrait screens. Each specimen can also be studied on its own.
export function collection(specs,build,gap=3.05){
  const {root,targets,part}=model()
  const objects=specs.map(([id,...rest],i)=>{
    const p=part(id)
    const run=build(p,...rest)||(()=>{})
    return {p,id,run}
  })
  function layout(aspect){
    const n=objects.length
    if(n===3)return aspect<.84?[1,1,1]:aspect>1.53?[3]:[2,1]
    if(n===4)return [2,2]
    return aspect<.87?[2,2,1]:[3,2]
  }
  function update(time=0,focus='',aspect=1){
    let i=0
    const rows=layout(aspect)
    rows.forEach((num,j)=>{
      for(let col=0;col<num;col++){
        const {p,id,run}=objects[i++]
        p.visible=!focus||focus===id
        if(!p.visible)continue
        p.position.set(focus?0:(col-(num-1)/2)*gap,focus?0:((rows.length-1)/2-j)*gap,0)
        run(time,!!focus)
      }
    })
  }
  function view(focus,aspect=1){
    const rows=layout(aspect)
    const span=gap*1.04*Math.max(Math.max(...rows)/aspect,rows.length)*Math.min(aspect,1)
    return {center:[0,0,0],span:focus?Math.max(3.4,gap*1.19):span,yaw:0,pitch:0}
  }
  update()
  return {root,targets,update,view}
}
