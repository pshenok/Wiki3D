import {scene} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,camera,batch,group,oval,tube,sheet}=scene()
  const snout=part('snout',[-2.71,0.043,0])
  const eyes=part('eyes',[-1.323,0.198,0.638])
  const fin=part('fin',[3.126,0,0])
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
  const skin=0x32638d,belly=0xaddaca
  oval(root,[.163,.093,0],[2.424,.915,.759],skin,33)
  oval(root,[-.2,-.246,0],[1.858,.633,.639],belly,25)
  tube(root,[[.763,.092,0],[1.941,.095,0],[3.06,-.033,0]],u=>.709-.568*u,skin,35,18)
  tube(snout,[[-1.541,.184,0],[-2.358,.072,0],[-3.644,.038,0]],t=>.5*(1-.934*t)**1.492,skin,22,15)
  tube(snout,[[-1.842,-.164,0],[-2.576,-.109,0],[-3.562,-.04,0]],t=>.211-.185*t,belly,23)
  for(const s of [-1,1]){
    for(let k=0;k<13;k++){
      const x=-3.487+k*.084,z=s*(.048+.006*k)
      spike(snout,[x,.045,z],[x+.009,-.049-.004*k,z],.025,0xffedc4)
    }
    oval(eyes,[-1.382,.265,.539*s],[.283,.291,.094],0x97cfc7,21)
    for(let j=0;j<=1;j++){
      const f=1-j*.43
      oval(root,[-.066+1.696*j,-.711+.369*j,s*(1.019-.411*j)],[.323*f,.118*f,1.007*f],skin,22).rotation.set(.441*s,-.743*s,0)
    }
  }
  eye(eyes,-1.439,.279,.59,.208)
  sheet(root,17,12,(u,v)=>[-.141+v*(1-u)*1.116+1.062*u, .76+.826*u,.135*sin(v*PI)*(1-u)],skin)
  for(const s of [-1,1]){
    const g=group(fin,[2.891,-.019,0])
    tube(g,[[0,0,0],[.266,s*.637,0],[.828,s*1.163,0]],u=>.296*(1-.979*u),skin,23,13).scale.z=.376
    oval(g,[.251,s*.429,0],[.217,.577,.074],skin,19).rotation.z=-s*.582
    batch(g)
  }
  batch(root)
  for(const node of Object.values(targets))batch(node)
  const frames={
    snout:[-2.71,0.043,0,2.863,-0.482,0.232],
    eyes:[-1.323,0.198,0.638,1.825,-0.52,0.163],
    fin:[3.126,0,0,3.474,0.418,0.34]
  }
  function update(t=0,id=''){
    root.rotation.y=id?0:.118*sin(.537*t)
    fin.position.x=2.89*(1-cos(.148*sin(t*2.76)))
    fin.rotation.y=.148*sin(t*2.76)
    fin.position.z=2.89*sin(fin.rotation.y)
  }
  function view(id,aspect=1){
    return camera(frames[id]||[-0.157,0.172,0,Math.max(8.83/aspect,4.551)*Math.min(aspect,1),-0.451,0.379])
  }
  update()
  return {root,targets,view,update}
}
