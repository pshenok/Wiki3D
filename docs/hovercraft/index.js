import {T,model,group,box,bar,bead,surface,metal,tau} from '../lib/forms.js'
import {cyl,annulus,plate} from '../gears/parts.js'
const {sin,cos,PI,min,max,pow,abs}=Math

export function create(){
  const {root,part,targets}=model()
  const skirt=part('skirt',[-.74,-.908,1.578]),prop=part('thrust',[2.16,.573,.931])
  const lift=part('lift',[-2.079,-.259,0]),cabin=part('cabin',[-.665,.395,.94])
  const dark=metal(0x1a2c43),silver=metal(0xd8e1da),orange=metal(0xfe5e23),glass=metal(0x2294ad)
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
  const sign=a=>Math.sign(a)*pow(abs(a),.553)
  const at=(a,y,r)=>[(2.701+r)*sign(cos(a)),y,(1.271+r)*sign(sin(a))]
  for(let j=0;j<44;j++){
    const m=metal(j%2?0x253950:0x203043)
    m.side=T.DoubleSide
    surface(skirt,m,(u,v)=>at((j+u)*tau/44,-.792+.378*cos(PI*v),(.372+.063*sin(PI*u))*sin(PI*v)),5,9)
  }
  const shape=new T.Shape(Array.from({length:100},(_,j)=>{
    const [x,y,z]=at(j*tau/100,0,.105)
    return new T.Vector2(x,z)
  }))
  plate(cabin,orange,shape,.174,0,-.343,.071).rotation.x=PI/2
  box(cabin,silver,2.658,.894,1.934,-.061,.104,0)
  box(cabin,orange,2.779,.139,2.016,-.084,.605,0)
  const props=[]
  box(cabin,glass,.045,.528,1.739,-1.396,.205,0)
  box(cabin,dark,.067,.613,.075,-1.42,.205,0)
  for(const s of [-1,1]){
    for(let j=0;j<4;j++)box(cabin,glass,.518,.536,.035,-1.041+.647*j,.179,s*.973)
    bar(prop,dark,.119,[2.029,-.328,.785*s],[2.029,.502,.785*s])
    props.push(rotor(prop,2.076,.466,.807*s,.695,7))
    for(let j=-1;j<=1;j++)box(prop,orange,.209,1.015,.038,2.398,.473,.807*s+.413*j)
  }
  const mount=group(lift,null,-2.084,-.265,0)
  mount.rotation.z=PI/2
  const fan=rotor(mount,0,0,0,.528,9)
  function update(t=0){
    root.position.y=.054*sin(1.32*t)
    root.rotation.x=.032*cos(1.569*t)
    props.forEach(g=>g.rotation.x=7.35*t)
    fan.rotation.x=-8.31*t
  }
  function view(id,aspect=1){
    if(id==='lift')return {center:[-1.782,-.195,0],span:3.815,pitch:.941,yaw:-.799}
    return {center:[0,.018,0],span:8.261/min(1.473,max(1,aspect)),pitch:id==='skirt'?.059:.421,yaw:id==='thrust'?.877:-.694}
  }
  update()
  return {root,targets,update,view}
}
