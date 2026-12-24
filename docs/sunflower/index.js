import {scene,points,TAU} from '../lib/organics.js'
const {sin,cos,PI,sqrt}=Math
export function create(){
  const {root,targets,part,camera,batch,oval,tube,sheet}=scene()
  const rays=part('rays',[1.64,1.37,0]),disk=part('disk',[-.63,.79,.325])
  const bracts=part('bracts',[-1.172,-.73,-.35]),stem=part('stem',[.14,-1.82,-.51])
  function blade(g,a,start,len,w,z,c,tip){
    const point=(u,v)=>{
      const r=start+u*len,off=(v*2-1)*w*sin(PI*u)**.69
      return [r*cos(a)-off*sin(a),r*sin(a)+off*cos(a),z+tip*u*u+.124*sin(4*u)+off*off*.81]
    }
    sheet(g,17,6,point,c)
    tube(g,points(8,t=>point(t*.87,.5)),t=>.014*(1-.89*t),c,10,5)
  }
  for(let i=0;i<34;i++){
    const a=i*TAU/34
    blade(rays,a,.99,1.28+.163*sin(i*5),.243,i%2?-.02:-.135,[0xf5a012,0xffd826,0xffbc17][i%3],.31*sin(i*7))
  }
  oval(disk,[0,0,.016],[1.213,1.213,.301],0x6c391f,39)
  for(let i=0;i<382;i++){
    const a=i*PI*(3-sqrt(5)),r=.059*sqrt(i+.3)
    const z=.026+.296*sqrt(1-(r/1.215)**2)
    const x=r*cos(a),y=r*sin(a)
    const tip=oval(disk,[x,y,z],[.057,.057,.091],r>1.05?0xe38319:[0x623322,0x7b4022,0x442315][i%3],7)
    tip.rotation.set(-.19*y,.19*x,0)
    if(r>.82)oval(disk,[x,y,z+.083],.027,0xffcd41,6)
  }
  oval(bracts,[0,0,-.236],[1.15,1.15,.331],0x427f39,28)
  for(let i=0;i<21;i++)blade(bracts,i*TAU/21,.35,1.24,.254,-.516, i%2?0x598b32:0x77a538,-.12)
  tube(stem,[[0,-3.24,-.49],[.128,-1.76,-.51],[0,-.44,-.691],[0,0,-.381]],.126,0x659e35)
  for(let s of [-1,1]){
    const y=s>0?-2.44:-2.92
    const f=(u,v)=>[s*1.67*u+.092,y+.345*sin(PI*u)+.31*u+(v-.5)*.61*sin(PI*u),-.51+.84*u+.69*(.5-v)*sin(PI*u)]
    sheet(stem,19,6,f,0x468837)
    tube(stem,points(10,u=>f(u,.5)),.024,0x90bf52)
  }
  const frames={rays:[.63,.42,0,4.25,.41,.12],disk:[0,0,.25,2.83,.27,.12],bracts:[0,0,-.39,3.52,2.86,-.25],stem:[0,-2.01,-.47,3.83,.49,-.35]}
  function move(t){rays.rotation.z=.005*sin(t)}
  for(const node of Object.values(targets))batch(node)
  function update(t=0,id=''){
    root.rotation.y=id?0:.14*sin(.48*t)
    move(t,id)
  }
  function view(id,aspect=1){
    return camera(frames[id]||[0,-0.42,0,Math.max(5.29/aspect,6.08)*Math.min(1,aspect),0.32,0.09])
  }
  update()
  return {root,targets,view,update}
}
