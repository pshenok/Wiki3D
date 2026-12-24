import * as T from '../lib/three.module.min.js'

const {sin,cos,PI,max,min,exp,sqrt,abs}=Math,tau=2*PI
const clamp=x=>max(0,min(1,x))
const matte=(color,extra)=>new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.91,...extra})
const v=(...p)=>new T.Vector3(...p)
function add(parent,g,m,...p){
  const mesh=new T.Mesh(g,m)
  if(p.length)mesh.position.set(...p)
  parent.add(mesh)
  return mesh
}
function shade(g,fn){
  const p=g.attributes.position,colors=[]
  for(let i=0;i<p.count;i++){
    const a=fn(p.getX(i),p.getY(i),p.getZ(i),p,i)
    colors.push(a,a,a)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  return g
}

// Vary slope and ridge relief with azimuth. The near half is removed at z=0.
const wide=3.54,deep=3.65,base=-2.26
function terrain(x,z){
  const r=Math.hypot(x,z),a=Math.atan2(z,x)
  const f=clamp((3.39-r)/2.94)
  const cone=2.71*f**1.60
  const rim=.081*sin(a*8)+.041*cos(a*4+r*2)
  const ridges=.116*cos(a*17+sin(2*r))+.111*sin(9*a+cos(3*r))+.068*sin(a*48+3*r)
  const bowl=2.11+clamp(r/.465)**2*.62
  const relief=(.054*cos(9*x+14*z)+.036*sin(20*x-15*z))*(.49+f)
  return min(cone,bowl)+rim*f+ridges*sqrt(f*(1-f))*2+relief
}
function stratum(x,z,k){
  const waves=.051*sin(3.3*x+2*z+k)+.04*sin(1.2*x+3*z-k*6.4)
  return k<0 ? base*(-k)+waves*k*(1+k)*1.95 : k*terrain(x,z)+waves*sin(PI*k)*clamp(terrain(x,z)*.6)
}
// Each surface and cross-section share their boundary samples.
function strip(uCount,vCount,sample){
  const pos=[],indices=[],color=[]
  for(let j=0;j<=vCount;j++)for(let i=0;i<=uCount;i++){
    const [x,y,z,shade]=sample(i/uCount,j/vCount)
    pos.push(x,y,z)
    color.push(shade,shade,shade)
    if(i&&j){
      const d=j*(uCount+1)+i,a=d-uCount-2
      indices.push(a,a+1,d,a,d,d-1)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(color,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

function volcano(group,random){
  const soil=[0x486657,0x697657,0x767058,0x625957,0x544b4b,0x514746,0x483e3e]
  const surface=strip(132,63,(u,t)=>{
    const x=(2*u-1)*wide,z=-deep*t,y=terrain(x,z)
    const f=.75+.17*cos(6*x+4*z)+random()*.33
    return [x,y,z,f]
  })
  // Partition the triangles by height so the software path sees the colors too.
  const pools=soil.map(()=>[])
  const idx=surface.index.array,p=surface.attributes.position
  for(let i=0;i<idx.length;i+=3){
    const y=p.getY(idx[i])*.45+p.getY(idx[i+1])*.35+p.getY(idx[i+2])*.2
    const which=min(soil.length-1,max(0,Math.floor((y+.057+.11*random())*4.5)))
    pools[which].push(idx[i],idx[i+1],idx[i+2])
  }
  for(const [k,pool] of pools.entries()){
    const geo=new T.BufferGeometry()
    for(const key of ['position','normal','color'])geo.setAttribute(key,surface.attributes[key])
    geo.setIndex(pool)
    add(group,geo,matte(soil[k],{vertexColors:true,flatShading:true}))
  }
  const rock=[
    [-1,0x38343c],[-.83,0x544446],[-.74,0x74554b],[-.71,0x584347],[-.61,0x92674e],
    [-.53,0x5e4b49],[-.425,0x634c4b],[-.39,0xa27d59],[-.365,0x725348],
    [-.24,0x503f42],[-.19,0x925c48],[-.095,0x473a40],[-.073,0x9b6d4b],
    [0,0x524448],[.046,0xbb7455],[.089,0x6a5352],[.145,0x584347],[.196,0xb16f51],
    [.235,0x604847],[.303,0x8c584b],[.346,0x534951],[.417,0xbd7151],[.452,0x70534d],
    [.489,0x544747],[.59,0x976455],[.649,0x534347],[.692,0xb06f4b],[.741,0x544047],
    [.81,0x664d4a],[.88,0x90564a],[1,0]
  ]
  for(let i=1;i<rock.length;++i){
    const [k,color]=rock[i-1]
    const geo=strip(396,1,(u,t)=>{
      const q=Math.round(396*u)
      let x,z
      if(q<=132){x=wide*(2*q/132-1);z=0}
      else if(q<=198){x=wide;z=-deep*(q-132)/66}
      else if(q<=330){x=wide*(1-2*(q-198)/132);z=-deep}
      else{x=-wide;z=-deep*(396-q)/66}
      const y=stratum(x,z,k+(rock[i][0]-k)*t)
      return [x,y,z,.72+.17*t+random()*.21]
    })
    add(group,geo,matte(color,{vertexColors:true}))
  }
  add(group,new T.BoxGeometry(2*wide,.02,deep),matte(0x3d353b),0,base,-deep/2)
}
function tube(parent,points,width,material){
  const count=max(12,points.length-1)
  const g=new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>v(...p))),count,width,8,false)
  return add(parent,g,material)
}
const throat=u=>.12*sin(u*5)*sin(PI*u)-.043*sin(u*15)
function reservoir(group,hot,ember,fire){
  // A schematic pocket within the crust exposed by the section.
  const c=[.05,-1.33,.03]
  const geo=shade(new T.SphereGeometry(1,54,27),(x,y,z,p,i)=>{
    const f=1+.132*sin(7*x)+.046*cos(9*y+13*x)+.08*cos(7*y+4*x)
    p.setXYZ(i,x*1.34,y*f*.54,z*.12*f)
    return .75+.25*sin(24*x+9*y)
  })
  geo.computeVertexNormals()
  add(group,geo,matte(0xaf210e,{vertexColors:true,emissive:0xdf2808,emissiveIntensity:.32}),...c)
  for(const [size,m,z] of [[.86,fire,.048],[.64,hot,.087],[.46,ember,.11]]){
    const obj=add(group,geo,m,c[0]+.083*(1-size),c[1],z)
    obj.scale.set(size,size,.94)
  }
}
function pipework(group,hot,ember,fire){
  const points=Array.from({length:33},(_,i)=>[throat(i/32),-1.15+3.42*i/32,.026])
  tube(group,points,.145,fire)
  tube(group,points.map(([x,y])=>[x+.02,y,.119]),.082,hot)
  tube(group,points.map(([x,y])=>[x+.042,y,.177]),.034,ember)
  for(const p of [
    [[.69,-1.25],[1.27,-.93],[1.39,-.63],[1.87,-.36],[1.99,-.04]],
    [[-.61,-1.21],[-1.33,-.93],[-1.46,-.55],[-1.95,-.29],[-2.29,-.24],[-2.65,-.09]],
    [[.04,.78],[.44,.84],[.69,1.17],[1.03,1.30],[1.26,1.61]],
    [[-.08,.19],[-.44,.47],[-.78,.59],[-1.09,.98]],
  ]){
    const curve=p.map(([x,y])=>[x,y,.019])
    tube(group,curve,.046,fire)
    tube(group,curve.map(([x,y])=>[x,y,.053]),.018,hot)
  }
}

function streams(parent,hot,ember,fire){
  const basin=add(parent,new T.SphereGeometry(1,32,12),hot,0,2.24,-.05)
  basin.scale.set(.32,.106,.31)
  const flow=(side,angle,end,start=0)=>{
    const track=[]
    for(let i=0;i<=70;i++){
      const r=.25+start+(end-start-.25)*i/70
      const a=angle+.044*sin(r*9)+.036*sin(r*5)
      const x=side*r*cos(a),z=-r*sin(a)
      track.push([x,terrain(x,z)+.034,z])
    }
    tube(parent,track,.073,fire)
    tube(parent,track.map(([x,y,z])=>[x,y+.035,z+.029]),.044,hot)
    tube(parent,track.map(([x,y,z])=>[x,y+.058,z+.035]),.023,ember)
  }
  flow(-1,.19,2.91)
  flow(1,.56,2.56)
  flow(1,1.27,2.22)
}
export function create(){
  const root=new T.Group(),targets={}
  let seed=741
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
  function part(id,anchor){
    const obj=new T.Group()
    obj.userData.anchor=anchor
    obj.name=id
    targets[id]=obj
    root.add(obj)
    return obj
  }
  const mountain=part('crater',[.46,2.67,0])
  const channel=part('conduit',[.04,.57,.19])
  const store=part('reservoir',[.28,-1.33,.19])
  const lava=part('lava',[-1.44,1.54,-.25])
  const ash=part('ash',[.08,4.09,-.2])
  const fire=matte(0xa51b0a,{emissive:0xd52002,emissiveIntensity:.38})
  const hot=matte(0xff6c05,{emissive:0xff3801,emissiveIntensity:.74})
  const ember=matte(0xffcb53,{emissive:0xffa601,emissiveIntensity:.85})
  volcano(mountain,random)
  pipework(channel,hot,ember,fire)
  reservoir(store,hot,ember,fire)
  streams(lava,hot,ember,fire)
  const puffs=[],sparks=[],rising=[]
  const puff=shade(new T.IcosahedronGeometry(1,1),(x,y,z,p,i)=>{
    const f=1+.136*cos(6*x+3*y)*sin(8*z+y)
    p.setXYZ(i,x*f,y*f,z*f)
    return .8+.2*sin(y*8+z)
  })
  const speck=new T.IcosahedronGeometry(1,0)
  const smoke=[0x6d5954,0x85766f,0x726868,0x998c87].map(color=>matte(color))
  for(let i=0;i<44;i++)puffs.push({obj:add(ash,puff,smoke[i%4]),a:tau*random(),r:random()*.74+.22,u:random()})
  for(let i=0;i<57;i++)sparks.push({obj:add(lava,speck,i%2?ember:hot),a:tau*random(),r:random()*.79+.41,u:random()})
  for(let i=0;i<18;i++)rising.push(add(channel,speck,i%4?ember:hot))
  function update(t=0,id=''){
    for(const {obj,a,r,u} of puffs){
      const f=(u+t*.127)%1
      const w=.127+f*f*1.25
      obj.position.set(w*cos(a)*r+.61*f*f,2.59+2.53*f,-.14+w*sin(a)*r)
      const radius=(.214+.38*f)*(.55+r*.63)*min(1,14*f,8*(1-f))
      obj.scale.set(radius*1.22,radius,radius)
      obj.rotation.y=a+t*.26
      obj.visible=id!=='crater'
    }
    for(const {obj,a,r,u} of sparks){
      const f=(u+t*.58)%1
      obj.position.set((f+.18)*cos(a)*r,2.52+f*(1-f)*r*4.7,-.08+(f+.18)*sin(a)*r)
      obj.scale.setScalar(.009+.024*(1-f))
    }
    rising.forEach((obj,i)=>{
      const u=(i/18+t*.233)%1
      obj.position.set(throat(u)+.059*cos(i*2),-1.15+3.42*u,.205)
      obj.scale.set(.02,.049,.017)
    })
    hot.emissiveIntensity=.75+.09*sin(t*3.71)
  }
  const shots={
    crater:[[0,2.4,-.22],3.5,.45,.65],
    conduit:[[0,.66,0],4.88,-.24,.10],
    reservoir:[[0,-1.18,0],4.1,.19,.09],
    lava:[[-1.52,1.18,-.57],4.14,-1.09,.45],
    ash:[[.18,3.83,-.12],4.36,.19,.14]
  }
  function view(id){
    const [center,span,yaw,pitch]=shots[id]||[[0,1.22,-.73],9.57,.29,.27]
    return {center,span,yaw,pitch}
  }
  update()
  return {root,targets,update,view}
}
