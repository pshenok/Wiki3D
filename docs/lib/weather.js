// Shared geometry for schematic atmospheric cross-sections.
import {T,box,metal,ink,mesh,bar,bead,group,tau,path,paint} from './forms.js'
import {cyl} from '../gears/parts.js'
import {exhibit} from './exhibit.js'
export {T,box,metal,ink,mesh,bar,bead,group,tau,path,paint,cyl,exhibit}
export const amber=0xffbc43,cool=0x55daff,coral=0xff664b,grass=0x76b86d
export function random(seed=9182){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}
export function field(p,rad=3,col=grass){
  cyl(p,metal(0x8d6144),rad,.33,0,-.247,0,64,'y',rad)
  cyl(p,metal(col),rad,.1,0,-.045,0,64,'y')
}
export function cloud(p,x,y,z,w,h,d,shade=0,n=29){
  const seed=random(Math.floor((70+x+y)*137))
  const g=group(p,null,x,y,z)
  const geo=new T.IcosahedronGeometry(1,1)
  const colors=[0x5a7192,0x7a94ae,0xa6bfdc,0xd2e4f6,0xf7faff].map(c=>paint(c,.02,.91))
  for(let i=0;i<n;i++){
    const a=i*2.4,r=Math.sqrt(i/n)*.86
    const u=r*Math.cos(a),v=r*Math.sin(a)
    const b=(1-r)*.67+seed()*.29
    const mat=colors[Math.max(0,Math.min(4,Math.floor(b*5)+1-shade))]
    mesh(g,mat,geo,u,b*.74,v).scale.set(.26+seed()*.19,b*.72+.06,.27+seed()*.2)
  }
  g.scale.set(w,h,d)
  return g
}
export function trace(w,p,color,f,count=4,rate=.27,r=.022){
  const m=ink(color)
  path(p,m,f,r,62)
  for(let i=0;i<count;i++){
    const dot=bead(p,m,r*3.2,0,0,0,9)
    w.motion.push(t=>dot.position.set(...f((t*rate+i/count)%1)))
  }
}
export function rain(w,p,x,y,z,width,depth,n){
  const seed=random(56),m=ink(0x64bffa)
  for(let i=0;i<n;i++){
    const a=seed(),u=x+(seed()-.5)*width,v=z+(seed()-.5)*depth
    const b=bar(p,m,.014,[0,0,0],[.04,.19,0],6)
    w.motion.push(t=>b.position.set(u,.065+((a+1-(t*.6)%1)%1)*(y-.16),v))
  }
}
