import {model,metal,bead,bar,path,sky,coral,aqua,tau} from '../lib/forms.js'
export function create(){
  const {root,part,targets}=model()
  const steel=metal(0x93b8da)
  bar(root,steel,.081,[-3.55,2.22,0],[3.55,2.22,0])
  for(const x of [-3.52,3.52]){
    bar(root,steel,.09,[x,2.22,0],[x,-2.28,0])
    bar(root,steel,.14,[x,-2.28,-.95],[x,-2.28,.95])
  }
  const bobs=[['short',1,coral],['middle',2.25,sky],['long',4,aqua]].map(([id,l,c],i)=>{
    const x=(i-1)*2.2,g=part(id,[0,-l,0])
    g.position.set(x,2.22,0)
    bead(g,metal(c),.265,0,-l,0,24)
    bar(g,steel,.029,[0,0,0],[0,-l,0])
    bead(g,steel,.138,0,0,0)
    path(root,metal(c),t=>[x+l*Math.sin(.42*(t-.5)),2.22-l*Math.cos(.42*(t-.5)),-.17],.015,34)
    return {g,l,id,x}
  })
  function update(t){
    for(const {g,l} of bobs)g.rotation.z=.21*Math.cos(tau*t/Math.sqrt(l)/2)
  }
  function view(id,aspect=1){
    const b=bobs.find(q=>q.id===id)
    return {center:b?[b.x,2.22-b.l/2,0]:[0,0,0],span:b?Math.max(2.45,(b.l+1.1)*Math.min(1,aspect)):Math.min(1,aspect)*Math.max(5.7,8.5/aspect),yaw:-.11,pitch:.082}
  }
  return {root,targets,update,view}
}
