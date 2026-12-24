import {T,collection,bar,bead,metal,sky,gold,aqua} from '../lib/forms.js'
const {cos,sin,sqrt,PI,hypot}=Math
const dist=(a,b)=>hypot(...a.map((v,i)=>v-b[i]))
// A finite fragment of the two interpenetrating face-centered cubic sublattices.
function diamond(){
  const pts=[]
  for(let x=-2;x<=2;x++)for(let y=-2;y<=2;y++)for(let z=-2;z<=2;z++){
    const a=[x,y,z]
    if(a.every(v=>v%2===0)&&(x+y+z)%4===0||a.every(v=>v%2!==0)&&(x+y+z-3)%4===0)pts.push(a.map(v=>v*.37))
  }
  return [pts,.37*sqrt(3)]
}
function graphite(){
  const mesh=new Map(),d=.29
  for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++)if(Math.abs(j+k)<=1)
    for(let a=0;a<6;a++)for(let layer=-1;layer<=1;layer++){
      const p=[d*(1.5*j+cos(PI*a/3)+(layer===0?1:0)),layer*.57,d*(sqrt(3)*(k+j/2)+sin(PI*a/3))]
      mesh.set(p.map(x=>Math.round(x*1000)).join('/'),p)
    }
  return [[...mesh.values()],d]
}
function fullerene(){
  const edges=new T.EdgesGeometry(new T.IcosahedronGeometry(1.32,0))
  const pts=[],v=edges.attributes.position
  for(let j=0;j<v.count;j+=2){
    const a=new T.Vector3().fromBufferAttribute(v,j),b=new T.Vector3().fromBufferAttribute(v,j+1)
    for(const s of [1/3,2/3])pts.push(a.clone().lerp(b,s).toArray())
  }
  return [pts,dist(pts[0],pts[1])]
}
export function create(){
  return collection([['diamond',diamond,sky],['graphite',graphite,aqua],['fullerene',fullerene,gold]],(p,make,c)=>{
    const [pts,d]=make(),m=metal(c),link=metal(0x96b1cd)
    pts.forEach((a,i)=>{
      bead(p,m,d*.23,...a,12)
      for(const b of pts.slice(i+1))if(Math.abs(dist(a,b)-d)<1e-4)bar(p,link,d*.078,a,b,6)
    })
    return t=>p.rotation.set(.44,.52+t*.15,.02)
  })
}
