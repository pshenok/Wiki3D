import * as T from '../lib/three.module.min.js'

// A solar meridian in polar coordinates. The inner boundaries are
// about one quarter and seven tenths of the photospheric radius.
const {sin,cos,PI,min,max}=Math
const tau=2*PI,gap=1.88
const V=(a,b,r)=>new T.Vector3(r*sin(a)*cos(b),r*sin(b),r*cos(a)*cos(b))
const flat=(color,opacity=1)=>new T.MeshBasicMaterial({color,side:T.DoubleSide,opacity,transparent:opacity<1,depthWrite:opacity===1})
const hot=(color,light,amount)=>new T.MeshStandardMaterial({
  color,emissive:light,emissiveIntensity:amount,side:T.DoubleSide,vertexColors:true,roughness:.92
})
function add(g,geo,m,p){
  const o=new T.Mesh(geo,m)
  if(p)o.position.copy(p)
  g.add(o)
  return o
}
function granules(geo,k=1){
  const p=geo.attributes.position,c=[]
  for(let i=0;i<p.count;i++){
    const x=p.getX(i)*k,y=p.getY(i)*k,z=p.getZ(i)*k
    const knot=sin(5*y+sin(8*x+cos(13*z)))+cos(4*x+sin(6*z)+cos(3*y))
    const hot=sin(23*x+cos(27*y)+sin(29*z))+sin(38*y+cos(16*x)+sin(24*z))
    const v=max(.025,.61+.13*knot+.215*hot+.1*sin(52*z+cos(36*y)))
    c.push(v,v,v)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
  return geo
}
function face(g,lon,a,b,m){
  const surface=add(g,new T.RingGeometry(a,b,82,2,-PI/2,PI),m)
  surface.rotation.y=lon-PI/2
}
function skin(g,r,m,n=68){
  add(g,granules(new T.SphereGeometry(r,n,Math.floor(.7*n),gap+PI/2,tau-gap)),m)
}
function filament(g,points,r,m,steps=18){
  const curve=new T.CatmullRomCurve3(points)
  add(g,new T.TubeGeometry(curve,steps,r,5,false),m)
  return curve
}
function interior(radiation,convection,lights,random){
  skin(radiation,2.1,hot(0xffcf48,0xff6100,.66))
  skin(convection,2.965,hot(0xe87932,0xdb3700,.64))
  for(const lon of [0,gap]){
    const offset=lon?.008:-.008
    // Radial bands show the gentle decrease in temperature. They are
    // color stops, not physical subdivisions of the Sun.
    const palette=[0xffec86,0xffdb61,0xffce42,0xffb828,0xffab1a,0xfa9211,0xf78312,0xffa72a]
    for(let j=0;j<8;j++)face(radiation,lon,.74+j*.17,.74+(j+1)*.17,flat(palette[j]))
    for(const [r,s,c] of [[2.10,2.16,0xffd66a],[2.16,2.90,0xbe391b],[2.90,2.965,0xff7b15]])face(convection,lon,r,s,flat(c))
    for(let j=0;j<18;j++){
      const b=-PI/2+PI*(j+.5)/18,line=[]
      for(let k=0;k<=20;k++)line.push(V(lon-offset,b+.061*sin(k*tau/20),2.54+.327*cos(k*tau/20)))
      const m=flat(j%2?0xffb33d:0xff8223)
      const path=filament(convection,line,.033,m,24)
      const dot=add(convection,new T.IcosahedronGeometry(.047,1),flat(0xffef92))
      lights.push({path,dot,speed:j%2?.26:-.26,start:random()})
    }
    for(let j=0;j<14;j++){
      const b=-PI/2+PI*(j+.5)/14
      const path=new T.CatmullRomCurve3(Array.from({length:24},(_,k)=>V(lon-offset*2,b+.11*(random()-.5),.8+1.28*(k+.8*random())/24)))
      const dot=add(radiation,new T.IcosahedronGeometry(.028,1),flat(0xfff9c4))
      lights.push({path,dot,speed:.13,start:random()})
    }
  }
}
function atmosphere(g,lights){
  for(let i=0;i<5;i++){
    add(g,new T.SphereGeometry(3.06+i*.127,51,29,gap+PI/2,tau-gap),flat(0xff8723,.083-i*.015)).raycast=()=>{}
  }
  const groups=[[-.91,.57,.66],[-1.47,-.88,.41],[-1.23,.03,.25],[2.52,-.11,.46],[3.16,.69,.34],[3.8,-1.19,.28],[2.39,1.09,.37]]
  for(const [a,b,h] of groups){
    for(let k=0;k<7;k++){
      const points=[]
      for(let j=0;j<=14;j++){
        const t=j/14
        points.push(V(a+.27*(t-.5)+.032*k,b+.088*(k-3)*(t-.5)+.18*(2*t-1),2.925+h*(.67+.081*k)*sin(t*PI)))
      }
      const curve=filament(g,points,.009+k*.001,flat(k%2?0xffce54:0xff8726,.85))
      if(k===3||k===6){
        const dot=add(g,new T.IcosahedronGeometry(.036,1),flat(0xfffbc3))
        lights.push({path:curve,dot,speed:.23,start:k*.24})
      }
    }
  }
}
export function create(){
  const root=new T.Group(),targets={},lights=[]
  let seed=6445
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
  function part(id,p){
    const g=targets[id]=new T.Group()
    g.userData.anchor=p.toArray()
    root.add(g)
    return g
  }
  const core=part('core',V(.61,0,.74))
  const radiation=part('radiation',V(gap,.56,1.42))
  const convection=part('convection',V(gap,-.74,2.57))
  const photo=part('photosphere',V(-.43,-.34,3))
  const corona=part('corona',V(-.81,.57,3.52))
  const heart=add(core,granules(new T.SphereGeometry(.75,58,35),2),hot(0xfff4af,0xffe587,1.61))
  interior(radiation,convection,lights,random)
  const surface=hot(0xff9b1d,0xff4500,1.03)
  skin(photo,3,surface,150)
  const missing=add(photo,granules(new T.SphereGeometry(3,63,105,PI/2,gap)),surface)
  missing.raycast=()=>{}
  for(const lon of [0,gap])face(photo,lon,2.965,3,flat(0xffdb79))
  atmosphere(corona,lights)
  const ids=Object.keys(targets)
  function update(t=0,id=''){
    const last=id?ids.indexOf(id):4
    ids.forEach((key,i)=>{targets[key].visible=i<=last})
    missing.visible=id==='photosphere'||id==='corona'
    root.rotation.y=.065*sin(t*.31)
    heart.rotation.y=t*.16
    for(const {dot,path,start,speed} of lights)path.getPoint((1+(start+speed*t)%1)%1,dot.position)
  }
  function view(id){
    const span={core:2.18,radiation:5.54,convection:7.3,photosphere:7.48,corona:8.73}
    return {center:[0,0,0],span:span[id]||8.38,yaw:id==='photosphere'?-.51:id==='corona'?.32:.52,pitch:.18}
  }
  update()
  return {root,targets,update,view}
}
