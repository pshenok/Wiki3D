import {model,group,box,bar,bead,ink,metal,tau} from '../lib/forms.js'
import {cyl,annulus} from '../gears/parts.js'
const {sin,cos,PI,min,max}=Math

export function create(){
  const {root,part,targets}=model()
  const sphere=part('sphere',[-.733,.87,.612]),props=part('thrusters',[1.534,.179,1.184])
  const arm=part('arm',[-2.31,-.8,.883]),optic=part('lights',[-1.32,.808,.81])
  const gold=metal(0xffb519),silver=metal(0xc8deed),dark=metal(0x173557),glass=metal(0x126895)
  function rotor(g,x,y,z,r,n,guard=true){
    const hub=group(g,null,x,y,z)
    if(guard){
      const rim=annulus(g,silver,r+.014,r+.112,.267,z,.011)
      rim.position.set(x,y,z)
      rim.rotation.y=PI/2
      for(let j=0;j<3;j++)bar(g,dark,.022,[x-.13,y,z],[x-.13,y+r*cos(j*tau/3),z+r*sin(j*tau/3)])
    }
    cyl(hub,dark,r*.23,.214,0,0,0,18,'x')
    bead(hub,silver,r*.18,.125,0,0)
    for(let i=0;i<n;i++){
      const blade=group(hub)
      blade.rotation.x=i*tau/n
      const leaf=bead(blade,silver,1,0,r*.541,0,12)
      leaf.scale.set(.034,.451*r,.147*r)
      leaf.rotation.y=.43
    }
    return hub
  }
  bead(sphere,gold,1.222,-.576,.171,0,42)
  cyl(sphere,dark,.488,.183,-.576,1.377,0,26,'y')
  cyl(sphere,silver,.398,.067,-.576,1.5,0,26,'y')
  for(let j=-1;j<=1;j++){
    const g=group(sphere,null,-.576,.171,0)
    g.rotation.y=j*1.21
    cyl(g,dark,.485,.133,-1.157,0,0,33,'x')
    cyl(g,silver,.427,.116,-1.206,0,0,33,'x')
    cyl(g,glass,.346,.077,-1.241,0,0,33,'x')
    for(let k=0;k<10;k++)bead(g,dark,.028,-1.276,.388*sin(k*tau/10),.388*cos(k*tau/10),7)
  }
  box(sphere,gold,1.663,1.397,1.59,.992,.205,0)
  const propellers=[]
  for(const s of [-1,1]){
    box(sphere,dark,1.792,.161,1.824,1.011,.841*s+.126,0)
    box(sphere,gold,.203,.829,.211,1.428,1.357,.569*s)
    bar(sphere,silver,.074,[-1.63,-1.32,s*.941],[1.979,-1.32,s*.941])
    for(const x of [-.946,1.381])bar(sphere,dark,.096,[x,-1.3,s*.941],[x,-.344,s*.667])
    bar(props,dark,.113,[1,.178,s*.583],[1,.178,s*1.265])
    cyl(props,gold,.342,.737,1,.178,s*1.265,19,'x')
    propellers.push(rotor(props,1.583,.178,s*1.265,.425,5))
    cyl(optic,dark,.167,.389,-1.176,.827,s*.789,21,'x')
    cyl(optic,ink(0xfff0ae),.147,.026,-1.379,.827,s*.789,21,'x')
    bar(optic,dark,.086,[-1.082,.827,s*.789],[-.866,.742,s*.31])
  }
  bar(arm,dark,.162,[-.693,-.756,.491],[-1.932,-.539,.975])
  bar(arm,gold,.139,[-1.932,-.539,.975],[-2.68,-1.051,.975])
  const claws=[]
  for(const s of [-1,1]){
    const claw=group(arm,null,-2.68,-1.051,.975)
    claws.push(claw)
    bar(claw,silver,.056,[0,0,0],[-.239,.171*s,0])
    bar(claw,silver,.056,[-.239,.171*s,0],[-.462,.071*s,0])
  }
  bead(arm,silver,.216,-1.932,-.539,.975)
  function update(t=0){
    root.position.y=.09*sin(t)
    propellers.forEach(g=>g.rotation.x=t*6.1)
    claws.forEach((c,i)=>c.rotation.z=(i?1:-1)*(.18+.259*sin(1.941*t)))
  }
  function view(id,aspect=1){
    if(id==='arm')return {center:[-2.197,-.747,.868],span:3.146,pitch:.235,yaw:-.294}
    return {center:[-.359,.056,0],span:7.09/min(1.42,max(1,aspect)),pitch:.266,yaw:id==='thrusters'?.726:id==='lights'?-1.004:-.688}
  }
  update()
  return {root,targets,update,view}
}
