// Parametric surfaces and tapered tubes used in the cutaway models.
// All shapes consist of indexed triangles for the shared CPU renderer.
import * as T from './three.module.min.js'
export const TAU=2*Math.PI
export const points=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))
export const V=p=>new T.Vector3(...p)
export const curve=(path,loop=false)=>new T.CatmullRomCurve3(path.map(V),loop)
export function scene(){
  const root=new T.Group(),targets={},palette=new Map()
  function group(parent=root,position=[0,0,0]){
    const node=new T.Group()
    node.position.set(...position)
    parent.add(node)
    return node
  }
  function part(id,anchor){
    const node=targets[id]=group()
    node.userData.anchor=anchor
    node.name=id
    return node
  }
  function paint(color,options={}){
    return new T.MeshStandardMaterial({color,roughness:.39,side:T.DoubleSide,...options})
  }
  function add(parent,geometry,c,p=[0,0,0]){
    if(!c.isMaterial&&!palette.has(c))palette.set(c,paint(c))
    const m=new T.Mesh(geometry,c.isMaterial?c:palette.get(c))
    m.position.set(...p)
    parent.add(m)
    return m
  }
  function oval(g,p,r,c,n=14){
    const m=add(g,new T.SphereGeometry(1,n,Math.ceil(.68*n)),c,p)
    if(Array.isArray(r))m.scale.set(...r)
    else m.scale.setScalar(r)
    return m
  }
  function tube(g,path,r,c,n=26,sides=8,loop=false){
    const spline=Array.isArray(path)?curve(path,loop):path
    const taper=typeof r==='function'
    const geo=new T.TubeGeometry(spline,n,taper?1:r,sides,loop)
    if(taper){
      const {position,normal}=geo.attributes
      for(let i=0;i<position.count;i++){
        const t=Math.floor(i/(sides+1))/n,q=r(t)-1
        position.setXYZ(i,position.getX(i)+q*normal.getX(i),position.getY(i)+q*normal.getY(i),position.getZ(i)+q*normal.getZ(i))
      }
    }
    return add(g,geo,c)
  }
  function rim(g,f,r,c,n=66,sides=7){
    return tube(g,points(n,t=>f(t*TAU)).slice(0,-1),r,c,n,sides,true)
  }
  function sheet(g,n,m,at,c,loop=false){
    const pos=[],index=[]
    for(let i=0;i<(loop?n:n+1);i++)for(let j=0;j<=m;j++){
      pos.push(...at(i/n,j/m))
      const a=i*(m+1)+j,b=(loop?(i+1)%n:i+1)*(m+1)+j
      if(i<n&&j<m)index.push(a,b,a+1,b,b+1,a+1)
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    geo.setIndex(index)
    geo.computeVertexNormals()
    return add(g,geo,c)
  }
  // Batch static siblings of one material without merging article targets.
  function batch(g){
    const parts=new Map()
    for(const m of g.children.slice()){
      if(!m.isMesh||m.material.transparent)continue
      const geo=m.geometry
      m.updateMatrix()
      geo.applyMatrix4(m.matrix)
      if(!parts.has(m.material))parts.set(m.material,{p:[],n:[],i:[]})
      const {p,n,i}=parts.get(m.material),offset=p.length/3
      for(const q of geo.attributes.position.array)p.push(q)
      for(const q of geo.attributes.normal.array)n.push(q)
      for(const q of geo.index.array)i.push(q+offset)
      g.remove(m)
      geo.dispose()
    }
    for(const [c,{p,n,i}] of parts){
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
      geo.setAttribute('normal',new T.Float32BufferAttribute(n,3))
      geo.setIndex(i)
      add(g,geo,c)
    }
  }
  function show(id,context=[]){
    for(const [k,g] of Object.entries(targets))g.visible=!id||k===id||context.includes(k)
  }
  function camera([x,y,z,span,yaw=0,pitch=.08]){
    return {center:V([x,y,z]).applyEuler(root.rotation).toArray(),span,yaw,pitch}
  }
  return {root,targets,part,group,paint,add,oval,tube,rim,sheet,batch,show,camera}
}
