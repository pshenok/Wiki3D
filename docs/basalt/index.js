import {scene,curve,points,TAU,V} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,paint,add,oval,tube,rim,sheet,batch,show,camera}=scene()
  const sides=part('columns',[.151,.53,.301]),tops=part('polygons',[-1.431,1.733,-1.262])
  const joints=part('joints',[1.88,.308,1.118]),erosion=part('erosion',[-1.418,-.828,1.737])
  const face=[0x46546d,0x333754,0x536382,0x5d6980,0x495675].map(c=>paint(c,{flatShading:true}))
  const colors=[0x8d9db9,0x7288af,0x808aa2,0xa7b6cc]
  const r=.359
  // Regular hexagons tile a horizontal cooling surface. Thin dark rims
  // emphasize the crack pattern between contiguous prisms.
  for(let i=-5;i<=5;i++)for(let j=-4;j<=4;j++){
    const x=r*1.5*i,z=r*Math.sqrt(3)*(j+.5*(Math.abs(i)%2))
    if(x*x/9.213+(z+.45)**2/7.189>1)continue
    const n=(i+6)*13+j+5
    const terrace=z+.489*sin(2.416*x)
    const h=(terrace<-.45?1.92:terrace<.18?1.32:terrace<.91?.224:-.934)+.321*cos(4.618*n)-.153*x
    const p=(u,k,y)=>[x+k*r*cos(u*TAU),y,z+k*r*sin(u*TAU)]
    const front=h<-.43
    const body=front?erosion:sides,cap=front?erosion:tops
    sheet(body,6,1,(u,v)=>p(u,.953,-1.842+v*(h+1.788)),face[n%5],true)
    sheet(cap,6,1,(u,v)=>p(u,.865+.087*v,h-.056*v),colors[n%4],true)
    sheet(cap,6,1,(u,v)=>p(u,.867*v,h),colors[(n+3)%4],true)
    sheet(joints,6,1,(u,v)=>p(u,.924+.076*v,h-.069),0x222339,true)
    sheet(joints,6,1,(u,v)=>p(u,v,-1.842),0x222339,true)
  }
  const shore=group()
  const edge=(u,v,y)=>[3.477*v*cos(u*TAU),y,3.389*v*sin(u*TAU)]
  sheet(shore,81,3,(u,v)=>edge(u,v,-1.491),0x138ca5,true)
  sheet(shore,81,1,(u,v)=>edge(u,1,-1.491-v*.366),0x116683,true)
  sheet(shore,81,3,(u,v)=>edge(u,v,-1.857),0x105574,true)
  for(let i=0;i<48;i++){
    const a=i*2.398,r=2.621+.469*sin(i*4.317)
    const x=r*cos(a),z=r*sin(a)
    tube(shore,[[x-.181,-1.487,z],[x,-1.481,z+.06],[x+.212,-1.487,z+.014]],t=>.021*sin(PI*t),0x69cfd4,6,5)
  }
  for(const g of [sides,tops,joints,erosion,shore])batch(g)
  function update(t=0,id=''){
    root.rotation.y=id?0:.176*sin(.386*t)
    shore.visible=id!=='joints'
  }
  const frames={columns:[-.466,.346,.034,4.512,.181,.134],polygons:[-.842,1.357,-1.17,4.719,.383,1.248],
    joints:[.942,.214,.608,3.584,.224,1.468],erosion:[-.311,-.74,1.467,4.918,.273,.663]}
  const view=id=>camera(frames[id]||[0,.028,0,8.173,.484,.492])
  update()
  return {root,targets,update,view}
}
