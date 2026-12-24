import {scene} from '../lib/organics.js'
const {sin,cos,sqrt}=Math
export function create(){
  const {root,targets,part,camera,batch,oval,tube}=scene()
  const neck=part('neck',[-2.747,2.628,0])
  const teeth=part('teeth',[-4.72,3.319,0.186])
  const tail=part('tail',[3.924,1.646,0.2])
  function eye(g,x,y,z,r){
    for(const s of [-1,1]){
      oval(g,[x,y,z*s],[r,r,.79*r],0xf7b438,15)
      oval(g,[x-.08*r,y,(z+.52*r)*s],[.71*r,.77*r,.36*r],0x141726,13)
      oval(g,[x-.31*r,y+.31*r,(z+.81*r)*s],r*.231,0xfff8df,8)
    }
  }
  function legs(g,x,z,h,r,c,f=0){
    for(const s of [-1,1]){
      const k=z*s
      oval(g,[x,h*.81,k],[1.39*r,.47*h,1.22*r],c,19)
      tube(g,[[x,h*.86,k],[x+f,h*.44,k],[x-.04,.64*r,k]],u=>r*(1.28-.43*u),c,18,14)
      oval(g,[x-.093,.64*r,k],[1.25*r,.76*r,1.19*r],c,16)
      for(const m of [-1,0,1])oval(g,[x-.093-r*(.99-.18*m*m),.39*r,k+.624*r*m],[.45*r,.39*r,.361*r],0xdcc397,11)
    }
  }
  function spike(g,a,b,r,c){
    tube(g,[a,b],u=>r*(1-.978*u),c,6,12)
  }
  const skin=0x508797,light=0x96c7ad
  oval(root,[0,1.617,0],[1.727,1.067,.796],skin,34)
  oval(root,[0,1.245,0],[1.338,.816,.708],light,22)
  for(const x of [-1.044,1.018])legs(root,x,.534,x<0?1.54:1.86,.329,skin)
  tube(neck,[[-.91,1.941,0],[-2.115,2.386,0],[-3.379,2.836,0],[-4.191,3.553,0]],u=>.194+.335*(1-u)**2,skin,46,19)
  oval(neck,[-4.366,3.544,0],[.422,.262,.236],skin,23).rotation.z=.37
  oval(neck,[-4.647,3.433,0],[.289,.137,.213],light,20)
  eye(neck,-4.327,3.605,.218,.056)
  oval(teeth,[-4.603,3.189,0],[.301,.063,.181],skin,20).rotation.z=.237
  for(let j=-8;j<=8;j++){
    const x=-4.661-.212*cos(j*.177),z=.179*sin(j*.177)
    tube(teeth,[[x,3.401,z],[x-.045,3.213,z]],.014,0xfff5cd,5,7)
  }
  tube(tail,[[.875,1.992,0],[2.054,1.733,0],[4.123,1.607,.231],[5.846,1.81,-.453],[6.416,2.132,-.822]],u=>.027+.652*(1-u)**2.47,skin,64,18)
  for(let j=-4;j<=4;j++){
    const x=j*.288
    spike(root,[x,1.603+sqrt(1-(x/1.731)**2),0],[x+.058,1.817+sqrt(1-(x/1.731)**2),0],.072,0x21516b)
  }
  batch(root)
  for(const node of Object.values(targets))batch(node)
  const frames={
    neck:[-2.747,2.628,0,4.54,-0.28,0.24],
    teeth:[-4.72,3.319,0.186,1.162,-0.39,0.1],
    tail:[3.924,1.646,0.2,5.265,0.493,0.443]
  }
  function update(t=0,id=''){
    root.rotation.y=id?0:.118*sin(.537*t)

  }
  function view(id,aspect=1){
    return camera(frames[id]||[0.41,1.83,0,Math.max(12.42/aspect,6.12)*Math.min(aspect,1),-0.367,0.191])
  }
  update()
  return {root,targets,view,update}
}
