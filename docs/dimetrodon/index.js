import {scene} from '../lib/organics.js'
const {sin,PI,pow}=Math
export function create(){
  const {root,targets,part,camera,batch,oval,tube,sheet}=scene()
  const sail=part('sail',[0.217,2.489,0])
  const teeth=part('teeth',[-2.782,1.117,0.283])
  const skull=part('skull',[-2.133,1.548,0.361])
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
  const skin=0x586c3e,light=0xb28b42
  oval(root,[0,.958,0],[1.746,.712,.733],skin,27)
  tube(root,[[1.041,.963,0],[1.929,.717,0],[3.21,.426,.362],[4.107,.371,1.11]],u=>.523-.493*u,skin,38,15)
  for(const s of [-1,1])for(const j of [-1,1]){
    const x=j*1.052
    tube(root,[[x,.923,.46*s],[x-.193*j,.691,1.069*s],[x+.298*j,.183,1.115*s]],u=>.264-.132*u,skin,19,13)
    for(let i=-2;i<=2;i++){
      tube(root,[[x+.298*j,.181,1.115*s],[x+.171*j-.158,.098,1.251*s+i*.115],[x-.376+.14*j,.063,1.261*s+i*.176]],u=>.072-.047*u,light,11,7)
    }
  }
  const spine=(u,v,z=0)=>[(u-.5)*(2.422+1.019*v),1.16+v*(.397+1.966*pow(sin(PI*u),.672)),z]
  for(let j=0;j<17;j++){
    const u=j/17
    sheet(sail,6,13,(a,b)=>spine(u+a/17,b),j%3?0xd0562e:0xf39141)
    tube(sail,[spine(u,0),spine(u,.51),spine(u,1)],u=>.064-.033*u,light,15)
    tube(sail,[spine(u,.897),spine(u+.53/17,.923),spine(u+1/17,.903)],.041,0xffc166,8)
  }
  tube(root,[[-1.042,1.024,0],[-1.936,1.433,0]],.41,skin)
  oval(skull,[-2.143,1.441,0],[.732,.523,.506],skin,27)
  oval(skull,[-2.731,1.409,0],[.638,.305,.376],skin,21)
  oval(skull,[-2.622,.883,0],[.689,.111,.337],light,20).rotation.z=.184
  eye(skull,-2.334,1.584,.466,.091)
  for(const s of [-1,1]){
    oval(skull,[-3.109,1.479,s*.278],.044,0x241711,9)
    for(let j=0;j<11;j++){
      const x=-3.21+.092*j,z=s*(.202+.118*sin(j*.271))
      spike(teeth,[x,1.322,z],[x+.043,j===3?.851:1.023+.01*j,z],j===3?.084:.042,0xffeac3)
    }
  }
  batch(root)
  for(const node of Object.values(targets))batch(node)
  const frames={
    sail:[0.217,2.489,0,4.013,-0.207,0.319],
    teeth:[-2.782,1.117,0.283,1.811,-0.226,0.069],
    skull:[-2.133,1.548,0.361,2.678,-0.768,0.347]
  }
  function update(t=0,id=''){
    root.rotation.y=id?0:.118*sin(.537*t)

  }
  function view(id,aspect=1){
    return camera(frames[id]||[0.286,1.739,0,Math.max(8.7/aspect,5.47)*Math.min(aspect,1),-0.412,0.349])
  }
  update()
  return {root,targets,view,update}
}
