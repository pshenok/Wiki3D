import * as T from '../lib/three.module.min.js'

// An exposed leaf cell. A rounded rectangular wall surrounds a membrane
// and a narrow rim of cytoplasm around the central vacuole.
const {sin,cos,PI}=Math,tau=PI*2
const materials=new Map()
function mesh(g,geo,c,p=[0,0,0]){
  if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.37,side:T.DoubleSide}))
  const obj=new T.Mesh(geo,materials.get(c))
  obj.position.set(...p)
  g.add(obj)
  return obj
}
function oval(g,p,r,c,n=12){
  const m=mesh(g,new T.SphereGeometry(1,n,Math.ceil(n*.65)),c,p)
  if(Array.isArray(r))m.scale.set(...r)
  else m.scale.setScalar(r)
  return m
}
function tube(g,points,r,c,n=40,loop=false){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),loop)
  return mesh(g,new T.TubeGeometry(curve,n,r,7,loop),c)
}
function ring(g,f,r,c,n=48){
  return tube(g,Array.from({length:n},(_,j)=>f(tau*j/n)),r,c,n*2,true)
}
function sheet(g,slices,n,c){
  const coords=[],idx=[]
  slices.forEach((section,j)=>{
    for(let i=0;i<n;i++){
      coords.push(...section(i*tau/n))
      const a=j*n+i,b=j*n+(i+1)%n
      if(j)idx.push(a-n,b-n,a,b-n,b,a)
    }
  })
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  return mesh(g,geo,c)
}
function box(a,w,h,z){
  const f=q=>Math.sign(q)*Math.abs(q)**.42
  return [w*f(cos(a)),h*f(sin(a)),z]
}
export function create(){
  const root=new T.Group(),targets={}
  function part(id,anchor){
    const g=targets[id]=new T.Group()
    g.name=id
    g.userData.anchor=anchor
    root.add(g)
    return g
  }
  const wall=part('wall',[-3.53,.78,-.44])
  const membrane=part('membrane',[2.5,-2.36,.03])
  const chl=part('chloroplast',[2.44,1.63,.22])
  const nucleus=part('nucleus',[-2.35,.27,.54])
  const vacuole=part('vacuole',[.50,.04,.32])
  const mito=part('mitochondrion',[.6,-1.93,.11])
  const cytoplasm=new T.Group()
  root.add(cytoplasm)
  const band=(w,z)=>a=>box(a,w,w-.58,z)
  sheet(wall,[band(.001,-1.8),band(3.31,-1.8),band(3.56,-1.58),band(3.56,0)],100,0x3e8f4a)
  sheet(wall,[band(3.56,0),band(3.48,.08),band(3.28,.08),band(3.22,.02)],100,0x9bd154)
  for(let k=0;k<4;k++)ring(wall,band(3.55,-.24-.39*k),.023,0x95ce51)
  for(const w of [3.47,3.32])ring(wall,band(w,.086),.024,0xe0f789)
  sheet(membrane,[band(3.18,.03),band(3.18,-1.42),band(3.02,-1.57),band(.001,-1.57)],100,0x199466)
  ring(membrane,band(3.16,.035),.085,0x39e9ac)
  ring(membrane,band(3.05,-.04),.033,0xc5ff8e)
  sheet(cytoplasm,[band(3.14,-.08),band(.001,-.13)],100,0x287962)
  for(let k=1;k<88;k++){
    const a=2.4*k,p=box(a,2.98-.34*sin(k)**2,2.39-.36*cos(k)**2,-.036)
    oval(cytoplasm,p,.03+.038*cos(7*a)**2,k%3?0x6ebfa7:0xcbe47a,6)
  }
  // The tonoplast follows an indentation around the nucleus.
  const outline=(a,r,z)=>{
    const [x,y]=box(a,r*1.93,r*1.49,z)
    return [x+.28+.34*r*cos(a+PI)**12*(x<0?1:0),y+.1*r*sin(3*a),z]
  }
  const shell=[0,.44,.8,.94,1,.97,.8,.51,0]
  sheet(vacuole,shell.map((r,i)=>a=>outline(a,r,[-1.32,-1.26,-1.14,-.9,-.08,.15,.27,.32,.36][i])),80,0x32b0d3)
  ring(vacuole,a=>outline(a,.983,.085),.049,0x87fbf0,65)
  const droplets=Array.from({length:22},(_,i)=>oval(vacuole,[0,0,0],.026+.026*sin(i)**2,0x83ebf4,6))
  const copies=[]
  function organ(g,x,y,angle,s,main=false){
    const o=new T.Group()
    g.add(o)
    o.position.set(x,y,.036)
    o.scale.setScalar(s)
    o.rotation.z=angle
    if(!main)copies.push(o)
    return o
  }
  function chloroplast(...args){
    const g=organ(chl,...args)
    oval(g,[0,0,0],[.87,.43,.22],0x197638,20)
    ring(g,a=>[.834*cos(a),.411*sin(a),.073],.050,0xabf441,30)
    tube(g,[[-.65,0,.223],[.65,0,.223]],.028,0x59c43a,2)
    for(let k=-2;k<=2;k++){
      const height=(k%2?4:5)
      for(let j=0;j<height;j++){
        const m=mesh(g,new T.CylinderGeometry(.098,.098,.057,10),j%2?0x78cd27:0xb9f644,
          [k*.258,(j-(height-1)/2)*.081,.229-.018*k*k])
        m.rotation.x=.21
      }
    }
  }
  chloroplast(2.40,1.59,-.88,1,true)
  chloroplast(-2.05,1.87,.34,.91)
  chloroplast(-1.92,-1.79,-.34,1.06)
  chloroplast(.41,2.04,-.07,.96)
  chloroplast(2.63,-.74,1.30,.83)
  function mitochondrion(...args){
    const g=organ(mito,...args)
    oval(g,[0,0,0],[.64,.31,.17],0xdb4f29,20)
    ring(g,a=>[.617*cos(a),.3*sin(a),.04],.044,0xff963b,30)
    const folds=[]
    for(let i=0;i<40;i++){
      const x=i/39-.5
      folds.push([x,.15*sin(26*x),.185-.13*x*x])
    }
    tube(g,folds,.035,0xffcf5b,54)
  }
  mitochondrion(.59,-1.98,.14,1,true)
  mitochondrion(-2.72,-.95,-1.21,.82)
  mitochondrion(1.65,-1.76,.49,.74)
  mitochondrion(-.83,2.05,-.24,.75)

  const nx=-2.18,ny=.22
  oval(nucleus,[nx,ny,.065],[.75,.77,.56],0x7943b9,28)
  ring(nucleus,a=>[nx+.69*cos(a),ny+.712*sin(a),.29],.054,0xd1a0ff)
  oval(nucleus,[nx+.06,ny+.03,.59],[.282,.29,.19],0xf490d7,18)
  for(let j=0;j<14;j++){
    const a=tau*j/14
    mesh(nucleus,new T.TorusGeometry(.044,.014,5,9),0xefe1ff,[nx+.69*cos(a),ny+.712*sin(a),.338])
  }
  const frames={chloroplast:[2.4,1.59,.08,2.36],nucleus:[nx,ny,.12,2.19],mitochondrion:[.59,-1.98,.08,1.86],vacuole:[.41,0,-.34,5.08]}
  function update(t=0,id=''){
    root.rotation.y=.08*sin(.49*t)
    for(const [name,part] of Object.entries(targets))part.visible=!id||name===id
    cytoplasm.visible=!id
    for(const g of copies)g.visible=!id
    droplets.forEach((m,i)=>{
      const a=i*2.4+.06*t,r=.65+.19*sin(5*i+.25*t)
      m.position.set(...outline(a,r,.336-.045*r+.023*cos(i)))
    })
  }
  function view(id,aspect=1){
    const [x,y,z,span]=frames[id]||[0,0,-.58,9.3/Math.min(1.09,Math.max(1,aspect))]
    return {center:new T.Vector3(x,y,z).applyEuler(root.rotation).toArray(),span,pitch:id?.26:.36,yaw:id?-.19:-.36}
  }
  update()
  return {root,targets,update,view}
}
