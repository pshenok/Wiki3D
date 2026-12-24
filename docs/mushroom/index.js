import {scene,points,TAU,V} from '../lib/organics.js'
const {PI,cos,sin,sqrt}=Math

// Composite model of a gilled mushroom. A section through the soil shows
// some of the much finer, longer-lived network below the fruiting body.
export function create(){
  const {root,targets,part,group,oval,sheet,tube,rim,paint,batch,show,camera}=scene()
  const cap=part('cap',[-1.11,2.65,1.04])
  const gills=part('gills',[1.94,1.35,.95])
  const stem=part('stem',[-.39,-.81,.44])
  const threads=part('mycelium',[-1.55,-2.29,.59])
  const spores=part('spores',[1.46,.26,1.34])
  let seed=124308
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
  function surface(a,r,h=0){
    const R=2.70*r*(1+.022*cos(4*a)+.011*cos(9*a)+.007*cos(18*a))
    const x=R*cos(a),z=R*sin(a)
    return [x+.12,1.13+.224*x+.33*z+.068*r*r*cos(7*a)+h,z]
  }
  const dome=(a,r)=>surface(a,r,.15+1.52*sqrt(Math.max(0,1-r*r)))
  sheet(cap,85,21,(u,v)=>dome(u*TAU,sin(.5*PI*v)),0xe7401b,true)
  sheet(cap,85,2,(u,v)=>surface(u*TAU,1-.027*v,.15*(1-v)),0xff6c2b,true)
  sheet(cap,85,5,(u,v)=>surface(u*TAU,.976*v),0xe6ad68,true)
  rim(cap,a=>surface(a,.973),.032,0xffcb84,96)
  // Irregular flecks follow the normal of the cap rather than the world axis.
  for(let i=0;i<69;i++){
    const a=i*2.39996,r=.958*sqrt((i+.16)/69)
    const p=V(dome(a,r)),dx=V(dome(a,r+.001)).sub(p),da=V(dome(a+.002,r)).sub(p)
    const w=.049+.119*rand()
    const m=oval(cap,p.toArray(),[w,.022+w*.146,w*(.63+.37*rand())],0xffebbe,9)
    m.quaternion.setFromUnitVectors(V([0,1,0]),da.cross(dx).normalize())
  }
  for(let j=0;j<76;j++){
    const a=TAU*j/76
    const blade=(u,v)=>{
      const r=(j%2?.393:.146)+u*(j%2?.58:.827)
      const h=.263*sin(u*PI)**.56
      return surface(a+.011*cos(4*r)+.012*(v*2-1),r,-h*sin(v*PI))
    }
    sheet(gills,13,4,blade,j%2?0xeebe7b:0xffdfaa)
  }
  function stalk(a,t){
    const x=.122-.38*sin(PI*t)
    const r=.38+.215*(1-t)**5+.091*sin(PI*t)**3+.028*cos(8*a+t*4)
    return [x+r*cos(a),-1.96+3.37*t,r*sin(a)]
  }
  sheet(stem,58,28,(u,t)=>stalk(u*TAU,t),0xffda94,true)
  oval(stem,[.081,-1.94,.04],[.565,.27,.566],0xf7ce94,19)
  sheet(stem,56,7,(u,v)=>{
    const a=u*TAU,r=.353+.411*v+.057*v*sin(8*a)
    return [r*cos(a)-.196,.52-.367*v+.045*v*cos(7*a),r*sin(a)]
  },0xffebc7,true)
  const soil=group()
  // The soil is context only.
  const ground=(a,u)=>[2.94*cos(a),-1.926-1.17*u+.065*sin(8*a)+.031*sin(19*a),1.184*sin(a)-.78]
  sheet(soil,84,4,(u,v)=>ground(u*TAU,v),0x643328,true)
  for(const k of [0,1])sheet(soil,84,3,(u,v)=>{
    const [x,y,z]=ground(u*TAU,k)
    return [x*v,(-1.926-1.17*k)*(1-v)+y*v,-.78+(z+.78)*v]
  },0x945238,true)
  for(let j=0;j<56;j++){
    const a=TAU*rand()
    const p=ground(a,.96*rand())
    oval(soil,p,[.035+.073*rand(),.044,.036],j%2?0xaa623a:0x4b3027,7)
  }
  // A branching network of hyphae across the section.
  for(let j=0;j<13;j++){
    const s=j%2?1:-1
    const slope=.27+.74*rand()
    const line=points(14,t=>[s*t*(1.07+1.51*(j/13))+.149*sin(t*7+j)*t,-1.96-t*(slope+.137*rand())-.127*sin(t*5+j)*t,.486+.294*t*rand()])
    tube(threads,line,t=>.043-.030*t,0xffdca6,28,5)
    for(const i of [3,5,8,10,12]){
      const [x,y,z]=line[i]
      const h=rand()-.56
      tube(threads,[line[i],[x+s*.136,y+h*.22,z+.049],[x+s*.201,y+h*.39,z+.03],[x+s*.46,y+h*.79,z+.091]],t=>.017-.012*t,0xffebb9,7,5)
    }
  }
  for(const g of [cap,gills,stem,soil,threads])batch(g)
  const sporeTint=paint(0xffd34d,{emissive:0xffac37,emissiveIntensity:.63})
  const dust=Array.from({length:37},(_,i)=>{
    const a=.18+1.01*rand(),r=.47+.432*rand()
    const [x,y,z]=surface(a,r,-.252)
    return {o:oval(spores,[0,0,0],.043,sporeTint,8),x,y,z,p:rand(),q:i}
  })
  function update(t=0,id=''){
    show(id,id==='spores'?['gills']:[])
    soil.visible=!id
    for(const {o,x,y,z,p,q} of dust){
      const v=(.244*t+p)%1
      o.position.set(x+.64*v*v+.18*sin(t+q)*v,y-3.27*v,z+.184*v*cos(q+t))
      o.scale.setScalar(.054*sin(PI*v)**.39)
    }
    root.rotation.y=.17*sin(.51*t)
  }
  const frames={cap:[.11,2.18,0,6.96,-.28,.52],gills:[0,1.12,0,6.94,-.10,-.61],
    stem:[-.09,-.38,0,4.63,.28,.144],mycelium:[0,-2.58,.62,6.72,-.063,.17],spores:[.37,.43,.5,6.84,-.14,-.26]}
  function view(id){return camera(frames[id]||[0,-.05,.01,8.08,-.13,.056])}
  update()
  return {root,targets,view,update}
}
