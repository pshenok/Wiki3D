import {T,metal,bead,tau,sin,cos,ivory,trim,bronze,tile,slate,round,ring,exhibit} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,2.58,0,6.55,6.74,0.44,0.17])
  const mass=w.detail('mass',[0,2.31,1.31],[0,2.53,0,4.5,4,0.24,0.16])
  const cables=w.detail('cables',[-1.02,4.54,0],[0,4.17,0,4.02,3.24,0.39,0.32])
  const dampers=w.detail('dampers',[0.23,0.41,1.922],[0,0.44,0.89,5.78,3.05,0.32,0.29])
  round(w.root,slate,3,.26,0,-.12,0)
  ring(w.root,trim,2.83,.026,.054)
  const anchor=5.68,L=3.39,r=1.392
  for(let j=0;j<41;j++){
    const y=(j-20)*2*r/41,x=Math.sqrt(r*r-y*y)
    round(mass,j%3?bronze:metal(0xe49e33),x,2*r/41-.006,0,anchor-L+y,0,x,48)
  }
  ring(mass,bronze,1.627,1.38,.092)
  round(cables,slate,1.43,.18,0,anchor+.1,0)
  const up=new T.Vector3(0,1,0)
  for(let j=0;j<8;j++){
    const a=tau*j/8,x=sin(a),z=cos(a)
    const wire=round(cables,ivory,.034,L,0,0,0)
    const sleeve=round(dampers,tile,.113,.924,0,0,0)
    const rod=round(dampers,ivory,.061,1,0,0,0)
    const pivot=new T.Vector3(2.56*x,.217,2.56*z)
    bead(dampers,trim,.162,...pivot.toArray())
    w.motion.push(t=>{
      const angle=.118*sin(t*1.57)
      wire.rotation.z=angle
      wire.position.set(x*1.028+.5*L*sin(angle),anchor-.5*L*cos(angle),z*1.028)
      const top=new T.Vector3(1.628*x+L*sin(angle),1.38+L*(1-cos(angle)),1.628*z)
      const d=top.clone().sub(pivot)
      rod.scale.y=d.length()
      rod.position.copy(pivot).lerp(top,.5)
      sleeve.position.copy(pivot).addScaledVector(d.normalize(),.462)
      sleeve.quaternion.setFromUnitVectors(up,d)
      rod.quaternion.copy(sleeve.quaternion)
    })
  }
  w.motion.push(t=>{
    const a=.118*sin(1.57*t)
    mass.position.set(L*sin(a),L*(1-cos(a)),0)
  })
  return w
}
