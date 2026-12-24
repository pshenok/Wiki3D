import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,box,cyl,bead,teal} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),piers=group(root,[-0.729,-0.966,1.335]),floor=group(root,[0.465,-0.304,0.17]),flues=group(root,[2.252,0.278,0.749])
  const stone=paint(0xdfb178,.112,.65),brick=paint(0xb15d37,.117,.643),wood=paint(0x743620,.147,.53),red=paint(0xc93937,.112,.521)

  const marble=paint(0xffe7be,.157),tile=paint(0x20837d,.14),rose=paint(0xb94930,.148)
  box(piers,stone,5.386,.262,3.976,0,-1.741,0)
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){
    const x=(i-2.5)*.754,z=(j-1.5)*.812
    for(let k=0;k<6;k++)box(piers,k%2?brick:rose,.322,.159,.316,x,-1.516+k*.166,z)
    box(piers,stone,.489,.123,.491,x,-.555,z)
  }
  box(floor,stone,4.576,.222,2.174,0,-.402,-.683)
  for(let i=0;i<14;i++)for(let j=0;j<6;j++)
    box(floor,(i+j)%2?marble:tile,.323,.061,.349,(i-6.5)*.326,-.261,-1.558+j*.354)
  const pool=group(floor,null,-.579,-.2,-.803)
  box(pool,teal,2.16,.194,1.083,0,.056,0)
  for(const s of [-1,1]){
    box(pool,marble,2.547,.273,.199,0,.091,s*.624)
    box(pool,marble,.219,.273,1.092,s*1.164,.091,0)
  }
  box(floor,rose,4.804,2.483,.245,0,.862,-1.831)
  for(let j=0;j<3;j++){
    const x=(j-1)*1.416
    box(floor,tile,.88,.831,.089,x,.867,-1.698)
    cyl(floor,tile,.44,.089,x,1.279,-1.698,28)
    mesh(floor,stone,new T.TorusGeometry(.451,.068,6,24,Math.PI),x,1.279,-1.611)
    for(const s of [-1,1])cyl(floor,marble,.068,.891,x+s*.452,.846,-1.611,12,'y')
  }
  for(const y of [.339,1.938])box(floor,stone,4.842,.142,.366,0,y,-1.766)
  box(flues,brick,.236,3.79,2.482,2.531,.237,-.092)
  for(let i=0;i<5;i++){
    const z=-1.283+i*.537
    if(i<4)box(flues,stone,.528,3.812,.123,2.354,.262,z)
    if(i<3)box(flues,red,.096,3.821,.411,2.107,.263,z+.263)
  }
  box(piers,wood,.283,1.151,1.065,-2.556,-1.03,.852)
  cyl(piers,red,.434,.311,-2.372,-1.086,.853,20,'x')
  const ember=new T.MeshBasicMaterial({color:0xffa321})
  cyl(piers,ember,.292,.324,-2.35,-1.086,.853,20,'x')
  const heat=Array.from({length:21},()=>bead(flues,ember,.063,0,0,0,10))
  function update(t=0){
    heat.forEach((p,i)=>{
      const d=(i*.369+t*1.239)%7.791
      p.position.set(-2.193+Math.min(4.538,d),-1.081+Math.max(0,d-4.538),.821-.204*Math.min(1,d/4.538))
    })
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[0,0.124,0.036,8.033,-0.567,0.386,1.319],
      piers:[0,-0.831,0.496,5.93,0.299,0.134,1.71],
      floor:[0,0.216,-0.471,6.253,0.225,0.637,1.312],
      flues:[2.286,0.148,0.227,4.937,-0.734,0.248]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{piers,floor,flues},update,view}
}
