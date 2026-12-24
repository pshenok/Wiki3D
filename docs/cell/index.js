import * as T from '../lib/three.module.min.js'

// An idealized cut through an animal cell. The cut face is near z = 0.
// Organelles are deliberately enlarged. Colors distinguish structures.
const {cos,sin,PI}=Math,tau=PI*2
const v=(...args)=>new T.Vector3(...args)
const mat=new Map()
function add(parent,geo,hex,point=[0,0,0]){
  if(!mat.has(hex))mat.set(hex,new T.MeshStandardMaterial({color:hex,roughness:.33,metalness:.08,side:T.DoubleSide}))
  const item=new T.Mesh(geo,mat.get(hex))
  item.position.set(...point)
  parent.add(item)
  return item
}
function ball(parent,point,r,c,n=10){
  const mesh=add(parent,new T.SphereGeometry(1,n,Math.ceil(.65*n)),c,point)
  if(Array.isArray(r))mesh.scale.set(...r)
  else mesh.scale.setScalar(r)
  return mesh
}
function pipe(parent,points,r,c,n=40,w=7,loop=false){
  const curve=new T.CatmullRomCurve3(points.map(p=>v(...p)),loop)
  return add(parent,new T.TubeGeometry(curve,n,r,w,loop),c)
}
function grid(parent,nu,nv,vertex,color){
  const coords=[],idx=[]
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){
    coords.push(...vertex(i/nu,j/nv))
    const a=i*(nv+1)+j,b=a+nv+1
    if(i<nu&&j<nv)idx.push(a,b,a+1,b,b+1,a+1)
  }
  const g=new T.BufferGeometry()
  g.setIndex(idx)
  g.setAttribute('position',new T.Float32BufferAttribute(coords,3))
  g.computeVertexNormals()
  add(parent,g,color)
}
function circle(f,n=44){return Array.from({length:n},(_,j)=>f(tau*j/n))}

// Batch repeated, stationary details by material. Keep each clickable object
// in its own coordinate system for the article viewer.
function combine(parent){
  const byMaterial=new Map()
  parent.updateMatrixWorld(true)
  for(const m of parent.children.slice()){
    if(!m.isMesh)continue
    const key=m.material
    if(!byMaterial.has(key))byMaterial.set(key,{p:[],n:[],i:[]})
    const {p,n,i}=byMaterial.get(key),geo=m.geometry.clone().applyMatrix4(m.matrix)
    const off=p.length/3
    p.push(...geo.attributes.position.array)
    n.push(...geo.attributes.normal.array)
    for(const j of geo.index.array)i.push(j+off)
    parent.remove(m)
    geo.dispose()
  }
  for(const [paint,{p,n,i}] of byMaterial){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
    g.setIndex(i)
    parent.add(new T.Mesh(g,paint))
  }
}

export function create(){
  let seed=997
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296
  const root=new T.Group(), targets={}
  function part(id,anchor,labelOffset){
    const g=targets[id]=new T.Group()
    g.userData={anchor,labelOffset}
    g.name=id
    root.add(g)
    return g
  }
  const membrane=part('membrane',[2.94,-1.33,-.03],[86,26])
  const nucleus=part('nucleus',[-.54,.52,.79],[-95,-18])
  const er=part('reticulum',[-1.86,1.49,.34],[-85,-34])
  const golgi=part('golgi',[1.59,-.53,.39],[95,8])
  const mito=part('mitochondrion',[1.55,1.55,.18],[82,-28])
  const interior=new T.Group()
  root.add(interior)
  const edge=(a,f,z)=>{
    const r=3.26+.073*sin(3*a+.1)+.044*sin(6*a+1.04)+.025*cos(11*a)
    return [1.046*f*r*cos(a),.972*f*r*sin(a),z]
  }
  grid(membrane,106,21,(u,t)=>edge(tau*u,cos(t*PI/2),-2.8*sin(t*PI/2)),0x1798ad)
  grid(interior,106,4,(u,t)=>edge(tau*u,1-t,-.10-.052*t),0x155977)
  for(const [f,z,w,c] of [[1,0,.073,0x61f5f0],[.96,-.055,.054,0x34a9ce],[1,-.145,.038,0x266391]]){
    pipe(membrane,circle(a=>edge(a,f,z)),w,c,120,8,true)
  }
  for(let i=0;i<114;i++)ball(membrane,edge(tau*i/114,.984,-.013),.056,0x8fe8ec,6)
  for(let i=0;i<157;i++){
    const a=i*2.39996,r=.926*Math.sqrt((i+.5)/157)
    const [x,y]=edge(a,r,0)
    const size=rand()**4*.092+.026
    ball(interior,[x,y,-.08+rand()*.085],size,[0x247da6,0x49bfd2,0x2e749b][i%3],6)
  }
  // The cut nucleus includes an envelope, pores, chromatin and nucleolus.
  const cx=-.48,cy=.39
  ball(nucleus,[cx,cy,.02],[1.20,1.145,.55],0x7241b7,28)
  pipe(nucleus,circle(a=>[cx+1.116*cos(a),cy+1.058*sin(a),.27]),.082,0xc391ff,72,9,true)
  for(let i=0;i<17;i++){
    const a=i*tau/17
    const p=[cx+1.116*cos(a),cy+1.058*sin(a),.334]
    add(nucleus,new T.TorusGeometry(.053,.017,5,9),0xe7c7ff,p)
    ball(nucleus,p,[.043,.043,.01],0x523278,6)
  }
  for(let i=0;i<3;i++){
    const path=Array.from({length:44},(_,j)=>{
      const q=(i+j/43)*tau/3
      const a=q+.14*sin(12*q+.77*cos(6*q))+.04*sin(21*q)
      const r=.72+.149*cos(12*q+.76*cos(5*q))+.082*sin(9*q)
      return [cx+r*cos(a),cy+.96*r*sin(a),.085+.032*sin(7*q)+.54*Math.sqrt(1-(r/1.18)**2)]
    })
    pipe(nucleus,path,.027,0xaf73e5,70,6)
  }
  ball(nucleus,[cx-.092,cy+.05,.55],[.431,.42,.285],0xf4a5df,22)
  // Rough ER wraps partway around the nucleus. The dots indicate attached ribosomes.
  for(let j=0;j<4;j++){
    const layer=(t,dr=0,z=0)=>{
      const a=1.10+j*.095+t*(3.03-j*.082)
      const r=1.34+.254*j+.06*sin(9*a+j*.47)+.045*sin(16*a+j*.31)+dr
      return [cx+r*cos(a),cy+r*.936*sin(a),.14+.064*sin(7*a)+z]
    }
    grid(er,60,6,(u,t)=>layer(u,.098*(t*2-1),.168*sin(PI*t)),j%2===0?0x4380da:0x458ae0)
    pipe(er,Array.from({length:60},(_,i)=>layer(i/59,0,.157)),.046,0x79baff,65,5)
    for(let k=0;k<18;k++){
      const t=(k+rand()*.5)/18
      ball(er,layer(t,0,.214),.049,0xf2d5ff,6)
    }
  }
  // Flattened, bowed cisternae of the Golgi apparatus.
  for(let j=0;j<5;j++){
    const curve=(u,a)=>{
      const q=2*u-1
      const width=.62+.068*j
      const height=.66-.17*j-.30*q*q-.095*sin(3*q)+.025*cos(8*q)
      const r=Math.sqrt(Math.max(0,1-q*q))
      return [1.67+width*q+.12*height,-.51+height+.085*r*cos(a),.161+.31*r*sin(a)]
    }
    grid(golgi,23,11,(u,t)=>curve(u,t*tau),[0xaee55c,0x8cd55e,0x74c860,0x50bf7e,0x28a884][j])
    for(const q of [0,1])ball(golgi,curve(q,0),.10,0xa9e679,9)
  }
  for(const [x,y,r] of [[2.35,.48,.18],[1.27,-1.29,.147],[2.53,-1.27,.126],[1.75,-1.09,.104],[2.83,-.74,.096]]){
    ball(golgi,[x,y,.24],r,0xa7db6b,14)
  }
  // Multiple mitochondria share the same article and cristae geometry.
  const copies=[]
  function mitochondrion(x,y,angle,size){
    const g=new T.Group()
    g.position.set(x,y,.108)
    g.rotation.z=angle
    g.scale.setScalar(size)
    mito.add(g); copies.push(g)
    const outline=(a,f=1,z=.03)=>[.964*f*cos(a),.421*f*sin(a)+.15*cos(2*a),z]
    grid(g,55,8,(u,t)=>outline(u*tau,cos(t*PI/2),.03-.38*sin(t*PI/2)),0xff7430)
    grid(g,55,2,(u,t)=>outline(u*tau,1-t,.032),0xc84226)
    pipe(g,circle(a=>outline(a)),.067,0xff9736,65,7,true)
    const folds=[]
    for(let j=0;j<=110;j++){
      const q=(j/110-.5)*1.47
      const a=Math.acos(q/.964)
      folds.push([q,.15*cos(2*a)+.275*sin(a)*Math.sin(22*q),.10])
    }
    pipe(g,folds,.051,0xffd05a,100,6)
    combine(g)
  }
  mitochondrion(1.58,1.58,-.68,1.02)
  mitochondrion(-1.10,-2.13,-.36,.857)
  mitochondrion(.95,-2.2,.34,.705)
  for(const g of [membrane,nucleus,er,golgi,interior])combine(g)
  const vesicles=[0,1,2].map(()=>ball(golgi,[0,0,0],.094,0xd6f7ae,10))
  const transit=new T.CatmullRomCurve3([v(.4,1.91,.32),v(.80,1.44,.48),v(.96,.67,.51),v(1.38,.117,.35)])
  const onward=new T.CatmullRomCurve3([v(1.84,-.95,.3),v(2.24,-1.39,.27),v(2.69,-1.7,.03)])
  function update(t=0,id=''){
    root.rotation.y=.094*sin(.24*t)
    for(let j=0;j<vesicles.length;j++){
      const path=j===2?onward:transit
      const progress=(t*.153+j*.46)%1
      const phase=(id==='golgi'&&j!==2)?.41+.59*progress:progress
      vesicles[j].position.copy(path.getPoint(phase))
      vesicles[j].scale.setScalar(.083+.016*sin(j+.92*t))
    }
    for(const [key,group] of Object.entries(targets))group.visible=!id||id===key
    interior.visible=!id
    for(let j=0;j<copies.length;j++)copies[j].visible=!id||j===0
  }
  const framing={
    nucleus:[cx,cy,.21,3.24],mitochondrion:[1.58,1.58,.1,2.87],
    reticulum:[-1.16,.49,.1,5.34],golgi:[1.72,-.46,.14,3.19]
  }
  function view(id){
    const [x,y,z,span]=framing[id]||[0,0,-.39,8.48]
    return {center:v(x,y,z).applyEuler(root.rotation).toArray(),span,pitch:id?.29:.36,yaw:id?-.15:.19}
  }
  update()
  return {root,targets,view,update}
}
