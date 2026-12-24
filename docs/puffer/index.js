import {scene} from '../lib/organics.js'
const {sin,cos,sqrt}=Math
export function create(){
  const {root,targets,part,camera,batch,group,oval,tube}=scene()
  const spines=part('spines',[0,1.54,0])
  const spots=part('spots',[1.83,0.17,0.665])
  const beak=part('beak',[-1.71,-0.1,0])
  oval(root,[0,0,0],[1.818,1.46,1.46],0xffce66,44)
  for(let i=0;i<213;i++){
    const a=i*2.4,x=2*(i+.5)/213-1,r=sqrt(1-x*x),y=r*sin(a),z=r*cos(a)
    if(x<-.64||x>.79)continue
    tube(spines,[[1.74*x,1.4*y,1.4*z],[2.18*x,1.89*y,1.89*z]],u=>.088*(1-u),0xffefaf,5,7)
    oval(spots,[1.818*x,1.46*z,-1.46*y],.061,0x663933,8)
  }
  for(let s of [-1,1]){
    oval(root,[-1.32,.44,s*.865],.355,0x96602c,24)
    oval(root,[-1.43,.46,s*.932],.27,0x172e4f,24)
    oval(root,[-1.61,.556,s*1.084],.065,0xffffff)
    oval(beak,[-1.764,-.127+s*.13,0],[.202,.112,.28],0xfce6ac,24)
    oval(spots,[1.41,s*.933,0],[.406,.612,.117],0xf79927).rotation.z=-s*.46
  }
  const fan=group(spots,[1.53,0,0])
  oval(fan,[.593,0,0],[.804,.681,.114],0xf7ab28)
  for(let i=0;i<12;i++)for(let s of [-1,1])oval(fan,[.26+i*.086,.42*sin(i*23),s*.084],.056,0x713d2c,9)
  for(const node of [root,...Object.values(targets)])batch(node)
  const frames={"spines":[0,1.42,0,3.23,0.46,0.41],"spots":[1.74,0,0,3.31,0.44,0.21],"beak":[-1.6,0,0,1.68,-1.28,0.29]}
  function update(t=0,id=''){
    root.rotation.y=id?0:.126*sin(.58*t)
    fan.rotation.y=.41*sin(t*3)
  }
  function view(id,aspect=1){
    const [x,y,z,w,h,yaw,pitch]=[0,0,0,6.71,5.24,-0.63,0.31]
    return camera(frames[id]||[x,y,z,Math.max(w/aspect,h)*Math.min(1,aspect),yaw,pitch])
  }
  update()
  return {root,targets,update,view}
}
