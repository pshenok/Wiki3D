import * as T from '../lib/three.module.min.js'
import land from '../solar/land.js'

// Scaled geometry for a central eclipse. All three spheres share the
// same unit. The shadow boundaries are common tangents to Sun and Moon.
const {sin,cos,sqrt,min,max,PI}=Math,tau=2*PI
const sunX=-4,earthX=4.1,distance=4.9,rs=1.7,rm=.56,re=1.6
const V=(x,y,z)=>new T.Vector3(x,y,z)
const flat=(color,opacity=1)=>new T.MeshBasicMaterial({color,transparent:opacity<1,opacity,depthWrite:opacity===1})
const matte=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.94,vertexColors:true,...extra})
function mesh(g,geo,m){
  const o=new T.Mesh(geo,m)
  g.add(o)
  return o
}
function shades(geo,fn){
  const a=geo.attributes.position,c=[]
  for(let i=0;i<a.count;i++){
    const v=fn(a.getX(i),a.getY(i),a.getZ(i))
    c.push(v,v,v)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
}
function sunSurface(g){
  // Keep the emitting disk independent of the studio lights. Sample
  // in 3D so the mottling stays continuous across the longitude seam.
  const geo=new T.SphereGeometry(rs,144,84)
  const p=geo.attributes.position,colors=[]
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const flow=sin(8*y+2*sin(5*x))+sin(11*z+cos(9*y))
    const cells=sin(37*x+flow)*cos(41*z+2*sin(23*y))+sin(53*y+flow+cos(61*x))
    const grain=sin(128*x+3*cos(97*z))*cos(140*y+sin(99*x))
    const v=.55+.044*flow+.066*cells+.13*grain
    colors.push(1,v,.15*v*v)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const disk=new T.MeshBasicMaterial({vertexColors:true})
  disk.userData.literalRGB=true
  // Allocate the fine grain only when the WebGL renderer draws this view.
  const globe=mesh(g,geo,disk)
  globe.onBeforeRender=()=>{
    if(disk.map)return
    const width=1024,height=512,data=new Uint8Array(width*height*4)
    let seed=37
    for(let i=0;i<data.length;i+=4){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0
      const grain=seed>>>24
      data[i]=248+(grain>>5)
      data[i+1]=185+(grain*70>>8)
      data[i+2]=164+(grain*91>>8)
      data[i+3]=255
    }
    const map=new T.DataTexture(data,width,height)
    map.wrapS=T.RepeatWrapping
    map.magFilter=T.LinearFilter
    map.minFilter=T.LinearMipmapLinearFilter
    map.generateMipmaps=true
    map.needsUpdate=true
    disk.map=map
  }
  // A faint falloff outside the disk keeps the tangent points easy to see.
  const halo=new T.SphereGeometry(1,44,22)
  for(let i=1;i<=10;i++){
    const f=i/10
    const glow=mesh(g,halo,flat(0xff8126,.10*(1-f*.95)))
    glow.scale.setScalar(rs+.37*f*f)
    glow.material.side=T.BackSide
    glow.raycast=()=>{}
  }
}
function moonSurface(g){
  // The Moon rotates with the shadow axis, so sunlight always comes
  // from local -X. Keep the classroom lights off the unlit hemisphere.
  const material=new T.MeshBasicMaterial({color:0xeee8de,vertexColors:true})
  material.userData.literalRGB=true
  function surface(detail){
    const geo=new T.SphereGeometry(rm,detail?224:72,detail?112:44)
    const craters=[]
    if(detail)for(let i=1;i<=83;i++){
      const a=i*2.4+.17*sin(13*i),y=1-i/42,r=sqrt(1-y*y)
      craters.push([r*sin(a),y,r*cos(a),.047+.092*(.5+.5*cos(7*i))**2])
    }
    shades(geo,(x,y,z)=>{
      x/=rm;y/=rm;z/=rm
      const plains=sin(9*x+sin(8*z))+sin(7*z+y*6)+.5*cos(18*y+sin(14*x))
      const grain=sin(79*z+13*sin(27*y))+cos(61*x+5*cos(41*z))
      let albedo=.7+.105*plains+(detail?.033*grain:0),light=max(0,-x)
      for(const [u,v,w,r] of craters){
        const d=((x-u)**2+(y-v)**2+(z-w)**2)/(r*r)
        if(d>=1.6)continue
        // Shade a shallow bowl and its rim without deforming the silhouette
        // used for the eclipse tangents. These are illustrative markings.
        const bowl=max(0,1-d),rim=max(0,1-Math.abs(d-1)/.6)
        albedo*=1-.12*bowl+.19*rim
        light*=1+min(1.8,1/(light+.16))*(x-u)/r*(.62*bowl-.16*rim)
      }
      return .014+.006*albedo+.98*albedo*sqrt(light)
    })
    return geo
  }
  const overview=surface(false),globe=mesh(g,overview,material)
  let closeup
  return detail=>{globe.geometry=detail?(closeup??=surface(true)):overview}
}
// Rasterize the same public-domain Natural Earth outlines as the globe in
// the Solar System. Each patch retains a base brightness for the moving shadow.
function planet(g){
  const rows=Array.from({length:1024},()=>[])
  for(const polygon of land)for(let i=2;i<polygon.length;i+=2){
    const x=polygon[i-2],y=polygon[i-1],u=polygon[i],v=polygon[i+1]
    for(let j=min(y,v);j<max(y,v);j++){
      if(rows[j])rows[j].push(x+(j+.5-y)*(u-x)/(v-y))
    }
  }
  const pieces=[]
  function layer(geo,color){
    shades(geo,(x,y,z)=>(.06+.94*max(0,min(1,-x*2.7)))*(.92+.07*sin(15*y+sin(23*z)+cos(x*17))))
    mesh(g,geo,matte(color))
    // Each layer has one brightness value per vertex, shared by R, G and B.
    const light=geo.attributes.color
    const base=new Float32Array(light.count)
    for(let i=0;i<base.length;i++)base[i]=light.getX(i)
    pieces.push([geo.attributes.position,light,base])
  }
  // Concentrate the existing ocean grid under the moving umbra on the
  // Atlantic side. Keep the poles and the shared longitude seam fixed.
  const ocean=new T.SphereGeometry(re,120,68)
  const {position,normal,uv}=ocean.attributes
  for(let i=0;i<position.count;i++){
    const lon=uv.getX(i)*tau,lat=(uv.getY(i)-.5)*PI
    const p=lon-.81*sin(lon),q=lat-.18*sin(2*lat)
    const x=-cos(p)*cos(q),y=sin(q),z=sin(p)*cos(q)
    position.setXYZ(i,re*x,re*y,re*z)
    normal.setXYZ(i,x,y,z)
  }
  layer(ocean,0x2386d7)
  const planes=[0x66b989,0xd1bb77,0xf1fbff].map(color=>({positions:[],normals:[],indices:[],color}))
  for(let y=0;y<1024;y+=6){
    const row=rows[y+2]?.sort((a,b)=>a-b)||[]
    for(let j=0;j+1<row.length;j+=2)for(let x=row[j];x<row[j+1];x+=18){
      const lat=y*180/1024-90,lon=x*360/2048-180
      const ice=lat< -61||lat>71||(lat>62&&lon< -21&&lon> -57)
      const sand=lat>13&&lat<34&&lon> -17&&lon<57||lat< -18&&lat> -33&&lon>110&&lon<149
      const {positions,normals,indices}=planes[ice?2:sand?1:0],n=positions.length/3
      for(const u of [x,min(row[j+1],x+18)])for(const v of [y,y+6]){
        const p=u*tau/2048-PI-1.04,q=v*PI/1024-PI/2
        const normal=[sin(p)*cos(q),sin(q),cos(p)*cos(q)]
        normals.push(...normal);positions.push(...normal.map(a=>a*(re+.004)))
      }
      indices.push(n,n+2,n+1,n+1,n+2,n+3)
    }
  }
  for(const part of planes){
    const geo=new T.BufferGeometry()
    for(const [key,array] of [['normal',part.normals],['position',part.positions]])geo.setAttribute(key,new T.Float32BufferAttribute(array,3))
    geo.setIndex(part.indices)
    layer(geo,part.color)
  }
  return pieces
}
const up=V(0,1,0)
function stick(group,m,r){
  const s=mesh(group,new T.CylinderGeometry(r,r,1,8),m)
  return (a,b)=>{
    const d=b.clone().sub(a)
    s.scale.y=d.length()
    s.position.lerpVectors(a,b,.5)
    s.quaternion.setFromUnitVectors(up,d.normalize())
  }
}
function shadow(g,inner){
  const k=(rs+(inner?-rm:rm))/distance
  const angle=Math.asin(k),m=Math.tan(angle)*(inner?-1:1),intercept=rm/cos(angle)
  const start=(inner?1:-1)*rm*k
  // Clamping the radius to zero beyond the apex changes the slope of the
  // entire mesh. Stop at the tangent intersection used by the surface shading.
  const end=inner?-intercept/m:earthX-sunX-distance
  const radius=x=>intercept+x*m
  const mat=flat(inner?0x694dc3:0x83bfff,inner?.52:.17)
  const shade=mesh(g,new T.CylinderGeometry(max(0,radius(end)),radius(start),end-start,56,1,true),mat)
  shade.rotation.z=-PI/2
  shade.position.x=(start+end)/2
  shade.raycast=()=>{}
  const border=flat(inner?0xe3beff:0xaee5ff,.89)
  const trace=flat(0xffdc82,.53)
  for(const sign of [-1,1]){
    const tangent=V(start,sign*radius(start),0)
    const beam=V(-distance+rs*k,(inner?1:-1)*sign*rs*cos(angle),0)
    stick(g,trace,.011)(beam,tangent)
    stick(g,border,.014)(tangent,V(end,sign*max(0,radius(end)),0))
  }
  g.userData.anchor=inner?[1.15,-radius(1.15),0]:[1.54,radius(1.54),0]
  return radius
}
// Project the edge of the purple cone onto the globe. Vertex lighting
// alone cannot resolve this small moving boundary on the ocean grid.
function footprint(earth,inner){
  const n=64,geo=new T.RingGeometry(.95,1,n)
  const ring=mesh(earth,geo,flat(0xc698ff))
  ring.name='totality'
  ring.frustumCulled=false
  ring.raycast=()=>{}
  const pos=geo.attributes.position
  const slope=inner(1)-inner(0)
  const angles=Array.from({length:n+1},(_,i)=>[cos(i*tau/n),-sin(i*tau/n)])
  return (c,s)=>{
    // In cone coordinates Earth's center is (h,k,0). At axial offset
    // d from h the cone radius is r + slope*d. Solve the sphere equation
    // for the nearer of the two intersections along each generator.
    const h=(earthX-sunX)*c-distance,k=-(earthX-sunX)*s
    const r=inner(h),a=1+slope*slope
    for(let i=0;i<=n;i++){
      const [y,z]=angles[i]
      for(let edge=0;edge<2;edge++){
        const radius=r+edge*.014
        const b=slope*(radius-k*y)
        const q=radius*radius-2*k*y*radius+k*k-re*re
        const d=(-b-sqrt(b*b-a*q))/a
        const width=radius+slope*d,v=y*width-k
        // Lift the line just above the land and water meshes.
        const lift=(re+.007)/re
        pos.setXYZ(i+edge*(n+1),lift*(c*d-s*v),lift*(s*d+c*v),lift*z*width)
      }
    }
    pos.needsUpdate=true
  }
}
export function create(){
  const root=new T.Group(),targets={}
  for(const id of ['sun','moon','earth','umbra','penumbra']){
    const g=targets[id]=new T.Group()
    root.add(g)
  }
  const {sun,moon,earth,umbra,penumbra}=targets
  sun.position.x=sunX;earth.position.x=earthX
  sunSurface(sun)
  const showMoon=moonSurface(moon)
  const pieces=planet(earth)
  const inner=shadow(umbra,true),outer=shadow(penumbra,false)
  const outline=footprint(earth,inner)
  const rate=.43,interval=tau/(8*rate)
  const tilt=t=>.12*sin(rate*t)
  // Mark the five distinct Step positions where the shadow axis meets Earth.
  const track=new T.Group()
  track.name='track'
  earth.add(track)
  const marker=new T.SphereGeometry(.056,12,8),gold=flat(0xffda55)
  for(let step=-2;step<=2;step++){
    const angle=tilt(step*interval)
    const latitude=Math.asin((earthX-sunX)*sin(angle)/re)-angle
    mesh(track,marker,gold).position.set(-re*cos(latitude),re*sin(latitude),0)
  }
  let shadedAngle
  function update(t=0,id=''){
    const angle=tilt(t),s=sin(angle),c=cos(angle)
    for(const o of [moon,umbra,penumbra]){
      o.position.set(sunX+distance*c,distance*s,0)
      o.rotation.z=angle
    }
    showMoon(id==='moon')
    sun.rotation.y=.038*t
    sun.visible=!id||id==='sun'
    moon.visible=!id||id==='moon'||id==='umbra'||id==='penumbra'
    earth.visible=!id||id==='earth'||id==='umbra'||id==='penumbra'
    penumbra.visible=!id||id==='penumbra'
    umbra.visible=!id||id==='umbra'||id==='penumbra'
    track.visible=id==='earth'
    if(!earth.visible)return
    if(track.visible)for(const dot of track.children){
      const x=earthX-sunX+dot.position.x,y=dot.position.y
      dot.visible=Math.abs(c*y-s*x)>inner(c*x+s*y-distance)
    }
    // The shadow is fixed to the globe during a paused camera move.
    // Only cache angles actually drawn, since Moon and Sun hide Earth.
    if(angle===shadedAngle)return
    shadedAngle=angle
    outline(c,s)
    for(const [pos,color,base] of pieces){
      for(let i=0;i<pos.count;i++){
        const x=earthX-sunX+pos.getX(i),y=pos.getY(i)
        const u=c*x+s*y-distance,vAxis=c*y-s*x,z=pos.getZ(i)
        const r=sqrt(vAxis*vAxis+z*z)
        const a=max(0,inner(u)),b=outer(u)
        const f=min(1,max(0,(r-a)/(b-a)))
        const v=base[i]*(.009+.991*sqrt(f))
        color.setXYZ(i,v,v,v)
      }
      color.needsUpdate=true
    }
  }
  function view(id,aspect=1){
    if(id==='moon')return {center:moon.position.toArray(),span:1.65,yaw:.62,pitch:.2}
    if(id==='earth')return {center:earth.position.toArray(),span:4.1,yaw:-1.34,pitch:.15}
    if(id==='sun')return {center:sun.position.toArray(),span:4.9,yaw:0,pitch:.1}
    if(id)return {center:[3,0,0],span:6.22/min(id==='umbra'?1.42:1.09,max(1,aspect)),yaw:-.37,pitch:.15}
    return {center:[0,0,0],span:12.64/min(2.5,max(1,aspect)),yaw:-.36,pitch:.22}
  }
  update()
  return {root,targets,update,view,interval}
}
