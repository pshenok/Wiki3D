import {T,model,mesh,box,bead,bar,ink,paint,path,tau} from '../lib/forms.js'
const {sin,cos,min,max,PI}=Math
export function create(){
  const {root,targets,part}=model(),moving=[]
  const hot=part('heat',[-1.17,-2.24,1.15]),pipe=part('conduit',[.091,-.43,1.17])
  const spring=part('water',[-.476,-1.48,1.26]),eruption=part('eruption',[0,1.63,.44])
  const rock=color=>new T.MeshStandardMaterial({color,flatShading:true,roughness:.88})
  const strata=[0x6c3633,0x96514a,0xb57450,0x89573d,0xb88659,0xd59960,0xa98661]
  for(const [j,c] of strata.entries()){
    box(j<2?hot:root,rock(c),4.69,.441,2.27,0,-2.53+.44*j,0)
  }
  for(let j=0;j<16;j++){
    const x=-2+j*.266
    const stone=mesh(hot,rock(j%2?0xf66f27:0xd74c22),new T.IcosahedronGeometry(.294,1),x,-2.58+.086*cos(j*.72),1.078)
    stone.scale.set(1.14,.81+.33*cos(j),.55)
    const dot=bead(hot,ink(0xffd468),.024,x,-2.5,1.25,7)
    moving.push(t=>{
      const f=(j/16+t*.32)%1
      dot.position.y=-2.39+.468*f
      dot.position.x=x+.029*sin(8*f)
      dot.scale.set(1,2.1,1)
    })
  }
  const wet=paint(0x118fb8,.18,.38),cyan=ink(0x67e9ff)
  const pool=bead(spring,wet,.47,-.19,-1.49,1.13,34)
  pool.scale.set(1.86,1.11,.4)
  const fissure=u=>[-2.34+1.73*u,.23-1.58*u+.094*sin(15*u),1.148]
  path(spring,wet,fissure,.063,42)
  for(let j=0;j<6;j++){
    const o=bead(spring,cyan,.034,0,0,0,7)
    moving.push(t=>{
      const [x,y,z]=fissure((j/6+t*.25)%1)
      o.position.set(x,y,z+.07)
    })
  }
  const tube=new T.CatmullRomCurve3([[0,-1.38,1.165],[.092,-.93,1.165],[-.084,-.34,1.165],[.014,.29,1.165],[.02,.37,.676],[0,.54,.34]].map(v=>new T.Vector3(...v)))
  mesh(pipe,new T.MeshStandardMaterial({color:0xffe3aa,transparent:true,opacity:.44,depthWrite:false}),new T.TubeGeometry(tube,63,.186,14))
  mesh(pipe,wet,new T.TubeGeometry(tube,63,.097,12))
  for(let j=0;j<24;j++){
    const o=bead(spring,cyan,.041,0,0,0,9)
    moving.push(t=>{
      const u=(j*.1461+t*.41)%1
      const v=tube.getPoint(u)
      o.position.set(v.x+.053*cos(7*j+4*u),v.y,v.z+.121)
      o.scale.setScalar(.49+.54*u)
    })
  }
  for(let j=0;j<47;j++){
    const q=tau*j/47,r=.5+.078*cos(7*q)
    const stone=mesh(root,rock(j%2?0xe6c193:0xffdfb1),new T.IcosahedronGeometry(.204,0),r*cos(q),.34,.34+r*sin(q))
    stone.scale.set(1,.98+.37*cos(j),1)
  }
  mesh(pipe,wet,new T.CylinderGeometry(.454,.382,.153,41),0,.44,.34)
  for(let j=0;j<8;j++){
    const x=(j%2?1:-1)*(1.08+.34*(j%3)),z=-.83+.36*(j%4)
    const h=.3+.17*cos(j)
    bar(root,rock(0x493438),.057,[x,.321,z],[x,.321+h,z])
    mesh(root,rock(0x317158),new T.ConeGeometry(.198,.53,7),x,.517+h,z)
  }
  const particles=[cyan,ink(0xc3fafa),ink(0x3498ee)]
  for(let j=0;j<133;j++){
    const a=j*2.4,r=.24+.56*(.5+.5*sin(3.1*j)),h=1.26+1.66*cos(3.49*j)**2
    const o=bead(eruption,particles[j%3],.027+.028*sin(j)**2,0,0,0,7)
    moving.push((t,power)=>{
      const u=(t*.62+j*.6741)%1
      o.position.set(cos(a)*r*u,.519+h*4*u*(1-u)*power,.34+sin(a)*r*u)
      o.scale.set(.79*power,(1.68+2.96*(1-u))*power,.79*power)
    })
  }
  const foam=rock(0xe5f6fe)
  for(let j=0;j<26;j++){
    const steam=mesh(eruption,foam,new T.IcosahedronGeometry(.135,1))
    moving.push((t,power)=>{
      const f=(j/26+t*.34)%1
      steam.position.set((.2+.42*f)*cos(j)+.58*f*f,.51+2.5*f*power,.39+.48*sin(j))
      steam.scale.setScalar((.52+.77*f)*power*min(1,12*(1-f),f*14))
    })
  }
  function update(t=0){
    const power=.04+.96*min(1,max(0,.8+1.34*cos(.94*t)))
    for(const fn of moving)fn(t,power)
  }
  function view(id,aspect=1){
    const [x,y,z,d]=({water:[-.56,-1.18,1.18,3.11],conduit:[0,-.3,1,2.75],heat:[0,-2.16,1,5.46/min(1.5,max(1,aspect))],eruption:[0,1.88,.35,4.52]})[id]||[0,.29,0,7.69*min(1,max(.79,aspect))]
    return {center:[x,y,z],span:d,yaw:id?-.18:-.32,pitch:id?.093:.14}
  }
  update()
  return {root,targets,update,view}
}
