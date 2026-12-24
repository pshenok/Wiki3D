import {exhibit,stone,ivory,trim,dark,warm,water,slate,metal,box,round,bead,path,tree,group,PI,T} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,2.81,0,8.04,8.15,.46,.31])
  const vents=w.detail('vents',[-1.13,5.45,.743],[-1.12,5.59,0,3.96,2.82,-.63,.32])
  const shaft=w.detail('shaft',[-1.15,3.43,0],[-1.1,3.37,0,4.46,4.74,.24,.14])
  const room=w.detail('room',[1.25,.89,1.26],[0,1.16,.6,6.35,3.89,.36,.53])
  const current=w.detail('air',[-2.58,5.43,.61],[-.6,3,.29,7.12,6.92,-.28,.3])
  box(w.root,slate,6.65,.32,4.71,0,-.2,0)
  box(w.root,trim,6.66,.09,4.76,0,-.027,0)
  for(let i=0;i<4;i++)tree(w.root,2.95,1.7-i*1.04,.74+i*.17)
  box(room,ivory,5.16,.09,3.56,0,.072,0)
  box(room,stone,5.16,2.17,.18,0,1.13,-1.67)
  box(room,stone,.2,2.17,3.48,-2.49,1.13,0)
  for(let x of [-2.21,.16,2.4])box(room,warm,.185,2.19,.185,x,1.16,1.61)
  box(room,trim,5.19,.188,.24,0,2.29,1.63)
  box(room,trim,5.19,.188,1.58,0,2.29,-.97)
  box(room,warm,2.53,.031,2.57,1,.151,.045)
  box(room,water,2.27,.036,2.31,1,.16,.045)
  box(room,ivory,1.94,.041,1.98,1,.17,.045)
  box(shaft,stone,1.76,2.57,.15,-1.1,3.39,-.716)
  for(const x of [-1.93,-1.11,-.28])box(shaft,x===-1.11?warm:ivory,.125,2.53,1.47,x,3.44,-.015)
  for(const y of [2.39,4.64,6.11])for(const s of [-1,1]){
    box(vents,trim,1.96,.142,.16,-1.1,y,s*.8)
    box(vents,trim,.17,.142,1.6,-1.1+s*.895,y,0)
  }
  for(const x of [-1.94,-1.54,-1.13,-.72,-.29])for(const z of [-.711,.711])box(vents,stone,.129,1.46,.138,x,5.38,z)
  for(const x of [-1.94,-.29])for(const z of [-.26,.26])box(vents,stone,.129,1.46,.138,x,5.38,z)
  for(let i=0;i<3;i++)box(vents,i%2?warm:ivory,2.15-i*.105,.108,1.93-i*.11,-1.1,6.2+.109*i,0)
  const white=metal(0xd4fdff)
  for(let i=0;i<3;i++){
    const z=.11+.19*i
    const curve=new T.CatmullRomCurve3([[-3.65,5.62+i*.165,z],[-1.62,5.31+i*.14,z],[-1.49,4.01,z],[-1.49,2.64,z],[-1.23,.72,z],[.73,.77,z],[3.47,1.41,z]].map(p=>new T.Vector3(...p)))
    path(current,water,u=>curve.getPointAt(u).toArray(),.024)
    for(let k=0;k<9;k++){
      const b=bead(current,white,.058,0,0,0,10)
      w.motion.push(t=>b.position.copy(curve.getPointAt((t*.17+k/9+i*.02)%1)))
    }
  }
  return w
}
