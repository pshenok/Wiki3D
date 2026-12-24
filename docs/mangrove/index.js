import {scene,points,TAU} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,camera,batch,group,paint,oval,tube,sheet}=scene()
  const roots=part('roots',[-1.531,.812,.606]),leaves=part('leaves',[1.786,3.437,.344])
  const pods=part('propagules',[-1.89,2.144,-.219]),water=part('tide',[1.45,.292,1.63])
  const wood=0x8c5037
  oval(root,[0,-.417,0],[2.97,.368,2.88],0xba9362,40)
  oval(water,[0,.072,0],[2.971,.206,2.935],paint(0x29c5db,{transparent:true,opacity:.44,depthWrite:false}),46)
  tube(root,[[0,.3,0],[0,1.61,0],[.08,2.27,0],[.48,3.44,0]],u=>.27-.227*u,wood)
  const suspended=[]
  for(let i=0;i<12;i++){
    const a=2.4*i,c=cos(a),s=sin(a)
    const w=1.71+.52*sin(4*i),h=1.24+.467*cos(6.5*i)
    const f=(u,v,b=0)=>[w*u*c+b*s,h*v,w*u*s-b*c]
    tube(roots,[f(.03,1),f(.58,.87),f(.92,.38),f(1,-.41)],t=>.119-.073*t,wood)
    for(let k of [-1,1])tube(roots,[f(.58,.87),f(.8,.57,.29*k),f(.84,-.4,.583*k)],t=>.061-.038*t,0xb26e43)
    const tip=[1.92*c,3.16+.426*sin(i*8),1.79*s]
    tube(root,[[.04,1.97+.28*cos(i*3),0],[.669*c,2.6,.711*s],tip],u=>.14-.109*u,wood)
    for(let n=0;n<4;n++){
      const branch=group(leaves,[tip[0]+.375*cos(a+n*1.73),tip[1]+.27*sin(n*2),tip[2]+.4*sin(a+n*1.73)])
      tube(root,[tip,branch.position.toArray()],.031,wood,3,5)
      branch.rotation.y=a+n*1.491
      tube(branch,[[0,-.29,0],[0,.186,.057],[0,.461,.11]],.022,wood,6,5)
      for(let k=0;k<3;k++)for(let b of [-1,1]){
        const f=(u,v)=>[b*.698*u,.194*k+.274*u+.073*sin(PI*v),.054*k+sin(PI*u)**.73*(v-.5)*.448]
        const m=sheet(branch,8,4,f,[0x2c8144,0x5ead35,0x83bf39][k])
        m.rotation.y=1.85*k
      }
      batch(branch)
    }
    if(i%2===0||i===9){
      const g=group(pods,tip)
      oval(g,[0,-.13,0],[.123,.194,.116],0xd59c44)
      tube(g,[[0,-.24,0],[0,-.57,.06],[.042,-1.043,.089],[0,-1.377,.075]],u=>.039+.036*u,0xaccc42)
      suspended.push(g)
    }
  }
  for(let i=0;i<7;i++){
    const a=TAU*i/7
    tube(water,points(11,u=>[2.493*cos(a+u*.44),.214,2.496*sin(a+u*.44)]),.014,0xb1f8ff,12,5)
  }
  const frames={roots:[0,.84,.22,5.56,-.61,.09],leaves:[1.5,3.58,.7,3.36,.89,.68],propagules:[-1.8,2.35,-.36,2.69,-1.54,.074],tide:[0,.12,0,6.639,.36,.67]}
  function move(t){
    water.position.y=.112*sin(t*.78)
    suspended.forEach((g,i)=>g.rotation.z=.105*sin(t+i))
  }
  for(const node of Object.values(targets))batch(node)
  function update(t=0,id=''){
    root.rotation.y=id?0:.14*sin(.48*t)
    move(t,id)
  }
  function view(id,aspect=1){
    return camera(frames[id]||[0,1.88,0,Math.max(7.19/aspect,6.71)*Math.min(1,aspect),0.237,0.31])
  }
  update()
  return {root,targets,view,update}
}
