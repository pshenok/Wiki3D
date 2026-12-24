import {scene} from '../lib/organics.js'
const {sin,cos}=Math
export function create(){
  const {root,targets,part,camera,batch,group,oval,tube}=scene()
  const horns=part('horns',[-2.736,2.32,0.424])
  const frill=part('frill',[-1.765,2.417,0])
  const beak=part('beak',[-3.318,1.143,0])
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
  const skin=0x708b60,ivory=0xffe5ae
  oval(root,[.118,1.52,0],[1.893,1.167,.995],skin,32)
  tube(root,[[1,1.694,0],[2.14,1.412,0],[3.171,.891,.326],[3.88,.84,.575]],u=>.629-.587*u,skin,24,17)
  for(const x of [-1.061,1.173])legs(root,x,.683,1.47,.37,skin,x<0?.193:-.141)
  oval(root,[-2.267,1.68,0],[1.241,.723,.731],0x829751,25).rotation.z=.393
  oval(root,[-2.753,1.213,0],[.583,.417,.481],skin,20)
  const shield=group(frill,[-1.786,2.233,0])
  shield.rotation.z=-.426
  oval(shield,[0,0,0],[.203,1.204,1.172],0xaf6c39,36)
  oval(shield,[-.09,0,0],[.174,1.087,1.024],0xd5a03c,32)
  for(let j=-9;j<=9;j++){
    const a=j*.244
    spike(shield,[0,1.115*cos(a),1.124*sin(a)],[0,1.341*cos(a),1.279*sin(a)],.116,ivory)
  }
  for(const s of [-1,1]){
    oval(shield,[-.201,.481,s*.471],[.064,.35,.269],0xb65235,21)
    tube(horns,[[-2.226,2.053,.468*s],[-2.676,2.553,.584*s],[-3.299,2.837,.714*s]],u=>.212*(1-.984*u),ivory,23,17)
  }
  batch(shield)
  eye(root,-2.392,1.934,.692,.108)
  spike(horns,[-2.966,1.613,0],[-3.233,2.123,0],.207,ivory)
  oval(beak,[-3.153,1.149,0],[.359,.291,.314],0x48372d,22)
  tube(beak,[[-3.265,1.266,0],[-3.54,1.087,0],[-3.462,.925,0]],u=>.221-.206*u,0x70523b,16,12)
  batch(root)
  for(const node of Object.values(targets))batch(node)
  const frames={
    horns:[-2.736,2.32,0.424,2.989,-0.52,0.256],
    frill:[-1.765,2.417,0,3.55,-1.198,0.298],
    beak:[-3.318,1.143,0,1.719,-0.947,0.16]
  }
  function update(t=0,id=''){
    root.rotation.y=id?0:.118*sin(.537*t)

  }
  function view(id,aspect=1){
    return camera(frames[id]||[0.1,1.66,0,Math.max(8.66/aspect,5.47)*Math.min(aspect,1),-0.95,0.425])
  }
  update()
  return {root,targets,view,update}
}
