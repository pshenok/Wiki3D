import {scene} from '../lib/organics.js'
const {sin}=Math
export function create(){
  const {root,targets,part,camera,batch,oval,tube}=scene()
  const jaws=part('jaws',[-2.744,3,0.476])
  const arms=part('arms',[-1.445,1.919,0.698])
  const legs=part('legs',[0.398,0.974,0.613])
  function eye(g,x,y,z,r){
    for(const s of [-1,1]){
      oval(g,[x,y,z*s],[r,r,.79*r],0xf7b438,15)
      oval(g,[x-.08*r,y,(z+.52*r)*s],[.71*r,.77*r,.36*r],0x141726,13)
      oval(g,[x-.31*r,y+.31*r,(z+.81*r)*s],r*.231,0xfff8df,8)
    }
  }
  function spike(g,a,b,r,c){
    tube(g,[a,b],u=>r*(1-.978*u),c,6,12)
  }
  const skin=0x956135,shadow=0x6b472b,bone=0xffebba
  oval(root,[0,2.193,0],[1.63,.917,.809],skin,31).rotation.z=-.234
  tube(root,[[-.827,2.341,0],[-1.394,2.703,0],[-1.941,3.198,0]],.565,skin,21,20)
  tube(root,[[.678,2.257,0],[2.255,1.897,0],[3.637,1.692,.208],[4.897,1.818,.491]],u=>.724*(1-.923*u)**1.45,skin,42,19)
  oval(jaws,[-2.119,3.196,0],[.753,.601,.637],skin,30)
  oval(jaws,[-2.848,3.172,0],[.682,.357,.488],skin,24)
  oval(jaws,[-2.686,2.629,0],[.862,.168,.404],shadow,24).rotation.z=.178
  eye(jaws,-2.322,3.393,.576,.093)
  for(const s of [-1,1]){
    oval(jaws,[-3.237,3.243,s*.376],.049,0x241c14,10)
    oval(jaws,[-2.29,3.516,s*.521],[.272,.103,.118],shadow,17).rotation.z=-.174
    for(let j=0;j<11;j++){
      const x=-3.322+j*.107,z=s*(.244+.178*sin(j*.261))
      spike(jaws,[x,3.082,z],[x+.052,2.7+.148*(j/10)**2,z],.058,bone)
      spike(jaws,[x,2.527+.021*j,z*.878],[x+.032,2.706+.014*j,z*.958],.042,bone)
    }
    const k=.63*s
    oval(legs,[.45,1.791,k],[.687,1.023,.467],skin,24).rotation.z=-.263
    tube(legs,[[.237,1.466,k],[.524,1.114,k],[1,.606,k],[.809,.18,k]],t=>.348-.216*t,shadow,23,14)
    for(let i=-1;i<=1;i++){
      tube(legs,[[.808,.154,k],[.448,.121,k+i*.125],[.058+.103*i*i,.096,k+i*.263]],u=>.138-.053*u,skin,12,9)
      spike(legs,[.051+.103*i*i,.104,k+i*.263],[-.153+.103*i*i,.04,k+i*.312],.084,0x29201e)
    }
    tube(arms,[[-1.121,2.377,k*.77],[-1.161,1.899,k],[-1.579,1.885,1.137*k]],u=>.189-.098*u,skin,15,11)
    for(const j of [-1,1])tube(arms,[[-1.572,1.876,1.137*k],[-1.712,1.811+j*.052,1.135*k+j*.071],[-1.764,1.69+j*.058,1.112*k+j*.082]],u=>.059*(1-.94*u),bone,9)
  }
  batch(root)
  for(const node of Object.values(targets))batch(node)
  const frames={
    jaws:[-2.744,3,0.476,2.515,-0.634,0.21],
    arms:[-1.445,1.919,0.698,1.995,-0.771,0.327],
    legs:[0.398,0.974,0.613,3.111,-0.351,0.148]
  }
  function update(t=0,id=''){
    root.rotation.y=id?0:.118*sin(.537*t)

  }
  function view(id,aspect=1){
    return camera(frames[id]||[0.531,1.911,0,Math.max(9.29/aspect,5.824)*Math.min(aspect,1),-0.411,0.225])
  }
  update()
  return {root,targets,view,update}
}
