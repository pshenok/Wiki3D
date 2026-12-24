import {T,model,group,box,bar,surface,metal} from '../lib/forms.js'
const {sin,cos,PI,pow}=Math

export function create(){
  const {root,part,targets}=model()
  const hulls=part('hulls',[-1.722,-1.967,1.292]),net=part('deck',[.49,-1.65,0])
  const sails=part('sails',[.746,.778,.102]),rudders=part('rudders',[2.639,-2,1.24])
  const silver=metal(0xf5edd5),dark=metal(0x1d4262),teal=metal(0x18b4cd)
  const tillers=[]
  for(const side of [-1,1]){
    const z=side*1.251
    for(let k=0;k<2;k++){
      const m=k?silver:teal
      m.side=T.DoubleSide
      surface(hulls,m,(u,v)=>{
        const a=(k+u)*PI,r=pow(sin(PI*v),.532)
        return [-2.923+v*5.589,-2.08+.286*r*sin(a)+.195*(1-v)**4,z+.249*r*cos(a)]
      },9,36)
    }
    const blade=group(rudders,null,2.641,-2.054,z)
    tillers.push(blade)
    box(blade,dark,.273,.899,.066,.053,-.201,0)
    bar(blade,silver,.041,[-.74,.53,0],[0,.236,0])
    bar(sails,dark,.016,[-.562,2.836,0],[.1,-1.841,z])
    bar(sails,dark,.013,[-.562,1.622,0],[-2.4,-1.896,z])
    bar(net,dark,.06,[-.769,-1.715,z],[1.838,-1.715,z])
  }
  for(const x of [-.765,1.786])bar(net,silver,.081,[x,-1.776,-1.274],[x,-1.776,1.274])
  for(let i=0;i<=18;i++){
    const u=i/18
    bar(net,teal,.015,[-.765+2.551*u,-1.724,-1.254],[-.765+2.551*u,-1.724,1.254],6)
    bar(net,dark,.019,[-.765,-1.731,-1.25+u*2.5],[1.786,-1.731,-1.25+u*2.5],6)
  }
  bar(sails,dark,.045,[-.562,-1.82,0],[-.562,3.059,0])
  bar(sails,dark,.038,[-.562,-1.326,0],[1.891,-1.326,0])
  for(const side of [-1,1])for(let j=0;j<7;j++){
    const colors=[0x1266b3,0x1dcac8,0xf5f1d7,0xffbf3a,0xf86c31,0xf5395e,0xa63575]
    const m=metal(colors[side>0?j:6-j])
    m.side=T.DoubleSide
    surface(sails,m,(u,v)=>{
      const f=(v+j)/7,w=side>0?2.393:1.732
      return [-.562+side*(.046+u*w*(1-f)),-1.287+(side>0?4.231:2.938)*f,.439*(1-f)*sin(PI*u)]
    },15,4)
  }
  function update(t=0){
    root.rotation.x=.063*sin(t)
    root.rotation.z=.048*cos(.64*t)
    tillers.forEach(o=>o.rotation.y=.309*sin(.95*t))
  }
  function view(id){
    if(id==='rudders')return {center:[2.14,-1.97,0],span:3.798,yaw:.859,pitch:.29}
    if(id==='deck'||id==='hulls')return {center:[.01,-1.81,0],span:6.792,yaw:-.587,pitch:.818}
    return {center:[0,.059,0],span:7.669,yaw:-.722,pitch:.298}
  }
  update()
  return {root,targets,update,view}
}
