import {scene} from '../lib/organics.js'
const {sin,cos,PI,exp}=Math
export function create(){
  const {root,targets,part,camera,batch,group,oval,tube,sheet}=scene()
  const head=part('head',[-2.85,1.01,0.15])
  const plates=part('plates',[0.18,2.78,0])
  const spikes=part('spikes',[3.53,1.08,0])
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
  const skin=0x56847c,belly=0xacb46b
  oval(root,[.09,1.46,0],[1.96,1,.831],skin,30)
  oval(root,[-.24,1.19,0],[1.574,.859,.739],belly,24)
  tube(root,[[-1.33,1.57,0],[-1.99,1.22,0],[-2.62,.994,0]],u=>.48-.249*u,skin,23,16)
  oval(head,[-2.754,1.016,0],[.43,.31,.341],skin,24)
  oval(head,[-3.095,.941,0],[.265,.147,.223],0xd2b563,18)
  eye(head,-2.846,1.113,.291,.078)
  legs(root,.96,.529,1.65,.341,skin,.134)
  legs(root,-1.132,.493,1.21,.262,skin,.129)
  tube(root,[[1,1.79,0],[2.22,1.364,0],[3.447,1.073,0],[4.46,1.212,0]],u=>.631-.56*u,skin,34,16)
  for(let i=0;i<17;i++){
    const u=i/16,x=-2.336+5.411*u
    const y=1.17+1.26*exp(-.584*(x-.096)**2)
    const h=.226+1.14*exp(-.4*(x-.614)**2)
    const s=i%2?1:-1
    const g=group(plates,[x,y-.272,s*.104])
    g.rotation.x=s*.21
    g.rotation.z=-.115*x
    sheet(g,22,14,(a,t)=>{
      const r=.282*(.64+.36*h)*(1-t)**.685*(1+1.92*t)
      return [r*cos(a*2*PI),t*(h+.26),.294*r*sin(a*2*PI)]
    },i%3?0xd85639:0xf48649,true)
    for(const f of [-1,1])tube(g,[[0,0,f*.072],[0,h*.51,f*.079],[0,h+.19,0]],.013,0xfcb471,9)
    batch(g)
  }
  for(const s of [-1,1])for(const x of [3.401,3.993]){
    spike(spikes,[x,1.144,0],[x+.31,1.619,s*.957],.154,0xf2db9c)
  }
  batch(root)
  for(const node of Object.values(targets))batch(node)
  const frames={
    head:[-2.85,1.01,0.15,1.98,-0.62,0.26],
    plates:[0.18,2.78,0,4.66,-0.25,0.34],
    spikes:[3.53,1.08,0,2.85,0.91,0.63]
  }
  function update(t=0,id=''){
    root.rotation.y=id?0:.118*sin(.537*t)

  }
  function view(id,aspect=1){
    return camera(frames[id]||[0.58,1.75,0,Math.max(9.2/aspect,5.5)*Math.min(aspect,1),-0.47,0.29])
  }
  update()
  return {root,targets,view,update}
}
