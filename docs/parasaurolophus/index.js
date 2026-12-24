import {scene} from '../lib/organics.js'
const {sin,sqrt}=Math
export function create(){
  const {root,targets,part,camera,batch,oval,tube}=scene()
  const crest=part('crest',[-1.862,3.578,0])
  const bill=part('bill',[-3.074,2.545,0])
  const limbs=part('limbs',[0.624,0.868,0.469])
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
  const skin=0x5b956c,shade=0x326655
  oval(root,[0,1.722,0],[1.688,.975,.787],skin,28)
  tube(root,[[.791,1.944,0],[2.15,1.57,0],[3.326,1.107,0],[4.674,.898,.281]],u=>.697*(1-.959*u)**1.51,skin,33,17)
  tube(root,[[-.863,1.912,0],[-1.795,2.192,0],[-2.342,2.896,0]],u=>.53-.28*u,skin,27,18)
  oval(root,[-2.548,2.996,0],[.576,.444,.439],skin,26)
  eye(root,-2.781,3.051,.399,.088)
  oval(bill,[-2.921,2.729,0],[.489,.266,.334],skin,19).rotation.z=.681
  oval(bill,[-3.204,2.482,0],[.397,.139,.417],0xd0a343,21)
  oval(bill,[-3.187,2.364,0],[.353,.089,.398],0x957031,18)
  const arc=[[-2.826,3.186,0],[-2.432,3.391,0],[-1.579,3.662,0],[-.957,3.766,0]]
  tube(crest,arc,t=>.236-.115*t,0xd96636,34,19)
  oval(crest,arc[3],.125,0xe38b3d,16)
  for(const s of [-1,1])tube(crest,arc.map(([x,y],j)=>[x,y,(.234-.038*j)*s]),.037,0xffc562)
  for(let i=-5;i<=5;i++)oval(root,[i*.222,1.713+.96*sqrt(1-(i*.222/1.688)**2),0],[.081,.113,.131],shade,10)
  legs(limbs,-1.147,.468,1.557,.205,shade,.131)
  legs(limbs,.846,.535,1.788,.356,skin,-.161)
  batch(root)
  for(const node of Object.values(targets))batch(node)
  const frames={
    crest:[-1.862,3.578,0,2.536,-0.458,0.24],
    bill:[-3.074,2.545,0,1.741,-0.881,0.354],
    limbs:[0.624,0.868,0.469,3.69,-0.48,0.1]
  }
  function update(t=0,id=''){
    root.rotation.y=id?0:.118*sin(.537*t)

  }
  function view(id,aspect=1){
    return camera(frames[id]||[0.353,1.872,0,Math.max(9/aspect,5.21)*Math.min(aspect,1),-0.461,0.263])
  }
  update()
  return {root,targets,view,update}
}
