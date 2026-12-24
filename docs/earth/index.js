import * as T from '../lib/three.module.min.js'
import land from '../solar/land.js'

// A longitudinal wedge is removed. The crust is enlarged to keep it legible.
const {PI, sin, cos, max, min, abs} = Math
const tau=2*PI, wedge=1.66, radius=3
const material=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.78,side:T.DoubleSide,...extra})
const xyz=(a,b,r)=>[r*sin(a)*sin(b),r*cos(b),r*cos(a)*sin(b)]
function mesh(group,g,m){
  const obj=new T.Mesh(g,m)
  group.add(obj)
  return obj
}

// Scan Natural Earth across latitude, then fit each strip to the sphere.
// Polygons use the same equirectangular coordinate system as the solar atlas.
function continents(group) {
  const offset=1024+Math.round(45/360*2048), rows=Array.from({length:1024},()=>[])
  for(const p of land)for(let i=2;i<p.length;i+=2){
    const x=p[i-2],y=p[i-1],u=p[i],v=p[i+1]
    for(let j=min(y,v);j<max(y,v);j++){
      if(rows[j])rows[j].push(x+(j+.5-y)*(u-x)/(v-y))
    }
  }
  const palette=[0x55aa85,0x92bc84,0xd1bd79,0xe0eff4,0x58a9a4]
  const buckets=palette.map(()=>({positions:[],normals:[],indices:[]}))
  const step=4
  for(let y=0;y<1024;y+=step){
    const row=rows[y+2].sort((a,b)=>a-b)
    for(let col=0;col+1<row.length;col+=2){
      for(const shift of [0,2048]){
        const start=max(row[col]+shift-offset,wedge*2048/tau)
        const end=min(row[col+1]+shift-offset,2048)
        for(let x=start;x<end;x+=19){
          const lon=(x+offset)%2048/2048*360-180,lat=(y+2)*180/1024-90
          const climate=lat+3.2*sin(lon*.18)+1.7*cos(.32*lon+lat*.3)
          const ice=lat< -61 || lat>71 || (lat>62 && lon< -21 && lon> -57)
          const desert=(climate>13&&climate<34&&lon> -16&&lon<65)||(lon>113&&lon<148&&lat< -17&&lat> -33)
          const k=ice?3:desert?2:abs(climate)>57?4:abs(climate)<15?0:1
          const {positions,normals,indices}=buckets[k],n=positions.length/3
          for(const a of [x,min(end,x+19)])for(const b of [y,y+step]){
            const normal=xyz(a*tau/2048,(1-b/1024)*PI,1)
            positions.push(...normal.map(p=>p*(radius+.023)))
            normals.push(...normal)
          }
          indices.push(n,n+2,n+1,n+1,n+2,n+3)
        }
      }
    }
  }
  buckets.forEach(({positions,normals,indices},i)=>{
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
    geo.setIndex(indices)
    mesh(group,geo,material(palette[i]))
  })
}

function layer(parent,r,inside,color,paint){
  mesh(parent,new T.SphereGeometry(r,90,54,wedge+PI/2,tau-wedge),material(color))
  // SphereGeometry's local horizontal coordinates are (-cos a, sin a).
  for(const ang of [0,wedge]){
    const face=new T.Group()
    parent.add(face)
    face.rotation.y=ang-PI/2
    for(const [band,from,to] of paint){
      const a=inside+from*(r-inside),b=inside+to*(r-inside)
      const geo=new T.RingGeometry(a,b,92,3,-PI/2,PI)
      const pos=geo.getAttribute('position'),shade=[]
      for(let k=0;k<pos.count;k++){
        const x=pos.getX(k),y=pos.getY(k),l=Math.hypot(x,y)
        const u=(l-inside)/(r-inside)
        const f=(.93-.17*u+.047*sin(8*y+4*sin(6*x))+.042*cos(21*l+7*sin(7*y+4*x))+ .028*sin(69*y+33*x))
        shade.push(f,f,f)
      }
      geo.setAttribute('color',new T.Float32BufferAttribute(shade,3))
      const m=material(band,{vertexColors:true,emissive:band,emissiveIntensity:inside>2.8?.04:.21})
      mesh(face,geo,m)
    }
  }
}
export function create(){
  const root=new T.Group(),targets={}
  function part(id,anchor){
    const p=new T.Group()
    targets[id]=p
    p.name=id
    p.userData.anchor=anchor
    root.add(p)
    return p
  }
  const crust=part('crust',xyz(-.38,1.22,3.02))
  const mantle=part('mantle',xyz(wedge,1.05,2.29))
  const outer=part('outercore',xyz(wedge,1.93,1.25))
  const inner=part('innercore',[.29,0,.49])
  layer(crust,3,2.89,0x176aa8,[[0x62372b,0,.23],[0xdb8d54,.23,.81],[0xeab77c,.81,1]])
  continents(crust)
  layer(mantle,2.89,1.64,0xa6341b,[
    [0xf85e21,0,.048],[0xf77a25,.048,.18],[0xeb601b,.18,.49],
    [0xe4531a,.49,.67],[0xd84a19,.67,.79],[0xad3320,.79,.93],[0x792b22,.93,1]])
  layer(outer,1.64,.57,0xf28111,[
    [0xffce44,0,.16],[0xffbf30,.16,.43],[0xffa617,.43,.81],[0xff9316,.81,.962],[0xffdf52,.962,1]])
  mesh(inner,new T.SphereGeometry(.575,54,36),material(0xffea9d,{emissive:0xffbc36,emissiveIntensity:.64,roughness:.53}))
  const levels=Object.keys(targets)
  function update(t=0,id=''){
    const depth=levels.indexOf(id)
    levels.forEach((key,i)=>{targets[key].visible=i>=depth})
    root.rotation.y=.084*sin(t*.27)
  }
  function view(id){
    const span={crust:7.05,mantle:6.85,outercore:4.05,innercore:1.83}
    return {center:[0,0,0],span:span[id]||7.37,yaw:id==='crust'?-.69:id? .74 : .39,pitch:.165}
  }
  update()
  return {root,targets,update,view}
}
