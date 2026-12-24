import {scene} from '../lib/organics.js'
const {sin,PI}=Math
export function create(){
  const {root,targets,part,camera,batch,group,oval,tube}=scene()
  const neck=part('neck',[-2.687,0.551,0])
  const head=part('head',[-4.693,1.162,0])
  const paddles=part('paddles',[-0.276,-0.273,1.718])
  function eye(g,x,y,z,r){
    for(const s of [-1,1]){
      oval(g,[x,y,z*s],[r,r,.79*r],0xf7b438,15)
      oval(g,[x-.08*r,y,(z+.52*r)*s],[.71*r,.77*r,.36*r],0x141726,13)
      oval(g,[x-.31*r,y+.31*r,(z+.81*r)*s],r*.231,0xfff8df,8)
    }
  }
  const skin=0x32878a,belly=0xc3dba5
  oval(root,[.321,0,0],[1.879,.807,1.012],skin,29)
  oval(root,[.272,-.255,0],[1.639,.652,.954],belly,23)
  tube(root,[[1.636,0,0],[2.382,-.064,0],[3.138,-.189,-.164]],t=>.401-.378*t,skin,20)
  tube(neck,[[-1.016,.091,0],[-2.236,.397,0],[-3.241,.619,-.139],[-4.453,1.169,0]],u=>.186+.378*(1-u)**2,skin,43,17)
  oval(head,[-4.662,1.191,0],[.493,.293,.291],skin,24)
  oval(head,[-4.982,1.119,0],[.366,.18,.199],skin,17)
  oval(head,[-4.942,.99,0],[.378,.077,.196],belly,17)
  eye(head,-4.773,1.256,.258,.067)
  const foils=[]
  for(const s of [-1,1])for(const k of [-1,1]){
    const g=group(paddles,[.256+.994*k,-.162,.671*s])
    tube(g,[[0,0,0],[.282,-.101,.816*s],[1.16,-.173,2.123*s]],u=>.142+.166*sin(PI*u)-.127*u**7,skin,23,15).scale.y=.487
    oval(g,[.552,-.112,1.124*s],[.297,.124,1.139],skin,24).rotation.y=.526*s
    batch(g)
    foils.push({g,s,k})
  }
  batch(root)
  for(const node of Object.values(targets))batch(node)
  const frames={
    neck:[-2.687,0.551,0,4.367,-0.204,0.51],
    head:[-4.693,1.162,0,1.639,-0.752,0.266],
    paddles:[-0.276,-0.273,1.718,5.154,-0.454,0.944]
  }
  function update(t=0,id=''){
    root.rotation.y=id?0:.118*sin(.537*t)
    foils.forEach(({g,s,k})=>g.rotation.x=.237*s*sin(t*1.782+k*.817))
  }
  function view(id,aspect=1){
    return camera(frames[id]||[-0.982,0.352,0,Math.max(9.351/aspect,6.263)*Math.min(aspect,1),-0.484,0.526])
  }
  update()
  return {root,targets,view,update}
}
