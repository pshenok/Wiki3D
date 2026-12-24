import {T,model,surface,path,bead,metal,ink,aqua,gold,tau} from '../lib/forms.js'
const {sin,cos}=Math
export function create(){
  const {root,targets,part}=model()
  const sheet=part('surface',[0,0,-2.5]),rim=part('edge',[-2.8,0,0]),track=part('path',[2.44,0,0])
  const pos=(u,s)=>[(2.28+s*cos(u/2))*cos(u),s*sin(u/2),(2.28+s*cos(u/2))*sin(u)]
  const m=metal(aqua)
  m.side=T.DoubleSide
  const skin=surface(sheet,m,(u,v)=>pos(u*tau,1.92*(v-.5)),168,20)
  const stripe=ink(0xafe8ff,.38)
  for(let i=0;i<52;i++)path(sheet,stripe,s=>pos(i*tau/52,1.92*(s-.5)),.008,8)
  path(rim,ink(gold),u=>pos(u*2*tau,.96),.043,240,true)
  path(track,ink(0xfff7ce),u=>pos(u*tau,0),.022,120,true)
  const walker=bead(track,metal(0xff4740),.147,0,0,0,20)
  const runner=bead(rim,ink(0xffecab),.102)
  function update(t=0,id){
    const u=(t*.67+.87)%(2*tau)
    walker.position.fromArray(pos(u,0))
    runner.position.fromArray(pos(u,.96))
    root.rotation.y=.16+.12*sin(t*.41)
    skin.material.opacity=id==='edge'?.42:1
    skin.material.transparent=id==='edge'
    track.visible=id!=='edge'
  }
  function view(id){return {center:[.29,0,0],span:id?6.45:7.2,yaw:-.2,pitch:.55}}
  update()
  return {root,targets,update,view}
}
