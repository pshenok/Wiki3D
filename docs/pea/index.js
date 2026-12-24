import {scene,TAU,points} from '../lib/organics.js'
const {sin,cos,PI}=Math
const ivory=0xffffdf
export function create(){
  const {root,targets,part,oval,tube,sheet,batch}=scene()
  const valves=part('valves',[-1.563,0.421,-0.351])
  const seams=part('seams',[0.754,0.26,0.261])
  const seeds=part('seeds',[0.127,0.586,0.538])
  const green=0x448619,lime=0x9ace2f,edge=0xd3e765
  const axis=u=>.444-.812*sin(u*PI)+.327*u
  const w=u=>.847*sin(PI*u)**.47*(1+.03*cos(PI*u*14))
  // Two valves spread apart along one edge.
  const at=(u,v,s,depth=0)=>{
    const a=PI*v
    const x=w(u)*(1-cos(a)),z=w(u)*sin(a)
    return [axis(u)+x*(s>0?.999:-.937),3.853-7.718*u,.096+x*(s>0?.135:-.351)-z*.827+depth]
  }
  for(const s of [-1,1]){
    sheet(valves,98,23,(u,v)=>at(u,v,s),s<0?0x689f1e:0x81b42c)
    tube(seams,points(91,u=>at(u,1,s)),.055,edge,82)
    for(let i=1;i<29;i++){
      tube(valves,points(14,v=>at(i/31+.034*v,.02+.951*v,s,.014)),.014,i%2?lime:green,16,5)
    }
  }
  tube(seams,points(74,u=>at(u,0,1)),.062,green,79)
  tube(seams,[[.44,3.7,.15],[.487,4.117,.027],[.156,4.613,-.248]],u=>.17-.062*u,green,22)
  for(let i=0;i<5;i++){
    const a=i*TAU/5
    tube(valves,[[.441,3.966,.129],[.336+.334*cos(a),3.68,.328*sin(a)],[.12+.69*cos(a),3.264,.314*sin(a)]],u=>.023+.183*sin(PI*u),green,21,9)
  }
  tube(seams,[[.659,-3.714,.061],[.967,-4.016,-.126],[1.16,-3.993,-.154]],u=>.091-.077*u,green,22)
  for(let j=0;j<6;j++){
    const u=.145+j*.14,r=.48+.056*sin(j*.713),y=3.854-7.718*u,x=axis(u)+w(u)*.88
    oval(seeds,[x,y,.149],[r,r*.971,r*.942],j%2?0xb9dd38:0xaed52b,27)
    tube(seeds,[at(u,0,1),[x-.528,y+.017,.22],[x-.391,y,.389]],.072,edge,14)
    oval(seeds,[x-.374,y,.403],[.077,.14,.071],ivory)
  }
  for(const g of Object.values(targets))batch(g)
  function update(t=0){

    phase=t
  }
  let phase=0
  const frames={
    valves:[-1,0.41,0,3.92,5.14,-0.71,0.212],
    seams:[0.51,0.454,0,3.5,5.42,0.463,0.31],
    seeds:[0,0,0,2.62,4.94,-0.434,0.076]
  }
  function view(id,aspect=1){
    const [x,y,z,w,h,yaw,pitch]=frames[id]||[0,0.252,0,4.716,9.48,-0.205,0.047]
    return {center:[x,y,z],span:Math.max(w/aspect,h)*Math.min(1,aspect),yaw:yaw+(id?0:.104*Math.sin(phase*.354)),pitch}
  }
  update()
  return {root,targets,update,view}
}
