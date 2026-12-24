import {T,model,mesh,group,bead,bar,ink,path,tau} from '../lib/forms.js'
const {sin,cos,PI,max,min}=Math
export function create(){
  const {root,part,targets}=model()
  const spinner=group(root),inclined=group(spinner)
  inclined.rotation.z=-.62
  const star=part('star',null,inclined),field=part('field',[-2.08,0,0],inclined)
  const beams=part('beams',[0,2.92,0],inclined)
  const axis=part('axis',[0,-2.34,0])
  const guide=ink(0xe2fbff,.71)
  for(let j=-13;j<=13;j++)bar(axis,guide,.022,[0,j*.224,0],[0,j*.224+.135,0],6)
  const spinRing=mesh(axis,ink(0x8accea,.65),new T.TorusGeometry(1.24,.015,6,100))
  spinRing.rotation.x=PI/2
  const arrow=bead(axis,ink(0xfffffa),.057,1.24,0,0)
  const shell=new T.MeshStandardMaterial({color:0xb8eaff,emissive:0x207bff,emissiveIntensity:.74})
  bead(star,shell,.91,0,0,0,48)
  const traces=[]
  for(let j=0;j<12;j++)for(const r of [1.44,2.22]){
    const q=tau*j/12
    const start=Math.asin(Math.sqrt(.91/r))
    const curve=u=>{
      const a=start+u*(PI-2*start),d=r*sin(a)**2
      return [d*sin(a)*cos(q),d*cos(a),d*sin(a)*sin(q)]
    }
    path(field,ink(r<2?0xb173fd:0x5b9eff,.83),curve,.013,36)
    if(!(j%2))traces.push([curve,bead(field,ink(0xf69bff),.045,0,0,0,8),j])
  }
  for(const sign of [-1,1]){
    bead(star,ink(0xfff6d2),.27,0,sign*.75,0,18)
    for(let j=1;j<=4;j++){
      const cone=mesh(beams,ink(j<2?0xeaffff:0x57e4ff,.9/(j*j)),new T.CylinderGeometry(.151*j,.031*j,2.4,24),0,2.1*sign,0)
      if(sign<0)cone.rotation.x=PI
    }
  }
  function update(t=0){
    spinner.rotation.y=.78*t-.17
    arrow.position.set(1.24*cos(.78*t),0,-1.24*sin(.78*t))
    for(const [curve,point,j] of traces)point.position.set(...curve((t*.23+j/12)%1))
  }
  function view(id,aspect=1){
    const near=id==='star'||id==='field'
    return {center:[0,0,0],span:id==='star'?3.2:id==='field'?5.33:7.48*min(1,max(.85,aspect)),yaw:near?spinner.rotation.y:.17,pitch:id==='axis'?.41:.12}
  }
  update()
  return {root,targets,update,view}
}
