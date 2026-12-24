import {T,model,mesh,bead,ink,path,tau} from '../lib/forms.js'
const {sin,cos,PI,max,min}=Math
export function create(){
  const {root,part,targets}=model()
  const horizon=part('horizon'),disk=part('disk',[2.63,0,.37]),jets=part('jets',[0,2.36,0])
  bead(horizon,ink(0x000005),1,0,0,0,76)
  const tracks=[]
  for(let i=0;i<39;i++){
    const r=1.32+i*.072
    const tint=new T.Color(0xfff4c5).lerp(new T.Color(0xff861c),i/38).lerp(new T.Color(0xb31831),(i/38)**2)
    const ring=mesh(disk,ink(tint,.67-.36*(i/38)),new T.RingGeometry(r-.035,r+.035,120))
    ring.rotation.x=PI/2
    ring.position.y=.036*cos(8*i)
    const a=i*2.76
    const flare=path(disk,ink(i%4?tint.multiplyScalar(1.42):0xffefe1),u=>{
      const q=a+u*(.55+.33*cos(i)),d=r+.059*u
      return [d*cos(q),.062+.03*sin(3*q),d*sin(q)]
    },.009+.006*(1+sin(i*13)),21)
    tracks.push({flare,v:1.5/(r**1.5)})
  }
  for(let i=0;i<9;i++){
    const ring=mesh(disk,ink(i?0xff8d26:0xfffbde,i?.19/i:1),new T.TorusGeometry(1.3,.018+i*.045,9,118))
    ring.rotation.x=PI/2
  }
  const markers=[]
  for(const side of [-1,1]){
    for(let j=0;j<3;j++){
      const jet=mesh(jets,ink([0xdffcff,0x53ceff,0x536dff][j],[.97,.42,.15][j]),
        new T.CylinderGeometry(.077+j*.114,.034+j*.021,1.99,30),0,side*2.17,0)
      if(side<0)jet.rotation.x=PI
    }
    for(let k=0;k<18;k++){
      markers.push({dot:bead(jets,ink(k%2?0xccfbff:0x579cff),.027,0,0,0,8),k,side})
    }
  }
  function update(t=0){
    for(const {flare,v} of tracks)flare.rotation.y=t*v
    for(const {dot,k,side} of markers){
      const u=(k/18+t*.4)%1,d=.091+.212*u,q=13*k+.55*t
      dot.position.set(d*cos(q),side*(1.19+2*u),d*sin(q))
      dot.scale.set(.9,.8+4.3*(1-u),.9)
    }
  }
  function view(id,aspect=1){
    if(id==='horizon')return {center:[0,0,0],span:3.62,yaw:.4,pitch:.32}
    if(id==='jets')return {center:[0,1.86,0],span:4.58,yaw:.43,pitch:.078}
    return {center:[0,0,0],span:9.36/min(id?1.11:1.36,max(1,aspect)),yaw:.24,pitch:id?.91:.398}
  }
  update()
  return {root,targets,update,view}
}
