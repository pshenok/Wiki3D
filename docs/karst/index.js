import {scene,curve,points,TAU,V} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,paint,add,oval,tube,rim,sheet,batch,show,camera}=scene()
  const sink=part('sinkhole',[.457,.686,-.525]),vanish=part('stream',[-1.426,.717,.684])
  const karst=part('conduit',[.474,-.829,1.589]),spring=part('spring',[2.338,-.429,.922])
  const dip=(x,z,a,b,r)=>Math.exp(-((x-a)**2+(z-b)**2)/r)
  const bed=x=>.996-1.531/(1+Math.exp(-5.377*(x-1.992)))
  const terrain=(x,z)=>bed(x)+.092*cos(3*z+2*x)+.059*sin(5*x-z)
    -.812*dip(x,z,.42,-.456,.30)-.637*dip(x,z,-1.366,.966,.139)
  const edge=x=>x*6.329-3.1645
  const front=1.583
  // Drainage swales in grass over a cut block of soluble limestone.
  for(let j=0;j<6;j++){
    const h=(x,z,i)=>i===6?terrain(x,z):i===5?terrain(x,z)-.131:-1.676+(terrain(x,z)-.314+1.676)*i/4
    const g=j>3?sink:karst
    const colors=[0x8a8478,0xb7ae9a,0xe1ce99,0xb9ad88,0x8e6446,0x83ae4c]
    for(const s of [-1,1]){
      const y=(x,z,t)=>h(x,z,j)*(1-t)+h(x,z,j+1)*t
      sheet(g,89,1,(u,v)=>[edge(u),y(edge(u),s*front,v),s*front],colors[j])
      sheet(g,42,1,(u,v)=>[s*3.1645,y(s*3.1645,front*(2*u-1),v),front*(2*u-1)],colors[j])
    }
  }
  sheet(sink,105,66,(u,v)=>{
    const x=edge(u),z=front*(2*v-1)
    return [x,terrain(x,z),z]
  },0x89bf4a)
  sheet(karst,2,2,(u,v)=>[edge(u),-1.676,front*(2*v-1)],0x8a8478)
  const river=t=>[-3.159+1.788*t,1.05-.395*sin(t*5.932)-.219*t]
  sheet(vanish,58,8,(u,v)=>{
    const [x,b]=river(u),z=b+(v-.5)*.297
    return [x,terrain(x,z)+.033,z]
  },0x27c9ed)
  for(const [g,x,z,r] of [[vanish,-1.363,.976,.196],[sink,.42,-.456,.173]]){
    oval(g,[x,terrain(x,z)+.05,z],[r,.014,r],0x323e3e,17)
  }
  const path=curve([[-1.355,.487,.972],[-1.263,.112,1.499],[-1.113,-.307,1.587],[-.519,-.654,1.593],
    [.073,-.584,1.596],[.483,-.812,1.591],[1.052,-.769,1.59],[1.692,-.87,1.587],[2.181,-.701,1.501],[2.593,-.491,1.068]])
  const water=0x21c0eb
  tube(karst,path,.182,0x4d493f,71,12).position.z=-.115
  tube(karst,path,.116,water,73,12)
  tube(karst,[[.42,.232,-.456],[.368,-.203,.697],[.508,-.764,1.478]],.087,0x22abc9,27)
  oval(spring,[2.646,-.447,1.06],[.463,.066,.428],water,21)
  oval(spring,[2.554,-.398,1.063],[.152,.031,.152],0x72e8ff,13)
  for(let i=0;i<28;i++){
    const x=-2.964+4.505*((i*.5571)%1),z=-1.41+1.893*((i*.30297)%1)
    if(dip(x,z,.42,-.456,.693)>.373)continue
    const y=terrain(x,z)
    tube(sink,[[x,y-.016,z],[x,y+.361,z]],.039,0x845332,5)
    oval(sink,[x,y+.368,z],[.18,.283,.18],i%2?0x307755:0x47984a,9)
  }
  for(const g of [sink,karst,vanish,spring])batch(g)
  const flow=points(16,()=>oval(karst,[0,0,0],.052,0xdaffff,8))
  const current=points(8,()=>oval(vanish,[0,0,0],.031,0xdaffff,8))
  function update(t=0,id=''){
    flow.forEach((f,i)=>{f.position.copy(path.getPointAt((t*.128+i/17)%1));f.position.z+=.119})
    current.forEach((f,i)=>{
      const [x,z]=river((t*.228+i/9)%1)
      f.position.set(x,terrain(x,z)+.074,z)
    })
  }
  const frames={sinkhole:[.431,.557,-.399,3.347,.179,1.144],stream:[-1.923,.616,.726,3.077,.148,.802],
    conduit:[.338,-.453,1.476,4.82,.059,.059],spring:[2.265,-.39,1.108,2.785,.808,.529]}
  const view=(id,aspect=1)=>camera(frames[id]||[.042,.012,.124,8.037/Math.max(1,Math.min(1.235,aspect)),.328,.558])
  update()
  return {root,targets,update,view}
}
