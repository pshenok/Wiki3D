import {model,bead,bar,group,metal,ink,aqua,gold,sky,coral,tau} from '../lib/forms.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part}=model()
  const line=part('wave'),amp=part('amplitude'),period=part('wavelength'),marker=part('particle')
  const nodes=[],blue=metal(aqua)
  for(let i=0;i<=80;i++){
    const x=(i-40)*.1125
    const b=bead(i===40?marker:line,i===40?metal(coral):blue,i===40?.18:.076,x,0,0,14)
    nodes.push(b)
    if(i%4===0)bar(root,ink(0x698aae,.47),.009,[x,-1.19,-.1],[x,1.19,-.1],5)
  }
  bar(root,ink(0x95aacb,.55),.01,[-4.6,0,-.14],[4.6,0,-.14])
  const span=3.6,bright=ink(gold),ivory=ink(0xffedd1)
  const ruler=(p,m,a,b)=>{
    bar(p,m,.025,a,b)
    for(const v of [a,b])bead(p,m,.073,...v,10)
  }
  ruler(amp,bright,[0,0,.15],[0,1.19,.15])
  ruler(period,ivory,[0,1.58,0],[span,1.58,0])
  for(const x of [0,span])bar(period,ink(0xffedae,.65),.011,[x,1.19,0],[x,1.58,0])
  function update(t=0,id=''){
    const phi=(t*.16+.25)%1
    const crest=span*(phi-.75)
    for(const b of nodes)b.position.y=1.19*sin(tau*(b.position.x/span-phi))
    amp.position.x=crest
    period.position.x=crest
    marker.userData.anchor=nodes[40].position.toArray()
    amp.userData.anchor=[0,.6,.15]
    period.userData.anchor=[span*.5,1.58,0]
    line.userData.anchor=nodes[13].position.toArray()
    amp.visible=!id||id==='amplitude'
    period.visible=!id||id==='wavelength'
    root.rotation.z=0
  }
  function view(id,aspect=1){return {center:[0,.15,0],span:10.56/Math.min(2,Math.max(1,aspect)),yaw:-.14,pitch:.13}}
  update()
  return {root,targets,update,view}
}
