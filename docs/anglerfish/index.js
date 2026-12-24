import {scene} from '../lib/organics.js'
const {sin,cos,abs}=Math
export function create(){
  const {root,targets,part,camera,batch,group,oval,tube}=scene()
  const lure=part('lure',[-2.104,2,0])
  const teeth=part('teeth',[-1.93,-0.123,0.297])
  const jaw=part('jaw',[-1.261,-0.997,0.426])
  const ink=0x414055,rimColor=0x826059
  oval(root,[-.163,.024,0],[1.621,1.36,1.231],ink,38)
  tube(root,[[.41,.012,0],[1.604,0,0],[2.11,.076,0]],u=>.947-.748*u,ink,28,18)
  oval(root,[2.379,.081,0],[.616,.583,.124],0x574f61,23)
  oval(jaw,[-1.577,-.116,0],[.612,1.012,1.053],rimColor,40)
  oval(jaw,[-1.983,-.078,0],[.247,.856,.965],0x220f25,42)
  for(let s of [-1,1]){
    oval(root,[-1.185,.604,s*.761],.233,0x182237,22)
    oval(root,[-1.342,.664,s*.874],.075,0x8bd9bc,18)
    oval(root,[.514,-.37,1.12*s],[.604,.298,.116],0x705971,22).rotation.y=-.416*s
    for(let j=0;j<14;j++){
      const a=-1.222+j*.186,z=.91*sin(a),x=-2.15+.057*abs(sin(a)),y=-.06+s*.794*cos(a)
      tube(teeth,[[x,y,z],[x-.171,y*.72,z],[x-.189,y-s*(.231+.197*sin(j*13)**2),z*.96]],u=>.065*(1-u),0xffefc9,12)
    }
  }
  const stalk=group(lure,[-.847,1.065,0])
  tube(stalk,[[0,0,0],[-.482,1.421,0],[-1.273,1.259,0],[-1.431,.847,0]],u=>.076-.044*u,0x888078)
  oval(stalk,[-1.43,.85,0],.242,0x7df1db,28)
  oval(stalk,[-1.503,.913,.09],.169,0xd2ffda,24)
  for(const node of [root,...Object.values(targets)])batch(node)
  const frames={"lure":[-1.67,2,0,2.41,-0.48,0.174],"teeth":[-1.67,-0.109,0,2.952,-1.286,0.047],"jaw":[-1.462,-0.667,0,3.46,-0.746,-0.232]}
  function update(t=0,id=''){
    root.rotation.y=id?0:.126*sin(.58*t)
    stalk.rotation.z=.141*sin(t*1.861)
  }
  function view(id,aspect=1){
    const [x,y,z,w,h,yaw,pitch]=[0,0.535,0,5.73,4.81,-0.835,0.168]
    return camera(frames[id]||[x,y,z,Math.max(w/aspect,h)*Math.min(1,aspect),yaw,pitch])
  }
  update()
  return {root,targets,update,view}
}
