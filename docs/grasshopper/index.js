import {scene} from '../lib/organics.js'
export function create(){
  const {root,targets,part,oval,tube,camera,batch}=scene()
  const head=part('head',[0,0.963,2.069])
  const wings=part('wings',[0.511,0.579,-0.861])
  const jump=part('jump',[1.049,0.122,-0.94])
  const green=0x64a447,lime=0xbad446,deep=0x416d27,amber=0xdf9c28
  oval(head,[0,.528,1.687],[.655,.808,.646],green,25)
  oval(head,[0,.099,1.902],[.533,.41,.422],lime)
  oval(wings,[0,.46,.641],[.761,.692,.941],green,25)
  for(let j=0;j<9;j++){
    const r=.614-.04*j
    oval(wings,[0,.354-.039*j,-.133-j*.312],[r,r,.472],j%2?green:lime)
  }
  for(const d of [-1,1]){
    oval(head,[.534*d,.782,1.919],[.209,.334,.246],0x423223,22)
    oval(head,[.672*d,.919,2.06],.052,0xffeda6)
    tube(head,[[.217*d,1.077,1.974],[.489*d,1.879,2.424],[.87*d,2.329,3.147]],t=>.047-.029*t,deep)
    oval(wings,[.399*d,.499,-1.278],[.178,.403,1.977],deep,27).rotation.x=-.171
    for(let k=0;k<3;k++)tube(wings,[[.523*d,.692+k*.066,.454],[.581*d,.423+k*.099,-1.317],[.446*d,.142,-3.068]],.018,lime)
    for(let k=0;k<2;k++){
      const q=[.89*d,.091,1.31-1.387*k],r=[1.337*d,-.937,1.754-1.593*k]
      tube(wings,[[.452*d,.132,.962-.546*k],q],.111,green)
      tube(wings,[q,r],.063,lime)
      tube(wings,[r,[1.404*d,-.977,r[2]+.379]],.045,deep)
    }
    const a=[.667*d,.02,.134],b=[1.257*d,1.347,-1.75],c=[1.593*d,-.932,-.807]
    tube(jump,[a,b],t=>.293-.174*t,green,19,12)
    tube(jump,[[.879*d,.142,.144],[1.184*d,.788,-.828],[1.385*d,1.347,-1.75]],.046,lime)
    oval(jump,b,.156,amber)
    tube(jump,[b,c],t=>.106-.033*t,amber)
    for(let j=1;j<9;j++){
      const t=j/10,x=d*(1.257+.336*t),y=1.347-2.279*t,z=-1.75+.943*t
      tube(jump,[[x,y,z],[x+.093*d,y-.174,z-.133]],t=>.056*(1-t),deep,5)
    }
    tube(jump,[c,[1.718*d,-1,-.248]],.057,deep)
  }
  for(const g of Object.values(targets))batch(g)
  const frames={"head":[0,0.963,2.069,3.661,0.691,0.378],"wings":[0.511,0.579,-0.861,4.569,0.939,0.843],"jump":[1.049,0.122,-0.94,4.578,1.151,0.179]}
  const update=(t=0,id='')=>{root.rotation.y=id?0:.137*Math.sin(t*.621)}
  function view(id,aspect=1){
    const [x,y,z,w,h,yaw,pitch]=[0,0.409,-0.028,8.623,5.66,1.219,0.332]
    return camera(frames[id]||[x,y,z,Math.max(w/aspect,h)*Math.min(1,aspect),yaw,pitch])
  }
  return {root,targets,view,update}
}
