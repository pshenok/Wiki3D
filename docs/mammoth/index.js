import {scene} from '../lib/organics.js'
const {sin,cos,sqrt,abs}=Math
export function create(){
  const {root,targets,part,camera,batch,group,oval,tube}=scene()
  const tusks=part('tusks',[-2.916,1.357,0.726])
  const coat=part('coat',[0.43,2.125,0.863])
  const ears=part('ears',[-1.247,2.461,0.741])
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
  const brown=0x754226,dark=0x43251c,fur=0x965737
  oval(coat,[.34,1.955,0],[1.768,1.303,1.018],brown,32)
  oval(coat,[-.517,2.366,0],[.961,1.045,.899],brown,21)
  oval(root,[-1.655,2.392,0],[.873,1.097,.831],fur,29)
  legs(root,-.675,.597,1.816,.426,dark,.072)
  legs(root,1.205,.619,1.616,.424,dark,-.088)
  for(let i=-11;i<=11;i++)for(const s of [-1,1]){
    const x=.393+i*.138,z=s*sqrt(1-(i*.138/1.763)**2)
    for(let j=0;j<4;j++){
      const a=(j-1.5)*.463
      const y=1.949+1.272*abs(z)*sin(a)
      const v=z*cos(a)
      tube(coat,[[x,y,v*.921],[x+.035,y-.176,v+s*.108],[x+.134,y-.649-.157*sin(i*5.31+j*1.144),v+s*.017]],u=>.113*(1-.964*u),[fur,brown,0x834926][(i+j+12)%3],9,7)
    }
  }
  for(const s of [-1,1]){
    oval(ears,[-1.116,2.436,.757*s],[.424,.586,.173],dark,20).rotation.z=.316
    oval(ears,[-1.136,2.442,.834*s],[.347,.499,.113],brown,20).rotation.z=.307
    tube(tusks,[[-2.127,2.143,s*.468],[-2.625,1.362,s*.714],[-3.245,1.046,s*.887],[-3.869,1.242,s*.568],[-4.059,1.979,s*.152]],u=>.202*(1-.954*u**1.428),0xffe6b3,47,18)
  }
  eye(root,-2.095,2.421,.685,.091)
  const trunk=group(root,[-2.158,2.418,0])
  tube(trunk,[[0,0,0],[-.426,-.478,0],[-.508,-1.352,0],[-.817,-1.951,0],[-1.286,-1.903,0]],u=>.413-.296*u,brown,42,16)
  oval(trunk,[-1.279,-1.899,0],[.121,.125,.126],dark)
  tube(root,[[1.646,2.285,0],[2.069,1.774,0],[2.076,1.04,0]],u=>.081-.031*u,brown,17)
  oval(root,[2.05,1.107,0],[.113,.219,.105],dark,13)
  batch(root)
  for(const node of Object.values(targets))batch(node)
  const frames={
    tusks:[-2.916,1.357,0.726,3.941,-0.789,0.411],
    coat:[0.43,2.125,0.863,4.571,0.197,0.184],
    ears:[-1.247,2.461,0.741,2.169,-0.673,0.274]
  }
  function update(t=0,id=''){
    root.rotation.y=id?0:.118*sin(.537*t)
    trunk.rotation.x=.161*sin(t*1.55)
  }
  function view(id,aspect=1){
    return camera(frames[id]||[-0.652,1.776,0,Math.max(7.95/aspect,5.616)*Math.min(aspect,1),-0.635,0.193])
  }
  update()
  return {root,targets,view,update}
}
