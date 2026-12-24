import {T,model,group,mesh,bar,bead,path,ink,metal,tau} from '../lib/forms.js'
const {sin,cos,PI,min,max,abs}=Math
export function create(){
  const {root,part,targets}=model()
  const plane=group(root),chart=group(root)
  const radius=part('radius',null,plane),sine=part('sine',null,plane),cosine=part('cosine',null,plane)
  const trace=part('graphs',[2.35,.48,0],chart)
  const axis=ink(0x8196ba),pink=ink(0xff8171),mint=ink(0x41f2d1),yellow=ink(0xffdc67)
  const r=1.64,length=4.52
  mesh(radius,metal(0x7097cf),new T.TorusGeometry(r,.032,8,123))
  for(let j=0;j<48;j++){
    const a=j*tau/48,d=r+(j%4?.052:.129)
    bar(plane,axis,.011,[r*cos(a),r*sin(a),0],[d*cos(a),d*sin(a),0],6)
  }
  bar(plane,axis,.016,[-2,0,0],[2,0,0])
  bar(plane,axis,.016,[0,-2,0],[0,2,0])
  const hand=bar(radius,yellow,.029,[0,0,0],[r,0,0])
  const head=bead(radius,yellow,.087,0,0,0,17)
  bead(radius,yellow,.071,0,0,.043,15)
  const arc=Array.from({length:80},()=>bead(radius,ink(0xffffc4),.016,0,0,0,7))
  const rise=bar(sine,pink,.043,[0,0,0],[0,1,0])
  const run=bar(cosine,mint,.043,[0,0,0],[1,0,0])
  const touch=bead(cosine,mint,.064,0,0,.043,15)
  bar(chart,axis,.013,[0,-1.97,0],[0,1.97,0])
  bar(chart,axis,.013,[0,0,0],[length,0,0])
  for(let i=0;i<5;i++){
    const x=i*length/4
    for(let j=-7;j<=7;j++)bar(chart,ink(0x42637a),.007,[x,.233*j,-.027],[x,.233*j+.124,-.027],6)
    bead(chart,axis,.039,x,0,0,9)
  }
  const red=path(trace,pink,u=>[u*length,r*sin(u*tau),0],.022,106)
  const green=path(trace,mint,u=>[u*length,r*cos(u*tau),0],.022,106)
  const cursor=bar(trace,yellow,.014,[0,-1.77,0],[0,1.77,0])
  const s=bead(trace,pink,.081,0,0,0),c=bead(trace,mint,.081,0,0,0)
  function update(t=0,id='',aspect=1){
    const theta=(t*.54+.83)%tau,x=r*cos(theta),y=r*sin(theta)
    const vertical=aspect<.865,focus=id&&id!=='graphs'
    const gx=vertical?0:-2.759
    plane.position.set(focus?0:gx,vertical&&!focus?2.225:0,0)
    chart.position.set(vertical||id==='graphs'?-length/2:-.245,vertical&&id!=='graphs'?-2.225:0,0)
    chart.visible=!focus
    plane.visible=id!=='graphs'
    hand.rotation.z=theta-PI/2
    hand.position.set(x/2,y/2,.041)
    head.position.set(x,y,.051)
    arc.forEach((o,j)=>{
      o.visible=j*tau/80<theta
      o.position.set(.442*cos(j*tau/80),.442*sin(j*tau/80),.044)
    })
    rise.position.set(x,y/2,.033)
    rise.scale.y=max(.00001,abs(y))
    run.position.set(x/2,0,.033)
    run.scale.y=max(.00001,abs(x))
    touch.position.x=x
    radius.userData.anchor=[x,y,.051]
    sine.userData.anchor=[x,y/2,.034]
    cosine.userData.anchor=[x/2,0,.034]
    const u=length*theta/tau
    s.position.set(u,y,.036)
    c.position.set(u,x,.036)
    cursor.position.x=u
    trace.userData.anchor=[u,y,.04]
  }
  function view(id,aspect=1){
    const width=aspect<.865?max(5.44,9.58*aspect):10.21/min(1.82,max(1,aspect))
    return {center:[0,0,0],span:id==='graphs'?5.38:id?4.73:width,yaw:id?0:-.08,pitch:id?0:.138}
  }
  update()
  return {root,targets,update,view}
}
