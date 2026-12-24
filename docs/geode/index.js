import {scene,curve,points,TAU,V} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,paint,add,oval,tube,rim,sheet,batch,show,camera}=scene()
  const rind=part('rind',[-2.036,.663,-.594]),bands=part('bands',[1.611,1.113,.027])
  const crystals=part('quartz',[.704,-1.351,.098]),space=part('cavity',[-.27,.249,-.359])
  const lilac=0xac80eb,grape=0x6840c0,indigo=0x462b81
  const rock=paint(0x735143,{flatShading:true,roughness:.836})
  // The cut is in the XY plane. The rock and the agate bands follow the
  // same irregular outline, with more variation on the uncut exterior.
  function bowl(a,b,r){
    const ripple=.046*cos(5*a)+.029*cos(9*a)+.017*cos(17*a)
    const f=r*(1+ripple*sin(b)**2)
    return [2.264*f*cos(a)*sin(b),2.396*f*sin(a)*sin(b),-2.238*r*cos(b)]
  }
  sheet(rind,63,26,(u,v)=>bowl(TAU*u,v*PI*.5,1+.038*sin(251*u+6*v)*sin(23*v)*v),rock,true)
  const stratum=(g,inner,outer,c)=>{
    sheet(g,134,4,(u,v)=>bowl(TAU*u,PI*.5,inner+(outer-inner)*v),c,true)
  }
  stratum(rind,.931,1.019,0x8b604a)
  const colors=[0xe6bf88,0xe6e3d0,0x9591cb,0xe1c4e4,0x7871ad,0x6730a3,0xdbcddd,0x8a6ed0]
  for(let i=0;i<8;i++)stratum(bands,.754+.0222*i,.754+.0222*(i+1),colors[7-i])
  sheet(space,92,25,(u,v)=>bowl(TAU*u,v*PI*.5,.754),indigo,true)
  const mats=[0x6836ca,0x5837b9,0x9671f1,0x7651e1].map(c=>paint(c,{flatShading:true,roughness:.173,metalness:.233}))
  const tip=paint(0xc6a6ff,{flatShading:true,roughness:.173,metalness:.154})
  // A hexagonal prism and a six-faced point for each specimen.
  for(let i=0;i<214;i++){
    const a=i*2.3999632,b=Math.acos((i+.18)/214)
    const p=V(bowl(a,b,.761))
    const normal=p.clone().normalize().multiplyScalar(-1)
    const x=normal.clone().cross(V([0,1,0])).normalize()
    const z=x.clone().cross(normal).normalize()
    const length=.201+.54*(.5+.5*sin(i*4.414))**2+.185*sin(b)
    const width=.149+.086*(.5+.5*cos(i*6.871))
    const base=p.clone().addScaledVector(normal,-.059)
    const shape=(u,v)=>{
      const r=width*(v<.69?1:Math.max(0,1-(v-.69)/.31)),q=TAU*u+i*.168
      return base.clone().addScaledVector(normal,v*length).addScaledVector(x,r*cos(q)+v*.072*sin(i*2.29)).addScaledVector(z,r*sin(q)).toArray()
    }
    sheet(crystals,6,2,(u,v)=>shape(u,.69*v),mats[i%4],true)
    sheet(crystals,6,1,(u,v)=>shape(u,.69+.31*v),i%7?mats[(i+1)%4]:tip,true)
  }
  batch(crystals)
  batch(bands)
  function update(t=0,id=''){
    show(id,id==='rind'?['bands','cavity']:id==='bands'?['rind','quartz','cavity']:id==='cavity'?['bands','rind']:['cavity'])
    crystals.position.z=id==='quartz'?.052*sin(1.04*t):0
    root.rotation.y=.274*sin(.713*t)
  }
  const frames={rind:[0,0,-.548,6.51,2.225,.217],bands:[1.659,.362,.023,2.971,.136,.094],
    quartz:[.238,-.174,-.837,3.739,.213,.476],cavity:[0,0,-.209,5.911,.28,.289]}
  const view=id=>camera(frames[id]||[.029,.046,-.156,6.318,-.327,.096])
  update()
  return {root,targets,update,view}
}
