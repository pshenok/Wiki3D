import * as T from '../lib/three.module.min.js'
import {scene,points} from '../lib/organics.js'
const {sin,cos,PI}=Math
// Magnified section of a broad leaf. A vascular bundle runs through
// the spongy layer, perpendicular to the exposed face.
export function create(){
  const {root,targets,part,oval,add,tube,rim,batch,show,camera}=scene()
  const cuticle=part('cuticle',[1.79,1.92,.948])
  const palisade=part('palisade',[-1.34,.984,1.43])
  const spongy=part('spongy',[2.17,-.714,1.372])
  const vein=part('vein',[.07,-.308,1.58])
  const stomata=part('stomata',[-.144,-1.71,1.22])
  for(const side of [-1,1]){
    const g=side<0?stomata:cuticle
    for(let i=0;i<9;i++)for(let j=0;j<5;j++){
      if(side<0&&i===4&&j>=2)continue
      oval(g,[(i-4)*.654,side*1.617,(j-2)*.602],[.422,.231,.387],0xadd857,10)
    }
  }
  add(cuticle,new T.BoxGeometry(6,.097,3.058),0x549736,[0,1.845,0])
  for(let i=0;i<13;i++)for(let j=0;j<6;j++){
    const x=.462*(i-6),z=.492*(j-2.5)
    oval(palisade,[x,.876,z],[.231,.618+.051*cos(i*2.81),.251],(i+j)%2?0x56a939:0x7fbd32,9)
    if(j===5||i===12)for(let k=0;k<4;k++){
      const a=k*3.29
      oval(palisade,[x+.077*sin(a)+.102*cos(a),.536+.217*k,z+.172],[.073,.103,.081],0x176834,6)
    }
  }
  for(let i=0;i<10;i++)for(let j=0;j<4;j++)for(let k=0;k<3;k++){
    if((i===4||i===5)&&k>0)continue
    const f=49*i+11*j+1.716*k
    const p=[(i-4.5)*.583+.11*sin(f),-1.068+.499*k+.106*sin(f*3),(j-1.5)*.71+.136*cos(f)]
    const cell=oval(spongy,p,[.284+.061*cos(f),.192,.279],k===1?0x46ab65:0x36a26b,8)
    cell.rotation.z=.643*sin(f)
  }
  for(const [i,x,y,r] of [[0,-.28,-.193,.186],[0,.202,-.193,.201],[1,-.33,-.585,.111],[1,0,-.645,.111],[1,.31,-.585,.104]]){
    const c=i?0xffb138:0x3cbfff
    const pipe=add(vein,new T.CylinderGeometry(r,r,3.19,18,1,true),c,[x,y,0])
    pipe.rotation.x=PI*.5
    rim(vein,a=>[x+r*cos(a),y+r*sin(a),1.61],.029,i?0xffed95:0x90efff,24)
  }
  for(const g of Object.values(targets))batch(g)
  const guard=[]
  for(const side of [-1,1]){
    const pointsAlong=points(26,t=>[side*(.051+.164*sin(PI*t)),-1.703,.783+.678*cos(PI*t)])
    guard.push({side,node:tube(stomata,pointsAlong,t=>.08+.072*sin(PI*t),0x84ce42,27,10)})
  }
  const frames={cuticle:[0,1.616,0,7.51,.39,.513],palisade:[0,.834,0,7.71,.31,.295],
    spongy:[0,-.579,0,7.672,.338,.392],vein:[.013,-.356,0,4.31,.761,.24],stomata:[0,-1.705,.58,6.46,.173,-1.074]}
  function update(t=0,id=''){
    show(id)
    for(const {side,node} of guard)node.position.x=side*(.021+.061*cos(1.247*t))
    root.rotation.y=.097*sin(t*.42)
  }
  function view(id){return camera(frames[id]||[0,.04,0,8.66,.36,.204])}
  update()
  return {root,targets,update,view}
}
