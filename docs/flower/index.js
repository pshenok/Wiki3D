import * as T from '../lib/three.module.min.js'

// A stylized open lily. The six tepals, six stamens and three-lobed stigma
// are arranged around a central pistil. The length scale is illustrative.
const {sin,cos,PI,pow}=Math, tau=PI*2
const v=(...a)=>new T.Vector3(...a)
function radial(angle,r,y,q=0){
  return [r*cos(angle)-q*sin(angle),y,r*sin(angle)+q*cos(angle)]
}
function paint(color,roughness=.53){
  return new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness})
}
function add(group,geometry,material,p=[0,0,0]){
  const o=new T.Mesh(geometry,material)
  o.position.set(...p)
  group.add(o)
  return o
}
function tube(g,points,mat,r,n=24,m=8){
  return add(g,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>v(...p))),n,r,m,false),mat)
}
function bead(g,p,size,mat,n=12){
  const mesh=add(g,new T.SphereGeometry(1,n,Math.ceil(n*.67)),mat,p)
  mesh.scale.set(...size)
  return mesh
}
function cluster(g,mat,points){
  // Combine spots or pollen into a single draw per organ.
  const positions=[],normals=[],indices=[]
  const shape=new T.IcosahedronGeometry(1,0)
  for(const [p,r] of points){
    for(let i=0;i<shape.attributes.position.count;i++){
      const normal=v().fromBufferAttribute(shape.attributes.position,i)
      indices.push(positions.length/3)
      normals.push(...normal.toArray())
      positions.push(...normal.multiplyScalar(r).add(v(...p)).toArray())
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  geo.setIndex(indices)
  add(g,geo,mat)
  shape.dispose()
}

// Keep continuous normals across the distinct bands of pigment.
function blade(g,point,materials,widths){
  const length=42, across=32
  const positions=[],faces=[]
  const groups=materials.map(()=>[])
  for(let i=0;i<=length;i++)for(let j=0;j<=across;j++){
    positions.push(...point(i/length,2*j/across-1))
    if(i<length&&j<across){
      const a=i*(across+1)+j,b=a+across+1
      const tri=[a,b,a+1,b,b+1,a+1]
      const layer=widths.findIndex(w=>Math.abs(j+.5-across/2)<w)
      groups[layer].push(...tri)
      faces.push(...tri)
    }
  }
  const geom=new T.BufferGeometry()
  geom.setIndex(faces)
  geom.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geom.computeVertexNormals()
  groups.forEach((idx,i)=>{
    const stripe=new T.BufferGeometry()
    stripe.setIndex(idx)
    stripe.setAttribute('position',geom.attributes.position)
    stripe.setAttribute('normal',geom.attributes.normal)
    add(g,stripe,materials[i])
  })
}
export function create(){
  const root=new T.Group(),targets={}
  let seed=142
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296
  function part(id,offset){
    const g=targets[id]=new T.Group()
    g.userData={labelOffset:offset}
    g.name=id
    root.add(g)
    return g
  }
  const tepal=part('tepal',[-104,32]),anther=part('anther',[90,-35])
  const filament=part('filament',[-96,-4]),stigma=part('stigma',[-78,-36])
  const style=part('style',[86,10]),ovary=part('ovary',[90,42])
  const axis=new T.Group()
  root.add(axis)
  const green=paint(0x55b840),lime=paint(0x97cb44),deep=paint(0x278558)
  const stalk=paint(0xf8edaa),rust=paint(0xb6481f),orange=paint(0xff8c23),gold=paint(0xffc743)
  const palette=[0xcc175c,0xef2770,0xff4d88,0xff86ac,0xffbfce,0xffedf0].map(c=>new T.Color(c))
  const petalPalette=Array.from({length:16},(_,j)=>{
    const x=j/3,k=Math.min(4,Math.floor(x))
    return paint(new T.Color().lerpColors(palette[k],palette[k+1],x-k))
  })
  const flecks=paint(0x840f42)
  const tepals=[]
  // A curved stem and two lance-shaped leaves.
  const stem=[[.42,-3.51,-.45],[.16,-2.46,-.24],[.01,-1.49,-.08],[0,-.38,0],[0,0,0]]
  tube(axis,stem,green,.113,36,16)
  bead(axis,[.42,-3.51,-.45],[.113,.022,.113],lime)
  for(let i=0;i<2;i++){
    const angle=i?-.25:PI+.22
    const g=new T.Group()
    g.position.set(...stem[i?2:1])
    axis.add(g)
    const point=(u,t)=>{
      const r=(i?2.67:2.35)*u
      const w=.36*pow(Math.max(0,sin(PI*u)),.82)
      const h=.84*sin(PI*u)+(.9-.25*i)*u-.23*t*t*w
      return radial(angle,r,h,w*t)
    }
    blade(g,point,[lime,green,deep],[1,13,16])
  }

  // The curved centerline turns back near the tip. Each edge curls upward.
  const a0=.17
  for(let j=0;j<6;j++){
    const a=a0+j*tau/6,inner=j%2
    const g=new T.Group()
    tepal.add(g);tepals.push(g)
    const point=(u,t)=>{
      const arch=sin(PI*u)
      const base=.105+u*(4.21-.26*inner)-1.53*u**5
      const wave=.055*sin(18*u+2*t+j)+.025*sin(28*u-t+j)
      const width=.07*(1-u)+(.99+.23*inner)*pow(Math.max(0,arch),.77)*(.64+.68*u)
      const h=(.93+.27*inner)*arch+.38*u-.26*u**6+
        width*(.185*t*t+.037*cos(9*t))+.068*sin(1.38*PI*u+j) + wave*t*t
      return radial(a+u*.068*sin(2.15*j),base,h,width*t)
    }
    blade(g,point,petalPalette,petalPalette.map((_,i)=>1+i))
    const spots=[]
    for(let k=0;k<38;k++){
      const u=.21+.46*rand(),t=(rand()-.5)*1.39
      const p=point(u,t)
      p[1]+=.009
      spots.push([p,.011+rand()*.024])
    }
    cluster(g,flecks,spots)
    const ridge=Array.from({length:17},(_,k)=>{
      const p=point(.06+k*.025,0)
      p[1]+=.017
      return p
    })
    tube(g,ridge,stalk,.023,22,6)
    if(j===3)tepal.userData.anchor=point(.62,.14)
  }

  // Six filaments, each carrying a bilobed anther.
  const stamens=[]
  for(let j=0;j<6;j++){
    const a=a0+(j+.5)*tau/6
    const height=2.10+.23*(j%2)+.08*sin(j)
    const r=1.28+.12*sin(j*3.51)
    const path=[radial(a,.23,.16),radial(a,.39,1.04),radial(a,.70,height*.80),radial(a,r,height)]
    const line=tube(filament,path,stalk,.052,24,10)
    const p=path.at(-1),g=new T.Group()
    anther.add(g)
    g.position.set(...p)
    g.rotation.order='YXZ'
    g.rotation.y=-a
    g.rotation.x=.51+.34*cos(3*j)
    g.rotation.z=.16*sin(j)
    stamens.push({line,g})
    for(const q of [-1,1]){
      const x=.075*q
      bead(g,[x,0,0],[.094,.125,.417],rust,14)
      bead(g,[x*1.65,.059,0],[.069,.086,.39],orange,14)
      const pollen=[]
      for(let k=0;k<42;k++){
        const z=(rand()-.5)*.73,b=rand()*PI
        const radius=Math.sqrt(1-(z/.39)**2)
        pollen.push([[x*1.65+.06*cos(b)*radius,.059+.084*sin(b)*radius,z],.013+.019*rand()])
      }
      cluster(g,gold,pollen)
    }
    if(j===0)anther.userData.anchor=p
    if(j===2)filament.userData.anchor=path[2]
  }

  // Central pistil with a ridged ovary and a three-part stigma.
  bead(ovary,[0,.54,0],[.255,.677,.255],green,22)
  const velvet=paint(0x991e47,.43),carmine=paint(0xd34c70,.43)
  for(let j=0;j<3;j++){
    const a=tau*j/3
    bead(ovary,radial(a,.128,.54),[.165,.59,.165],lime,17)
    bead(stigma,radial(a,.122,3.16),[.176,.146,.176],velvet,17)
    bead(stigma,radial(a,.143,3.21),[.153,.107,.153],carmine,15)
  }
  tube(style,[[0,1.04,0],[.01,2.22,0],[0,3.13,0]],lime,.081,20,16)
  ovary.userData.anchor=[0,.66,.265]
  stigma.userData.anchor=[0,3.20,.15]
  style.userData.anchor=[0,1.98,.077]

  const tepalAnchor=v(...tepal.userData.anchor)
  function update(t=0,id=''){
    root.rotation.y=.185*sin(.39*t)
    for(let j=0;j<tepals.length;j++){
      const a=a0+j*tau/6
      const bloom=.10*(1-cos(.75*t))
      tepals[j].rotation.set(-sin(a)*bloom,0,cos(a)*bloom)
    }
    tepalAnchor.clone().applyEuler(tepals[3].rotation).toArray(tepal.userData.anchor)
    const male=id==='filament'||id==='anther'
    const female=id==='ovary'||id==='style'||id==='stigma'
    tepal.visible=!id||id==='tepal'
    axis.visible=!id
    anther.visible=filament.visible=male||!id
    stigma.visible=style.visible=ovary.visible=female||!id
    for(let j=0;j<stamens.length;j++){
      const {line,g}=stamens[j]
      line.visible=g.visible=!male||j===(id==='filament'?2:0)
    }
  }
  function view(id,aspect=1){
    const views={
      tepal:[[0,.62,0],7.6,.20,1.18],
      anther:[[.98,2.04,.83],1.76,.47,.31],
      filament:[[-.72,1.19,.20],3.19,-.47,.19],
      stigma:[[0,3.04,0],1.37,.42,.52],
      style:[[0,1.60,0],3.96,-.6,.18],
      ovary:[[0,.57,0],1.78,.23,.31]
    }
    const [center,span,yaw,pitch]=views[id]||[[0,.04,0],7.86,.24,.43]
    return {center:v(...center).applyEuler(root.rotation).toArray(),span,pitch,yaw}
  }
  update()
  return {root,targets,update,view}
}
