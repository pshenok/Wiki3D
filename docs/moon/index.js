import * as T from '../lib/three.module.min.js'
import {scene} from '../lib/organics.js'
import land from '../solar/land.js'

const {PI,sin,cos,max,min,sqrt}=Math,tau=PI*2
const V=(x,y,z)=>new T.Vector3(x,y,z)
const lit=(color,intensity=0)=>new T.MeshStandardMaterial({
  color,roughness:.95,vertexColors:true,emissive:color,emissiveIntensity:intensity
})
const plain=(color,opacity=1)=>new T.MeshBasicMaterial({color,opacity,transparent:opacity<1,depthWrite:opacity===1})
function add(g,geo,m,p){
  const o=new T.Mesh(geo,m)
  if(p)o.position.copy(p)
  g.add(o)
  return o
}
function shade(geo,fn){
  const p=geo.attributes.position,a=[]
  for(let i=0;i<p.count;i++){
    const v=fn(p.getX(i),p.getY(i),p.getZ(i))
    a.push(v,v,v)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(a,3))
}
// Small globe for orbital scenes, drawn from Natural Earth outlines.
// Splitting ocean, land, ice and desert into patches also works without WebGL.
export function globe(g,size,light=[1,0,0]){
  const rows=Array.from({length:1024},()=>[])
  for(const p of land)for(let i=2;i<p.length;i+=2){
    const a=p[i-2],b=p[i-1],c=p[i],d=p[i+1]
    for(let j=min(b,d);j<max(b,d);j++)if(rows[j])rows[j].push(a+(j+.5-b)*(c-a)/(d-b))
  }
  const colors=[0x61bd88,0xd7bb74,0xfaffff]
  const planes=colors.map(color=>({p:[],n:[],idx:[],color}))
  function surface(geo,color){
    const [lx,ly,lz]=light
    shade(geo,(x,y,z)=>{
      const facing=lx*x+ly*y+lz*z
      return (.018+.97*min(1,max(0,facing*2.7)))*(.91+.072*sin(17*y+sin(44*x)*1.85+cos(18*z)))
    })
    add(g,geo,lit(color))
  }
  surface(new T.SphereGeometry(1,112,60),0x2698f1)
  for(let y=0;y<1024;y+=6){
    const row=rows[y+2]?.sort((a,b)=>a-b)||[]
    for(let j=0;j+1<row.length;j+=2)for(let x=row[j];x<row[j+1];x+=18){
      const lat=y*180/1024-90,lon=x*360/2048-180
      const ice=lat< -61||lat>71||(lat>62&&lon< -21&&lon> -57)
      const sand=lat>13&&lat<34&&lon> -17&&lon<57||lat< -18&&lat> -33&&lon>110&&lon<149
      const {p,n,idx}=planes[ice?2:sand?1:0],k=p.length/3
      for(const u of [x,min(row[j+1],x+18)])for(const v of [y,y+6]){
        const a=u*tau/2048-PI-.36,b=v*PI/1024-PI/2
        const normal=[sin(a)*cos(b),sin(b),cos(a)*cos(b)]
        p.push(...normal.map(r=>1.005*r));n.push(...normal)
      }
      idx.push(k,k+2,k+1,k+1,k+2,k+3)
    }
  }
  for(const {p,n,idx,color} of planes){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
    geo.setAttribute('normal',new T.Float32BufferAttribute(n,3))
    geo.setIndex(idx)
    surface(geo,color)
  }
  add(g,new T.SphereGeometry(1.019,60,30),plain(0x81ccff,.085))
  g.scale.setScalar(size)
}
// A repeatable grayscale map adds fine pits without more triangles.
// Compress longitude near the poles when measuring each pit in texels.
function lunarGrain(){
  const w=1024,h=w/2,values=new Float32Array(w*h)
  let seed=813
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  for(let i=0;i<values.length;i++)values[i]=.86+.28*(random()-.5)
  for(let i=0;i<2400;i++){
    const x=random()*w,y=random()*h,k=sin(PI*y/h)
    if(k<.15||random()>k)continue
    const radius=1+5*random()**4
    const dy=Math.ceil(1.4*radius),dx=Math.ceil(dy/k)
    for(let v=Math.floor(y)-dy;v<=y+dy;v++)for(let u=Math.floor(x)-dx;u<=x+dx;u++){
      const d=sqrt(((u-x)*k)**2+(v-y)**2)/radius
      if(d>1.4)continue
      const rim=max(0,1-Math.abs(d-1)*3)
      values[v*w+(u+w)%w]*=1+.27*rim-.28*max(0,1-d*d)
    }
  }
  const pixels=new Uint8Array(w*h*4)
  for(let i=0;i<values.length;i++){
    const v=255*min(1,values[i])
    pixels[4*i]=pixels[4*i+1]=pixels[4*i+2]=v
    pixels[4*i+3]=255
  }
  const map=new T.DataTexture(pixels,w,h)
  map.wrapS=T.RepeatWrapping
  map.magFilter=T.LinearFilter
  map.generateMipmaps=true
  map.minFilter=T.LinearMipmapLinearFilter
  map.needsUpdate=true
  return map
}
// Schematic terrain fixed to the rotating sphere. Precompute reflectance
// and the tilt of the crater walls once. Only the solar angle changes.
function makeMoon(g){
  const geo=new T.SphereGeometry(1,160,96)
  const p=geo.attributes.position
  const terrain=new Float32Array(p.count*3)
  // Broad connected plains give children landmarks to follow from phase
  // to phase. Locations are illustrative, not a geographic lunar map.
  const basins=[[-.31,.49,.39],[-.54,.15,.31],[-.61,-.16,.22],[-.29,-.27,.18],
    [.16,.43,.235],[.387,.161,.245],[.57,-.046,.18],[.73,.265,.11],[.34,-.27,.12]]
  const craters=[]
  for(let i=1;i<=144;i++){
    const phi=i*2.4,y=1-(i-.5)/72,r=sqrt(1-y*y)
    craters.push([r*sin(phi),y,r*cos(phi),.028+.073*(.5+.5*cos(7*i))**3])
  }
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const grain=sin(37*y+cos(41*z)+sin(18*x))+.7*sin(83*x+cos(71*y))+.55*cos(139*z+137*y)
    let plain=0
    if(x<0)for(const [u,v,r] of basins){
      const d=sqrt((z-u)**2+(y-v)**2)
      plain=max(plain,min(1,(r-d+.029*grain+.028*sin(26*z+12*y))*13))
    }
    let v=(.74+.069*grain)*(1-.61*plain)
    let nx=x,nz=z
    for(let j=0;j<craters.length;j++){
      const crater=craters[j],r=crater[3]
      const dot=x*crater[0]+y*crater[1]+z*crater[2]
      if(2-2*dot>1.96*r*r)continue
      const d=sqrt(max(0,2-2*dot))/r
      const rim=max(0,1-Math.abs(d-1)*3)
      const bowl=max(0,1-d*d)
      v*=1+.29*rim-.25*bowl
      const slope=d<1?.45*bowl:-.21*rim
      nx+=slope*(crater[0]-dot*x)/r
      nz+=slope*(crater[2]-dot*z)/r
    }
    terrain[3*i]=v
    terrain[3*i+1]=nx
    terrain[3*i+2]=nz
  }
  const col=new T.Float32BufferAttribute(new Float32Array(p.count*3),3)
  geo.setAttribute('color',col)
  // Studio lights would brighten the night side and rotate with the camera.
  const mat=new T.MeshBasicMaterial({vertexColors:true})
  mat.userData.literalRGB=true
  const moon=add(g,geo,mat)
  // The CPU renderer only needs the per-vertex crater field.
  moon.onBeforeRender=()=>{
    if(!mat.map)mat.map=lunarGrain()
  }
  return a=>{
    moon.rotation.y=a
    const c=cos(a),s=sin(a)
    for(let i=0,j=0;i<p.count;i++,j+=3){
      const incidence=p.getX(i)*c+p.getZ(i)*s
      const facing=terrain[j+1]*c+terrain[j+2]*s
      const direct=min(1,max(0,incidence*14))*sqrt(max(.018,facing))
      const v=terrain[j]*(.008+direct)
      col.setXYZ(i,v,v*.975,v*.932+.004)
    }
    col.needsUpdate=true
  }
}
export function create(){
  const root=new T.Group(),targets={}
  for(const key of ['sunlight','earth','orbit','phases']){
    const g=targets[key]=new T.Group()
    root.add(g)
  }
  const {sunlight,earth,orbit,phases}=targets
  globe(earth,1.25)
  const radius=3.38
  const spin=makeMoon(phases)
  phases.scale.setScalar(.605)
  add(orbit,new T.TorusGeometry(radius,.023,8,156),plain(0x6ebbcf,.72)).rotation.x=PI/2
  const {group,batch}=scene()
  const stops=group(orbit),ticks=group(orbit)
  const major=plain(0xd3fbff),minor=plain(0x96d2e4)
  for(let i=0;i<64;i++){
    const angle=tau*i/64
    add(i%8?ticks:stops,new T.SphereGeometry(i%8?.026:.059,9,7),i%8?minor:major,V(radius*cos(angle),0,-radius*sin(angle)))
  }
  batch(stops)
  batch(ticks)
  orbit.userData.anchor=[-2.39,0,-2.39]
  const sight=group(orbit),white=plain(0xf1faff)
  for(let i=0;i<11;i++){
    const line=add(sight,new T.CylinderGeometry(.012,.012,.083,6),white,V(1.322+.131*i,0,0))
    line.rotation.z=PI/2
  }
  batch(sight)
  // A single step covers one eighth of the simplified orbit.
  const trail=group(orbit),orange=plain(0xff9452)
  trail.name='lastStep'
  add(trail,new T.TorusGeometry(radius,.048,8,32,tau/8),orange).rotation.x=-PI/2
  add(trail,new T.TorusGeometry(.15,.036,8,24),orange,V(radius,0,0)).rotation.x=-PI/2
  const rays=[],source=4.29,limit=1.47,gap=.89,head=.21
  for(let j=-3;j<=3;j++){
    const z=j*gap,lines=[]
    for(const [width,alpha] of [[.044,.19],[.014,.85]]){
      const line=add(sunlight,new T.CylinderGeometry(width,width,1,8),plain(0xffc053,alpha),V(0,0,z))
      line.rotation.z=PI/2
      line.name='sunray'
      lines.push(line)
    }
    const arrow=add(sunlight,new T.ConeGeometry(.094,head,12),plain(0xffeb99),V(source,0,z))
    arrow.rotation.z=PI/2
    arrow.name='incoming'
    rays.push({z,lines,arrow})
  }
  sunlight.userData.anchor=[3.86,0,-2*gap]
  const interval=3
  // Keep the initial waning gibbous view aligned with an orbit marker.
  const phase=t=>(5+t/interval)%8
  function status(t){
    const step=phase(t)
    // New, full and the quarters are brief alignments. Between these
    // positions use the waxing or waning crescent and gibbous names.
    const alignment=2*Math.round(step/2)
    return Math.abs(step-alignment)<.1?alignment%8:2*Math.floor(step/2)+1
  }
  // Parallel sunlight arrives from +X. The Moon-to-Earth direction
  // has X component -cos(angle), giving the projected sunlit fraction.
  function illuminatedFraction(t){
    return (1-cos(phase(t)*tau/8))/2
  }
  let angle
  function update(t=0,id=''){
    const next=phase(t)*tau/8
    // Rotating the camera while paused leaves the lunar lighting unchanged.
    if(next!==angle)spin(next)
    angle=next
    trail.visible=id==='orbit'
    trail.rotation.y=angle-tau/8
    ticks.visible=!id
    stops.visible=id!=='sunlight'
    sight.rotation.y=angle
    phases.position.set(radius*cos(angle),0,-radius*sin(angle))
    // Stop incident rays at the sunward surface. Keep the dotted line
    // of sight distinct when Earth, Moon and Sun line up.
    const travel=(14*t/(8*interval)+.21)%1
    for(const {z,lines,arrow} of rays){
      const chord=phases.scale.x**2-(z-phases.position.z)**2
      const end=chord>0?max(limit,phases.position.x+sqrt(chord)):limit
      for(const line of lines){
        line.position.x=(source+end)/2
        line.scale.y=source-end
      }
      arrow.position.x=source-head/2-travel*(source-limit-head)
      arrow.visible=arrow.position.x-head/2>=end
    }
    earth.visible=id!=='phases'
    orbit.visible=!id||id==='orbit'||id==='sunlight'
    sunlight.visible=!id||id==='sunlight'
    phases.visible=id!=='earth'
  }
  function view(id,aspect=1){
    // Keep the observer on the Earth-facing side of a tidally locked Moon.
    // The default yaw points out from Earth along the dotted sightline.
    if(id==='phases')return {center:phases.position.toArray(),span:1.75,yaw:angle-PI/2,pitch:0}
    if(id==='earth')return {center:[0,0,0],span:3.64,yaw:.47,pitch:.29}
    // Leave space above the orbit for Whole model on short screens.
    if(id==='sunlight')return {center:[.18,.56,0],span:9.6/min(1.1,max(1,aspect)),yaw:0,pitch:.8}
    return {center:[.24,0,0],span:9.52/min(1.25,max(1,aspect)),yaw:.14,pitch:.87}
  }
  update()
  return {root,targets,update,view,interval,status,illuminatedFraction,statusArticle:'phases',keepTimeOnReset:true}
}
