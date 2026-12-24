import {scene,points,TAU} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,camera,batch,group,oval,tube,sheet}=scene()
  const fruit=part('flesh',[-.34,.04,.052]),seeds=part('achenes',[1.42,.76,-.27])
  const cap=part('calyx',[-.76,1.61,.43]),stem=part('stem',[.326,2.134,0])
  // A longitudinal slice through an expanded flower base.
  function surf(u,a,r=1){
    const width=1.55*sin(PI*u)**.59*(.65+.67*u)*r
    return [width*cos(a),3.65*u-2.01,-width*sin(a)]
  }
  sheet(fruit,62,48,(u,v)=>surf(u,PI*v),0xcd1633)
  for(let side of [0,PI]){
    const colors=[0xffd8a9,0xffab8b,0xff7561,0xf53746]
    const widths=[0,.279,.69,.9,1]
    for(let j=0;j<4;j++)sheet(fruit,60,4,(u,v)=>surf(u,side,widths[j]+v*(widths[j+1]-widths[j])),colors[j])
    for(let j=0;j<12;j++){
      const f=(j+.63)/13
      tube(fruit,points(9,t=>surf(f+(1-f)*.159*(1-t),side,.25+.69*t)),u=>.013-.01*u,0xffd2ae,9,4).position.z=.008
    }
  }
  for(let i=0;i<12;i++){
    const u=(i+.5)/12,n=Math.ceil(surf(u,0)[0]*8.76)
    for(let j=0;j<n;j++){
      const a=(j+.28+.37*(i%2))*PI/n
      const p=surf(u,a,1.016)
      const unit=group(seeds,p)
      unit.rotation.y=a
      unit.rotation.z=-Math.atan((surf(u+.01,0)[0]-surf(u-.01,0)[0])/.073)
      oval(unit,[0,0,0],[.039,.116,.076],0x9d1b2b,9)
      oval(unit,[.029,.006,0],[.036,.084,.042],0xffca58,9)
      batch(unit)
    }
  }
  for(let i=0;i<10;i++){
    const a=TAU*i/10
    const f=(u,v)=>{
      const s=(v-.5)*.548*sin(u*PI)
      return [1.23*u*cos(a)-s*sin(a),1.675-.396*u*u+.188*sin(u*PI)+.12*u*sin(i*2),1.23*u*sin(a)+s*cos(a)]
    }
    sheet(cap,16,6,f,i%2?0x4b9f37:0x74b73c)
    tube(cap,points(9,t=>f(t,.5)),u=>.031*(1-u*.89),0xb6d941,10,5)
  }
  tube(stem,[[0,1.51,0],[.03,1.81,0],[.352,2.158,0],[.479,2.53,-.07]],u=>.091-.037*u,0x619e36)
  const frames={flesh:[0,-.2,0,4.32,.09,.08],achenes:[.61,.05,-.67,3.83,2.472,.179],calyx:[0,1.64,0,2.99,-.28,1.3],stem:[.18,2.03,0,1.758,.3,.233]}
  function move(t){stem.rotation.y=.044*sin(t*1.1)}
  for(const node of Object.values(targets))batch(node)
  function update(t=0,id=''){
    root.rotation.y=id?0:.14*sin(.48*t)
    move(t,id)
  }
  function view(id,aspect=1){
    return camera(frames[id]||[0,0.22,-0.28,Math.max(4/aspect,5.19)*Math.min(1,aspect),0.91,0.284])
  }
  update()
  return {root,targets,view,update}
}
