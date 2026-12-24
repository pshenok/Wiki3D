import {scene,points,TAU} from '../lib/organics.js'
const {sin,cos,PI,exp}=Math
export function create(){
  const {root,targets,part,camera,batch,group,oval,tube,sheet}=scene()
  const fins=part('flippers',[-.176,-.676,2.117]),bumps=part('tubercles',[-3.242,.221,.581])
  const throat=part('pleats',[-2.575,-.566,.284]),tail=part('flukes',[3.293,.24,1.161])
  const base=0x274464
  function pt(u,a,r=1){
    const rad=(1.212-1.087*u)*sin(PI*u)**.354+.184*u
    return [-3.91+6.788*u,rad*cos(a)*r*(.81+.22*sin(PI*u))-.09*cos(PI*u),rad*r*sin(a)]
  }
  for(let s of [-1,1]){
    const lip=u=>1.99-.387*exp(-24*u)+.365*sin(3.312*PI*u)
    sheet(root,99,29,(u,v)=>pt(u,s*lip(u)*v),base)
    sheet(root,99,19,(u,v)=>pt(u,s*(lip(u)+(PI-lip(u))*v)),0xb8d3de)
    tube(root,points(31,t=>pt(.344*t,s*(1.465+.411*sin(t*2.015)),1.016)),.031,0x101824,30,6)
    const eye=pt(.314,s*1.858,1.013)
    oval(root,eye,.086,0x101928,14)
    oval(root,[eye[0]-.034,eye[1]+.036,eye[2]+s*.064],.025,0xd9f9ff,9)
    for(let row of [0,1])for(let j=0;j<10;j++){
      const u=.026+j*.022
      oval(bumps,pt(u,s*(.517+row*.756+.098*sin(j*2)),.999),.061+.017*sin(j),0x42617c,9)
    }
    for(let j=0;j<9;j++)tube(throat,points(28,t=>{
      const u=.034+.448*t
      return pt(u,s*(PI-(.03+j*.109)*sin(PI*(t+.166)/1.35)),1.003)
    }),t=>.014*sin(t*PI)**.44,0x5e829a,29,5)
    const pad=group(fins,[-1.239,-.29,s*.721])
    sheet(pad,32,14,(u,v)=>{
      const width=.391*(1-.384*u)*sin(PI*u)**.39
      return [1.501*u+width*cos(TAU*v),-.532*sin(2.15*u)+width*.27*sin(TAU*v),s*2.37*u]
    },0xeaf5fe)
    for(let i=0;i<11;i++){
      const u=.11+i*.078
      oval(pad,[1.501*u-.383*(1-.384*u)*sin(PI*u)**.39,-.531*sin(2.15*u),s*2.37*u],.064,0xeaf5fe,9)
    }
    batch(pad)
  }
  sheet(root,17,14,(u,v)=>[1.604+.412*u+.411*(1-u)*cos(v*TAU),.517+.429*u,.129*(1-u)*sin(v*TAU)],base)
  const pivot=group(tail,[2.708,.09,0])
  oval(pivot,[.168,0,0],[.319,.176,.21],base)
  for(let s of [-1,1])for(let b of [-1,1]){
    sheet(pivot,46,12,(u,v)=>{
      const width=(1-u)**.79*(.286+.411*sin(PI*u)**.612)
      return [.334+.518*u+.214*u*u-width*cos(v*PI),b*width*.261*sin(PI*v)+.063*sin(PI*u),s*1.94*u]
    },b>0?base:0xd5e7ef)
  }
  batch(pivot)
  batch(root)
  const frames={flippers:[-.351,-.52,2.043,4.32,-.293,.826],tubercles:[-2.954,.154,.258,2.824,-.683,.79],pleats:[-2.31,-.488,0,4.074,-.407,-1.169],flukes:[3.228,.18,0,4.571,1.346,.874]}
  function move(t){
    pivot.rotation.z=.441*sin(1.647*t)
    tail.userData.anchor=[2.708+.611*cos(pivot.rotation.z),.09+.611*sin(pivot.rotation.z),1.161]
  }
  for(const node of Object.values(targets))batch(node)
  function update(t=0,id=''){
    root.rotation.y=id?0:.14*sin(.48*t)
    move(t,id)
  }
  function view(id,aspect=1){
    return camera(frames[id]||[0,-0.037,0,Math.max(9.21/aspect,7.461)*Math.min(1,aspect),-0.497,0.772])
  }
  update()
  return {root,targets,view,update}
}
