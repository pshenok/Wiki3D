import {exhibit,stone,ivory,trim,dark,warm,bronze,slate,metal,mesh,box,round,poly,group,ring,column,bar,sin,cos,tau,PI,T} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,2.6,0,8.45,7.52,-.31,.33])
  const shell=w.detail('rotunda',[-2.8,1.35,-.21],[0,1.43,0,7.4,5,.32,.45])
  const dome=w.detail('dome',[1.47,5.25,-.62],[0,4.49,0,6.85,4.84,-.54,.24])
  const light=w.detail('oculus',[0,5.94,0],[0,5.74,0,4,2.95,.66,1.05])
  const coffers=w.detail('coffers',[-1.46,4.34,-2.13],[-1.32,4.18,-1.75,3.73,3.2,.4,-.5])
  round(shell,trim,3.37,.3,0,-.15,0)
  round(shell,ivory,3.28,.045,0,.015,0)
  for(let r=.55;r<3;r+=.48)ring(shell,warm,r,.04,.022)
  const width=PI*1.22,start=PI-width/2
  for(let i=0;i<34;i++){
    const a=start+width*(i+.5)/34
    const b=group(shell,null,3.082*sin(a),1.5,3.082*cos(a))
    b.rotation.y=a
    box(b,i%2?stone:trim,.371,3,.49,0,0,0)
  }
  for(let i=0;i<=10;i++){
    const a=start+width*i/10
    column(shell,2.7*sin(a),.05,2.7*cos(a),2.59,.11)
  }
  for(const y of [.13,2.78,2.96])ring(shell,ivory,2.96,y,.148,start,start+width)
  // Cutaway exposes just over half of the dome and of its five coffer rings.
  const lining=metal(0x926442)
  lining.side=T.DoubleSide
  mesh(dome,lining,new T.SphereGeometry(3.04,52,22,PI/2+start,width,.197,PI/2-.197),0,3,0)
  for(let i=0;i<5;i++){
    const elevation=.13+i*.234
    for(let j=-8;j<=8;j++){
      const a=PI+j*tau/28,h=3*Math.cos(elevation)
      const b=group(coffers,null,h*sin(a),3+3*sin(elevation),h*cos(a))
      b.rotation.order='YXZ'
      b.rotation.y=a;b.rotation.x=-elevation
      const ww=h*.215
      box(b,stone,ww,.656,.063,0,0,0)
      box(b,trim,ww*.77,.49,.034,0,0,-.037)
      box(b,dark,ww*.54,.34,.021,0,0,-.061)
    }
  }
  for(const a of [start,start+width]){
    for(let i=0;i<18;i++){
      let t=(i+.5)*1.36/18
      let b=group(dome,null,3.02*cos(t)*sin(a),3+3.02*sin(t),3.02*cos(t)*cos(a))
      b.rotation.order='YXZ';b.rotation.y=a;b.rotation.x=-t
      box(b,ivory,.1,.23,.14,0,0,0)
    }
  }
  ring(light,bronze,.63,5.94,.09)
  const patch=round(light,bronze,.59,.017,0,.082,0)
  const beam=bar(light,new T.MeshBasicMaterial({color:0xffec9a,transparent:true,opacity:.17,depthWrite:false}),.59,[0,0,0],[0,1,0],36)
  w.motion.push(t=>{
    const x=1.94*sin(t*.45)
    patch.position.x=x
    beam.position.set(x/2,3,0)
    beam.rotation.z=Math.atan2(x,5.85)
    beam.scale.y=Math.hypot(5.85,x)
  })
  return w
}
