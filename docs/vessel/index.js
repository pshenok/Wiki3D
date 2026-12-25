import {scene,TAU,points} from '../lib/organics.js'
import {redCell} from '../lib/red-cell.js'
import {box,ink} from '../lib/forms.js'
const {sin,cos}=Math
const light=0xffe8ba,tan=0xc69056,cart=0x6cdbcd,blue=0x3e96e4,red=0xe74e43,pink=0xf28f84,wine=0x942f47
export function create(){
  const {root,targets,part,group,tube,rim,sheet,batch}=scene()
  const intima=part('intima',[0,2.46,1.27])
  const media=part('media',[-1.51,0.257,0.851])
  const outer=part('outer',[1.59,-1.752,1])
  for(const [g,r,R,h,c,d] of [[intima,1.18,1.312,2.73,cart,blue],[media,1.312,1.919,1.39,pink,wine],[outer,1.92,2.173,-.392,light,tan]]){
    const p=(u,v,f)=>[sin(TAU*u)*f,v,cos(TAU*u)*f]
    // The bore faces inward and the base faces down. Keep the winding
    // consistent when the software renderer culls the backs of closed tubes.
    for(const x of [r,R])sheet(g,72,2,(u,v)=>p(u,-2.817+(h+2.817)*(x===r?1-v:v),x),c,true)
    for(const y of [-2.817,h])sheet(g,72,2,(u,v)=>p(u,y,r+(R-r)*(y===h?1-v:v)),d,true)
    if(g===media)for(let i=0;i<24;i++)rim(g,u=>p(u/TAU,-2.8+i*.177+.081*sin(2*u),R),.068,i%2?red:wine,37)
    else for(let i=0;i<23;i++){
      tube(g,points(28,u=>p((i+.18*sin(u*11))/23+(g===outer?u*.2*(i%2?1:-1):0),-2.817+(h+2.817)*u,R)),.034,d,29,6)
    }
  }
  // Move each wall boundary by the same change in squared radius.
  // This keeps the cross-sectional area of each ring constant.
  const walls=[]
  for(const g of Object.values(targets)){
    batch(g)
    for(const mesh of g.children){
      const {position,normal}=mesh.geometry.attributes
      const base=position.array.slice(),normals=normal.array.slice()
      const inverse=new Float32Array(position.count)
      for(let i=0;i<position.count;i++)inverse[i]=1/(base[3*i]**2+base[3*i+2]**2)
      mesh.geometry.computeBoundingSphere()
      walls.push(delta=>{
        for(let i=0;i<inverse.length;i++){
          const j=3*i,x=base[j],z=base[j+2]
          const factor=Math.sqrt(1-delta*inverse[i])
          position.array[j]=x*factor
          position.array[j+2]=z*factor
          const radial=(x*normals[j]+z*normals[j+2])*inverse[i]*(factor-1/factor)
          normal.array[j]=normals[j]/factor+x*radial
          normal.array[j+2]=normals[j+2]/factor+z*radial
        }
        position.needsUpdate=normal.needsUpdate=true
      })
    }
  }

  const cells=group(intima)
  cells.name='cells'
  for(let i=0;i<6;i++){
    const a=TAU*i/5+.16
    const cell=sheet(cells,30,16,(u,v)=>redCell(Math.PI*v,-TAU*u),red,true)
    if(i===0)cell.position.set(.03,2.28,.025)
    else cell.position.set(.765*sin(a),2.34+.125*cos(3*a),.765*cos(a))
    cell.scale.setScalar(.59)
    cell.rotation.set(-1.32+.48*sin(i*4),.38*cos(i*3),a)
  }
  batch(cells)

  const ruler=group(media),white=ink(0xffffff)
  ruler.name='diameter'
  ruler.position.y=1.47
  const line=box(ruler,white,2,.038,.052)
  const ends=[-1,1].map(s=>{
    const end=group(ruler)
    box(end,white,.05,.045,.32)
    return end
  })
  const interval=2.4
  let phase=0,lastDelta
  function update(t=0,id=''){
    phase=t
    const compare=id==='media'
    cells.visible=!compare
    ruler.visible=compare
    // Bring the inner cut face level with the muscle in the end view.
    intima.scale.y=compare?4.207/5.547:1
    intima.position.y=-2.817*(1-intima.scale.y)
    const radius=compare ? .98+.2*cos(Math.PI*t/interval) : 1.18
    const delta=1.18**2-radius**2
    if(delta===lastDelta)return
    for(const deform of walls)deform(delta)
    line.scale.x=radius
    ends[0].position.x=-radius
    ends[1].position.x=radius
    lastDelta=delta
  }
  const frames={
    intima:[0,2.11,0,3.97,3.86,0.04,1.03],
    media:[0,.46,0,5.13,5.62,0,1.425],
    outer:[0,-1.41,0,5.24,4.17,0.27,0.21]
  }
  function view(id,aspect=1){
    const [x,y,z,w,h,yaw,pitch]=frames[id]||[0,0,0,5.53,7.64,-0.28,0.41]
    return {center:[x,y,z],span:Math.max(w/aspect,h)*Math.min(1,aspect),yaw:yaw+(id?0:.104*Math.sin(phase*.354)),pitch}
  }
  update()
  return {root,targets,update,view,interval}
}
