import {T,model,mesh,ink,bead,tau} from '../lib/forms.js'
const {sin,cos,max,min,sqrt,log}=Math
// Merge the stars of each color into one mesh to keep drawing costs low.
function stars(parent,color,n,at){
  const coords=[],idx=[]
  for(let i=0;i<n;i++){
    const [x,y,z,r]=at(i),k=6*i
    coords.push(x+r,y,z,x,y,z+r,x-r,y,z,x,y,z-r,x,y+r,z,x,y-r,z)
    for(let j=0;j<4;j++)idx.push(k+j,k+4,k+(j+1)%4,k+(j+1)%4,k+5,k+j)
  }
  const shape=new T.BufferGeometry()
  shape.setAttribute('position',new T.Float32BufferAttribute(coords,3))
  shape.setIndex(idx)
  shape.computeVertexNormals()
  mesh(parent,ink(color),shape)
}
export function create(){
  const {root,part,targets}=model()
  const bulge=part('bulge'),arms=part('arms',[2.45,0,-.2]),disk=part('disk',[-1.55,0,2.18]),halo=part('halo',[.51,1.37,0])
  let seed=84756
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
  const spread=()=>rand()+rand()+rand()-1.5
  for(const [j,tint] of [0xfff1c9,0xffc481,0xf58257].entries()){
    stars(bulge,tint,435,()=>{
      const r=(.65+.32*j)*Math.pow(rand(),.97),a=rand()*tau
      return [r*cos(a),.32*spread(),r*sin(a),.011+.021*rand()]
    })
  }
  for(const [r,a] of [[.29,1],[.54,.18],[.84,.11]])bead(bulge,ink(0xffe4af,a),r,0,0,0,26).scale.y=.59
  for(const [j,tint] of [0x847cee,0x94bcff,0xadcde1].entries())stars(disk,tint,610,()=>{
    const r=.37+3.51*sqrt(rand()),a=rand()*tau
    return [r*cos(a),spread()*.107,r*sin(a),.007+.011*rand()]
  })
  for(const [j,tint] of [0x5886ff,0x96d8ff,0xd4fbff,0xff83bb].entries()){
    stars(arms,tint,[1250,1000,450,226][j],i=>{
      const r=.64+3.15*rand(),a=2.86*log(r/2.4)+i%2*Math.PI+spread()*(.31-.048*j)
      return [r*cos(a),spread()*.137,r*sin(a),(.011+.02*rand())*(j===3?1.52:1)]
    })
  }
  stars(halo,0xffdda0,129,()=>{
    const q=tau*rand(),u=rand()*2-1,r=1.15+2.46*rand(),d=sqrt(1-u*u)
    return [d*r*cos(q),u*r*.87,d*r*sin(q),.009+.014*rand()]
  })
  for(let j=0;j<13;j++){
    const a=2.4*j,f=1.76+.88*sin(7.5*j)
    const x=f*cos(a),y=(j%2?-1:1)*(1+.77*cos(a)**2),z=f*sin(a)
    if(!j)halo.userData.anchor=[x,y,z]
    stars(halo,0xffefc7,16,()=>[x+spread()*.124,y+spread()*.124,z+spread()*.124,.022])
  }
  function update(t=0,id=''){
    root.rotation.y=.052*t
    halo.visible=!id||id==='halo'
  }
  function view(id,aspect=1){
    return {center:[0,0,0],span:id==='bulge'?3.65:8.9/min(id==='arms'?1:1.23,max(1,aspect)),yaw:.08,pitch:({disk:.092,arms:1.32,halo:.19})[id]||.755}
  }
  update()
  return {root,targets,update,view}
}
