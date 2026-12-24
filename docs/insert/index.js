import {exhibit} from '../lib/exhibit.js'
import {box,group,metal,ink,sky,aqua,casework,brass,dim,numeral,smooth} from '../lib/digital.js'
export function passes(input){
  const a=input.slice(),steps=[]
  for(let i=1;i<a.length;i++){
    let j=i
    while(j>0&&a[j-1]>a[i])j--
    steps.push({a:a.slice(),i,j})
    a.splice(j,0,a.splice(i,1)[0])
  }
  steps.push({a,i:a.length,j:a.length})
  return steps
}
export function create(){
  const w=exhibit([0,2.42,.4,8.84,6.58,.24,.36])
  w.interval=2.08
  const base=w.detail('prefix',[-2.29,0,0],[0,1,0,8.89,4.1,.23,.43])
  const pick=w.detail('key',[0,0,0],[0,2.51,.52,8.79,6.16,.15,.24])
  const bars=w.detail('shift',[1,1,0],[.38,1.84,0,8.81,5.55,.37,.43])
  const steps=passes([5,2,7,4,1,6,3]),teal=metal(aqua),blue=metal(sky)
  box(base,casework,7.49,.38,1.62,0,-.2,0)
  const cells=steps[0].a.map((_,i)=>box(base,teal,.89,.08,1.4,i-3,0,0))
  const make=(parent,v)=>{
    const g=group(parent),h=.48*v+1
    box(g,blue,.85,h,.79,0,h/2,0)
    numeral(g,0,h-.528,.423,.425,ink(0xffffff),casework)(v)
    return g
  }
  const fixed=Array.from({length:7},(_,i)=>make(bars,i+1))
  const keys=Array.from({length:7},(_,i)=>make(pick,i+1))
  w.motion.push(t=>{
    const q=t/w.interval%steps.length,k=Math.floor(q),{a,i,j}=steps[k]
    const phase=b=>smooth(Math.min(1,Math.max(0,(q-k-b)/.28)))
    const lift=phase(0)-phase(.63),move=phase(.308)
    cells.forEach((m,n)=>m.material=n<i?teal:dim)
    keys.forEach(g=>g.visible=false)
    a.forEach((v,n)=>{
      const g=fixed[v-1]
      g.visible=n!==i
      g.position.set(n-3+(n>=j&&n<i?move:0),.075,0)
      g.children[0].material=n<i?teal:blue
      if(n===i){
        const key=keys[v-1]
        key.visible=true
        key.children[0].material=brass
        key.position.set(i-3+(j-i)*move,.075+lift,1.365*lift)
        pick.userData.anchor=key.position.toArray()
      }
    })
    if(i===7){
      fixed[6].visible=false
      keys[6].visible=true
      keys[6].position.copy(fixed[6].position)
      keys[6].children[0].material=teal
      pick.userData.anchor=[3,2,0]
    }
  })
  return w
}
