import {scene} from '../lib/organics.js'
const {sin,cos,PI,abs}=Math
export function create(){
  const {root,targets,part,camera,batch,group,oval,tube}=scene()
  const muzzle=part('muzzle',[-2.864,0.23,0.21])
  const flippers=part('flippers',[-0.92,-1.08,1.18])
  const paddle=part('paddle',[2.94,0.072,0.382])
  const gray=0x798397
  tube(root,[[-2.57,.16,0],[-1.08,.019,0],[.15,0,0],[2.43,.115,0]],u=>.697+.608*sin(PI*u)-.46*u,gray,56,36)
  oval(root,[-2.081,.191,0],[.876,.811,.813],gray,40)
  oval(muzzle,[-2.77,-.121,0],[.552,.512,.64],0x98a0af,36)
  for(const s of [-1,1]){
    oval(root,[-2.382,.36,.765*s],.113,0x101e32,16)
    oval(root,[-2.43,.415,.829*s],.031,0xfdebd3,10)
    oval(muzzle,[-3.038,.298,.18*s],[.118,.069,.077],0x263247,16)
    for(let j=0;j<14;j++){
      const a=j*2.4,r=.124+.164*j/14
      oval(muzzle,[-3.255+.148*abs(sin(a)),-.08+r*cos(a),(.288+.21*sin(a))*s],.023,0x465167,8)
    }
    oval(flippers,[-1.214,-.789,1.086*s],[.415,.764,.238],gray,28).rotation.set(-s*.55,.31,.614)
  }
  const fluke=group(paddle,[2.21,.096,0])
  oval(fluke,[.702,0,0],[1.025,.169,.971],gray,34)
  for(const node of [root,...Object.values(targets)])batch(node)
  const frames={"muzzle":[-2.64,0.11,0,2.6,-0.95,0.51],"flippers":[-1.07,-0.92,1.081,2.814,-0.43,0.17],"paddle":[2.789,0,0,3.17,0.392,0.934]}
  function update(t=0,id=''){
    root.rotation.y=id?0:.126*sin(.58*t)
    fluke.rotation.z=.315*sin(1.82*t)
  }
  function view(id,aspect=1){
    const [x,y,z,w,h,yaw,pitch]=[0,0.01,0,7.96,4.81,-0.51,0.402]
    return camera(frames[id]||[x,y,z,Math.max(w/aspect,h)*Math.min(1,aspect),yaw,pitch])
  }
  update()
  return {root,targets,update,view}
}
