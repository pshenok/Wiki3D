import {scene,curve,points,TAU,V} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,paint,add,oval,tube,rim,sheet,batch,show,camera}=scene()
  const horns=part('horns',[2.338,.21,1.069]),windward=part('windward',[-.257,.548,-1.469])
  const slip=part('slipface',[.23,.628,.417]),grains=part('saltation',[-1.231,1.441,-.821])
  // Wind blows toward positive Z. The shallow ramp and steep slipface
  // meet at the crest and taper into a pair of downwind horns.
  const at=(u,v,up=0)=>{
    const h=1.168*Math.max(0,1-u*u)**1.116
    const crest=-.479+2.847*u*u
    return [2.773*u,h*(1-Math.abs(v))+up,crest+h*(v<0?2.53:1.46)*v]
  }
  for(const s of [-1,1]){
    for(const [a,b] of [[-.99,-.7],[-.7,.7],[.7,.99]]){
      const g=a===-.7?(s<0?windward:slip):horns
      sheet(g,41,7,(u,v)=>at(a+u*(b-a),v*s),s<0?0xf6c274:0xe78b44)
      if(s>0)tube(g,points(42,t=>at(a+t*(b-a),0,.001)),.024,0xffdc99,56)
      for(let i=1;i<14;i++){
        let v=s*i/14
        tube(g,points(35,t=>at(a+t*(b-a),v,.004)),t=>.009*(1-(a+t*(b-a))**2),s>0?0xda813b:0xffd592,38,5)
      }
    }
  }
  const ground=group()
  const edge=(u,r,y)=>[r*3.517*cos(TAU*u),y,r*3.673*sin(TAU*u)]
  sheet(ground,94,5,(u,v)=>edge(u,v,-.008),0xd89f58,true)
  sheet(ground,94,1,(u,v)=>edge(u,1,-.008-v*.25),0xba753f,true)
  sheet(ground,94,2,(u,v)=>edge(u,v,-.258),0xaa6039,true)
  batch(horns)
  batch(windward)
  batch(slip)
  const flow=[]
  for(const u of [-.51,0,.51]){
    const path=curve(points(33,t=>{
      const [x,y,z]=at(u,-1+t)
      return [x,y+.551,z]
    }).concat([[u*2.773,at(u,0)[1]+.601,at(u,0)[2]+.968],[u*2.773,1.452,2.251]]))
    tube(grains,path,.015,0xb0edff)
    tube(grains,[path.getPointAt(.927).toArray(),path.getPointAt(1).toArray()],t=>.103*(1-t),0x97e1ff,4)
    for(let i=0;i<8;i++){
      const particle=oval(grains,[0,0,0],.045,i%2?0xfff3c3:0xff911d,8)
      flow.push({particle,u:u+.138*sin(i*4.15),shift:i*.137})
    }
  }
  function update(t=0){
    for(const {particle,u,shift} of flow){
      const v=(t*.373+shift)%1
      particle.position.set(...at(u,v-1,.054+.273*Math.abs(sin(4*PI*v))))
    }
  }
  const frames={horns:[0,.225,.317,6.66,.13,1.127],windward:[0,.541,-1.243,5.816,2.864,.62],
    slipface:[0,.465,.582,5.147,.136,.35],saltation:[-.141,.819,-1.074,4.576,-1.283,.353]}
  const view=id=>camera(frames[id]||[0,.338,-.093,8.174,.568,.765])
  update()
  return {root,targets,update,view}
}
