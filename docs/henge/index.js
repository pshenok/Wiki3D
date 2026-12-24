import {exhibit,stone,trim,slate,metal,mesh,box,round,onCircle,group,sin,cos,PI,tau,T} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,.66,0,9.7,7.46,.33,.66])
  const ring=w.detail('ring',[3.58,.84,0],[2.26,.96,.82,5.97,4.18,1.24,.25])
  const center=w.detail('trilithons',[0,2.19,-1.89],[0,1,0,5.45,5.32,-.28,.74])
  const blue=w.detail('bluestones',[-2.5,.54,.76],[-1.23,.68,.19,4.35,3.56,.92,.93])
  const caps=w.detail('lintels',[-.38,1.42,3.66],[0,1.21,3.23,4.76,3.21,.13,.54])
  const rocks=[0xb3a88e,0xa09786,0xab9f8d,0x928c80].map(metal)
  const little=metal(0x577687)
  round(w.root,metal(0x594c37),4.71,.23,0,-.16,0)
  round(w.root,metal(0x94a85e),4.73,.13,0,-.043,0)
  function block(g,x,y,z,width,h,depth,m,i){
    const geo=new T.BoxGeometry(width,h,depth,2,3,2)
    const a=geo.attributes.position
    for(let j=0;j<a.count;j++){
      const X=a.getX(j),Y=a.getY(j),Z=a.getZ(j)
      a.setXYZ(j,X*(1-.058*Y)+.023*sin(21*Y+3*Z+i),Y+.012*cos(X*19+i+Z*4),Z+.017*cos(X*31+Y*10+i))
    }
    geo.computeVertexNormals()
    mesh(g,m,geo,x,y,z)
  }
  onCircle(ring,30,3.65,(b,i)=>block(b,0,.652,0,.5,1.31,.36,rocks[i%4],i))
  onCircle(caps,30,3.63,(b,i)=>{
    b.rotation.y+=PI/30
    const a=(i+.5)*tau/30
    b.position.set(3.63*sin(a),0,3.63*cos(a))
    block(b,0,1.45,0,.758,.28,.386,rocks[(i+1)%4],i+3)
  })
  for(let i=-2;i<=2;i++){
    const a=PI+i*.78,g=group(center,null,1.92*sin(a),0,1.92*cos(a))
    g.rotation.y=a
    const h=2.24-.247*Math.abs(i)
    for(const x of [-.312,.312])block(g,x,h/2,0,.525,h,.44,rocks[i+2===4?0:i+2],i)
    block(g,0,h+.168,0,1.25,.34,.5,rocks[3],i+3)
  }
  onCircle(blue,40,2.84,(b,i)=>block(b,0,.321,0,.245,.68+.091*cos(i*7),.237,little,i))
  for(let i=-6;i<=6;i++)block(blue,1.11*sin(i*.361),.364,-1.11*cos(i*.361),.197,.72,.21,little,i)
  w.motion.push((t,id)=>caps.position.y=id==='lintels'?.19*(1-Math.cos(1.32*t)):0)
  return w
}
