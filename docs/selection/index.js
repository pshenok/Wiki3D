import {exhibit} from '../lib/exhibit.js'
import {group,box,metal,sky,aqua,cyl,brass,light,casework,graphite,numeral,smooth} from '../lib/digital.js'
export function steps(input){
  const a=input.slice(),frames=[]
  for(let i=0;i<a.length-1;i++){
    let least=i
    for(let j=i+1;j<a.length;j++){
      if(a[j]<a[least])least=j
      frames.push({a:a.slice(),i,j,least})
    }
    frames.push({a:a.slice(),i,j:least,least,exchange:true})
    ;[a[i],a[least]]=[a[least],a[i]]
  }
  frames.push({a,i:a.length,j:-1,least:-1})
  return frames
}
export function create(){
  const w=exhibit([0,.24,0,8.34,5.81,.23,.27])
  w.interval=.93
  const blocks=w.detail('scan',[0,0,.43],[0,.22,0,8.16,5.89,.38,.31])
  const min=w.detail('least',[0,2.12,.12],[0,1.96,0,8.38,3.06,.26,.27])
  const base=w.detail('prefix',[-2.34,-1.68,0],[0,-1.51,0,8.16,3.55,.27,.57])
  const seq=[5,2,6,1,4,3],frames=steps(seq)
  const x=i=>(i-2.5)*1.2,blue=metal(sky),cyan=metal(aqua)
  const cubes=seq.map(v=>{
    const g=group(blocks)
    const cuboid=box(g,blue,1,1.32,1,0,0,0)
    numeral(g,0,0,.512,.59,light,graphite)(v)
    return {g,cuboid,v}
  })
  const pads=seq.map((_,i)=>box(base,casework,1.15,.38,1.47,x(i),-1.47,0))
  const pointer=cyl(min,brass,.031,.68,0,2.13,0,24,'y',.337)
  w.motion.push(t=>{
    const u=t/w.interval,frame=frames[Math.floor(u)%frames.length]
    const {a,i,j,least,exchange}=frame
    pointer.visible=least>=0
    pointer.position.x=x(Math.max(0,least))
    min.userData.anchor=pointer.position.toArray()
    const f=smooth(u%1)
    pads.forEach((p,k)=>p.material=k<i?cyan:casework)
    cubes.forEach(({g,cuboid,v})=>{
      const k=a.indexOf(v),swap=exchange&&i!==least&&(k===least||k===i)
      const to=swap?(k===i?least:i):k
      const lift=swap?Math.sin(f*Math.PI):0
      g.position.set(x(k)+(x(to)-x(k))*f,lift*(k===least?1.01:-.36),lift*(k===least?1.19:-1.19))
      cuboid.material=k<i?cyan:k===least?brass:k===j?metalScan:blue
    })
  })
  const metalScan=metal(0xf16356)
  return w
}
