import {T,model,mesh,bar,box,bead,path,surface,ink,metal,tau} from '../lib/forms.js'
const {PI,min,max,sin,cos}=Math
export function create(){
  const {root,targets,part}=model()
  const core=part('core',[3.84,.21,0]),clad=part('cladding',[2.11,.48,0])
  const light=part('reflection',[2.2,.285,0]),signal=part('pulse',[1.13,0,0])
  // The front half is removed so the entire ray stays visible.
  function layer(g,a,b,r,R,tint,edge){
    const coat=new T.MeshStandardMaterial({color:tint,side:T.DoubleSide,roughness:.36,metalness:.19})
    const cross=new T.MeshStandardMaterial({color:edge,side:T.DoubleSide,roughness:.51})
    for(const d of [r,R]){
      if(!d)continue
      surface(g,coat,(u,v)=>[a+(b-a)*u,d*cos(PI*v),-d*sin(PI*v)],3,36)
    }
    for(const side of [-1,1]){
      box(g,cross,b-a,R-r,.011,(a+b)/2,side*(R+r)/2,0)
      bar(g,coat,.016,[a,side*R,.007],[b,side*R,.007],8)
    }
    for(const x of [a,b])surface(g,cross,(u,v)=>{
      const d=r+(R-r)*u
      return [x,d*cos(v*PI),-d*sin(v*PI)]
    },2,35)
  }
  layer(core,-4.41,4.41,0,.285,0x0c4b75,0x144669)
  layer(clad,-4.41,3.57,.285,.57,0x37afcc,0x71d5fa)
  layer(root,-4.41,1.69,.57,.751,0x314463,0x4d607e)
  layer(root,-4.41,.348,.751,.978,0xff762d,0xeba339)
  for(let k=0;k<9;k++){
    const x=-4.23+k*.507
    path(root,metal(0x984321),u=>[x,.982*cos(PI*u),-.982*sin(PI*u)],.021,24)
  }
  const at=u=>{
    const x=-4.4+8.8*u
    const v=(u*4+.5)%2
    return [x,.285*(1-2*Math.abs(1-v)),.034]
  }
  const ends=[0,.125,.375,.625,.875,1]
  for(let j=1;j<ends.length;j++){
    const p=at(ends[j-1]),q=at(ends[j])
    bar(light,ink(0xffde49),.024,p,q,9)
    bar(light,ink(0xff8537,.24),.068,p,q,9)
    if(j<ends.length-1)bead(light,ink(0xffad42),.056,...q,10)
  }
  light.userData.anchor=at(.625)
  const dots=Array.from({length:11},(_,j)=>bead(signal,ink(0xffffc1),j%3?.037:.072,0,0,0,11))
  function update(t=0){
    dots.forEach((o,i)=>o.position.set(...at((t*.278+.013*i+.27)%1)))
    signal.userData.anchor=dots[5].position.toArray()
  }
  function view(id,aspect=1){
    const [x,y,d]=({core:[3.41,.04,2.54],cladding:[2.11,0,3.05],reflection:[1.1,.126,2.43],pulse:[0,0,10.13/min(2.12,max(1,aspect))]})[id]||[0,0,10.4/min(2.12,max(1,aspect))]
    return {center:[x,y,-.16],span:d,yaw:id==='reflection'?.07:.396,pitch:id==='reflection'?.042:.355}
  }
  update()
  return {root,targets,update,view}
}
