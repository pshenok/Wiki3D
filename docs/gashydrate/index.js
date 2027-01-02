import {T,metal,bead,bar} from '../lib/forms.js'
import {brass,steel} from '../gears/parts.js'
import {ivory,cyan} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

const phi=(1+Math.sqrt(5))/2,interval=2.38
// Orient a pentagonal face toward the reader.
const rotation=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,phi,1).normalize(),new T.Vector3(0,0,1))
const points=[]
function corner(x,y,z){
  points.push(new T.Vector3(x,y,z).applyQuaternion(rotation).multiplyScalar(1.116))
}
for(const i of [-1,1])for(const j of [-1,1]){
  for(const k of [-1,1])corner(i,j,k)
  corner(0,i/phi,j*phi)
  corner(i/phi,j*phi,0)
  corner(j*phi,0,i/phi)
}
const face=points.map(p=>p.z>1.5)
const edges=[]
for(const [i,a] of points.entries()){
  for(let j=0;j<i;j++)if(a.distanceTo(points[j])<1.42)edges.push([i,j])
}
// Disordered water positions after the cage opens.
const pool=[
  [-0.38,0.41,-0.25],[-0.74,-0.14,-0.58],[-0.07,0.02,-0.54],[0.12,-0.53,-0.84],[-0.91,0.63,-0.49],
  [-0.2,1.03,-0.1],[-0.98,0.24,0.22],[-0.54,-0.99,0.23],[0,0.69,0.8],[1.15,-0.07,-0.32],
  [0.43,0.31,-0.63],[-0.3,-0.29,0.31],[0.34,0.89,-0.19],[0.79,-0.42,-0.72],[-1.14,-0.39,-0.18],
  [0.7,0.73,0.25],[0.41,-0.85,0.72],[-0.68,-0.55,0.77],[0.75,0.08,0.18],[0.82,-0.85,0.33]
]
const clamp=x=>Math.max(0,Math.min(1,x))
const ease=x=>clamp(x)**2*(3-2*clamp(x))
export function state(t){
  const q=Math.round(1e9*t/interval)/1e9%4
  const magnify=ease(q)-ease(q-1),open=ease((q-1.32)/.68),separate=ease((q-2)/.95)
  const scale=1+.32*magnify
  const guest=[1.917*separate,.243*separate,2.58*open-2.206*ease((q-2.58)/.39)]
  const water=points.map(({x,y,z},i)=>{
    const [a,b,c]=pool[i]
    const u=x*(1+.166*open),v=y*(1+.17*open),d=z*(1-.34*open)
    return [u+(-1.264+a-u)*separate,v+(b-v)*separate,d+(c-d)*separate]
  })
  return {water,scale,guest,links:1-ease((q-1)/.32)}
}
export function create(){
  const whole=[0,0,0,5.374,5.153,.027,.101]
  const w=exhibit(whole)
  w.interval=interval
  const cage=w.detail('cage',[0,0,0],[0,0,0,5.36,5.03,-.34,.19])
  const guest=w.detail('guest',[0,0,0],[0,0,0,5.235,5.015,.074,-.042])
  const release=w.detail('release',[0,0,0],[0,0,0,5.754,5.154,-.067,.211])
  const water=points.map((p,i)=>{
    const a=bead(face[i]?cage:release,cyan,.173,...p.toArray(),18)
    a.name='water'+i
    return a
  })
  const rails=edges.map(([a,b])=>{
    const gold=face[a]&&face[b]
    const edge=bar(gold?cage:release,gold?brass:steel,gold ? .067 : .036,points[a].toArray(),points[b].toArray())
    edge.name='link'+a+'-'+b
    return edge
  })
  const carbon=bead(guest,metal(0x405577),.359,0,0,0,28)
  carbon.name='carbon'
  for(const [x,y,z] of [[1,1,1],[-1,-1,1],[-1,1,-1],[1,-1,-1]]){
    const to=[.37*x,.37*y,.37*z]
    bead(guest,ivory,.187,...to,20).name='hydrogen'
    bar(guest,ivory,.067,[0,0,0],to)
  }
  const rim=points.findIndex((p,i)=>face[i]&&p.x<-.5&&p.y>.6)
  const rimWater=points.findIndex(p=>p.x>1&&p.y<-1.2)
  guest.rotation.set(.17,.32,.231)
  w.motion.push(t=>{
    const s=state(t)
    guest.position.set(...s.guest)
    guest.scale.setScalar(s.scale)
    water.forEach((a,i)=>a.position.set(...s.water[i]))
    rails.forEach(a=>{
      a.visible=s.links>0
      a.scale.set(s.links,1,s.links)
    })
    cage.userData.anchor=s.water[rim]
    release.userData.anchor=s.water[rimWater]
  })
  w.update()
  return w
}
