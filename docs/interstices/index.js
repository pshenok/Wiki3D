import {collection,bead,metal,tau} from '../lib/forms.js'
const {sin,cos,sqrt}=Math
export function create(){
  const r=.56,three=Array.from({length:3},(_,k)=>[2*r*cos(k*tau/3)/sqrt(3),2*r*sin(k*tau/3)/sqrt(3),0])
  const tetra=three.map(([x,y])=>[x,y,-r/sqrt(6)]).concat([[0,0,3*r/sqrt(6)]])
  const oct=[]
  for(let i=0;i<3;i++)for(const s of [-1,1]){
    const p=[0,0,0]
    p[i]=s*r*sqrt(2)
    oct.push(p)
  }
  return collection([['triangle',three],['tetra',tetra],['octa',oct]],(g,points)=>{
    const gap=Math.hypot(...points[0])-r
    bead(g,metal(0xffad18),gap,0,0,0,24)
    const shell=points.map(p=>bead(g,metal(0x23b5d3),r,...p,24))
    return t=>{
      const scale=1+.38*Math.max(0,cos(1.32*t))
      shell.forEach((m,i)=>m.position.fromArray(points[i]).multiplyScalar(scale))
      g.rotation.set(points.length===6?.615:0,(points.length===6?.785:points.length===4?Math.PI:0)+.68*(t-.24),0)
    }
  },3.52)
}
