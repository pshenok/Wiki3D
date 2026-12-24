import {ink,bar,bead,exhibit,cloud,random,field} from '../lib/weather.js'
const {sin}=Math
export function create(){
  const w=exhibit([0,2.43,0,6.61,6.78,.21,.1])
  w.interval=2.1
  field(w.root,2.49,0x455d68)
  cloud(w.root,0,4.49,0,2.44,.93,1.65,2,54)
  const lead=w.detail('leader',[-.42,3.3,.18],[0,3,0,4.46,4.22,.2,.11])
  const stream=w.detail('streamer',[.47,.57,.07],[.36,.67,0,3.68,2.1,.42,.19])
  const stroke=w.detail('return',[.24,2,.08],[0,2.44,0,5.8,5.3,.09,.03])
  const seed=random(2912)
  const nodes=Array.from({length:18},(_,i)=>[.29*sin(.63*i)+seed()*.46-.19,4.6-i*.22,seed()*.19])
  nodes.push([.31,.69,.1])
  const bottom=[[.41,.03,.19],[.23,.32,.1],[.39,.51,.1],nodes.at(-1)]
  function wire(g,a,b,m,r){bar(g,m,r,a,b,8);bead(g,m,r,...b,8)}
  const violet=ink(0x9c9bff),warm=ink(0xffb33f),white=ink(0xf5fcff)
  nodes.slice(1).forEach((b,i)=>{
    wire(lead,nodes[i],b,violet,.045)
    if(i%3===1){
      const s=i%2?1:-1
      let a=b
      for(let j=0;j<6;j++){
        const end=[a[0]+s*(.109+seed()*.29),a[1]-.02-seed()*.38,a[2]+seed()*.24-.12]
        wire(lead,a,end,violet,.018)
        a=end
      }
    }
  })
  bottom.slice(1).forEach((b,i)=>wire(stream,bottom[i],b,warm,.047))
  const route=[...bottom,...nodes.slice(0,-1).reverse()]
  const dot=bead(stroke,white,.119,0,0,0,16)
  const length=route.length-1
  route.slice(1).forEach((b,i)=>wire(stroke,route[i],b,white,.058))
  w.motion.push((t,focus)=>{
    const phase=Math.floor(t/w.interval)%3
    stroke.visible=focus?focus==='return':phase===2
    stream.visible=!!focus||phase>=1
    const x=(t/w.interval%1)*length,k=Math.floor(x)
    dot.position.set(...route[k].map((a,j)=>a+(route[k+1][j]-a)*(x-k)))
    dot.scale.setScalar(1.46)
  })
  return w
}
