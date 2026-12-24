import {T,model,group,box,bar,bead,surface,metal,tau} from '../lib/forms.js'
import {cyl,annulus,plate} from '../gears/parts.js'
const {sin,cos,PI,min,max}=Math

export function create(){
  const {root,part,targets}=model(),hull=part('envelope',[-1,.841,.832])
  const fins=part('fins',[2.82,1.416,0]),cab=part('gondola',[-.57,-1.051,.385])
  const props=part('propellers',[.68,-.981,.855])
  const silver=metal(0xdee8ed),dark=metal(0x163957),red=metal(0xfd5835),aqua=metal(0x3ec2d9)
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
  const bands=[silver,metal(0xb2cdd9),aqua,red]
  for(let j=0;j<24;j++){
    const m=bands[[0,11,12,23].includes(j)?2:[1,10].includes(j)?3:j%2]
    m.side=T.DoubleSide
    surface(hull,m,(u,v)=>{
      const q=v*PI,a=(u+j)*tau/24,r=sin(q)*(1.18+.254*cos(q))
      return [-3.571*cos(q),.338+r*sin(a),r*cos(a)]
    },3,45)
  }
  for(let j=0;j<4;j++){
    const g=group(fins,null,0,.338,0)
    g.rotation.x=j*PI/2
    const shape=new T.Shape([new T.Vector2(1.682,.661),new T.Vector2(2.729,1.486),new T.Vector2(3.305,1.486),new T.Vector2(3.436,.184)])
    plate(g,red,shape,.057)
    bar(g,silver,.033,[2.73,1.48,0],[3.312,1.48,0])
    bar(g,dark,.022,[3.21,.356,.043],[3.084,1.466,.043])
  }
  box(cab,dark,1.85,.541,.701,-.506,-1.05,0)
  box(cab,silver,1.901,.131,.732,-.506,-.788,0)
  box(cab,red,1.887,.093,.746,-.506,-1.31,0)
  const rotors=[]
  for(const s of [-1,1]){
    for(let j=0;j<5;j++)box(cab,aqua,.285,.248,.031,-1.209+j*.344,-1.032,s*.357)
    bar(props,dark,.074,[.056,-1.13,0],[.056,-1,s*.872])
    cyl(props,silver,.159,.683,.231,-1,s*.872,22,'x')
    rotors.push(rotor(props,.64,-1,s*.872,.448,3,false))
    bar(cab,silver,.023,[-1.303,-.77,s*.311],[-1.917,-.433,s*.613])
  }
  function update(t=0){
    rotors.forEach(p=>p.rotation.x=7.2*t)
    root.rotation.z=.03*sin(.643*t)
    root.position.y=.102*cos(.723*t)
  }
  function view(id,aspect=1){
    const low=id==='gondola'||id==='propellers'
    if(low)return {center:[-.208,-1,0],span:3.881,pitch:-.22,yaw:id==='propellers'?.722:-.403}
    if(id==='fins')return {center:[2.562,.38,0],span:4.342,pitch:.295,yaw:.677}
    return {center:[0,.08,0],span:8.329/min(1.885,max(1,aspect)),yaw:-.442,pitch:.135}
  }
  update()
  return {root,targets,update,view}
}
