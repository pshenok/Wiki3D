// A cutaway of a single overhead-valve cylinder. Coordinates in model units.
// The crankshaft and both camshafts run parallel to the Z axis.
import * as T from '../lib/three.module.min.js'

const {sin,cos,PI,sqrt,max,min} = Math
const tau=2*PI, rad=PI/180
const duration=9.6
const angle=t=>(t/duration*720+432)%720
const status=t=>Math.floor(angle(t)/180)
const v=(...a)=>new T.Vector3(...a)
function add(parent,child,x=0,y=0,z=0){
  child.position.set(x,y,z)
  parent.add(child)
  return child
}
const group=(p,...xyz)=>add(p,new T.Group(),...xyz)
const mesh=(p,g,m,...xyz)=>add(p,new T.Mesh(g,m),...xyz)
const metal=(color,metalness=.51,roughness=.31)=>new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide})
const box=(p,m,w,h,d,...xyz)=>mesh(p,new T.BoxGeometry(w,h,d),m,...xyz)
function cyl(p,m,r,h,x=0,y=0,z=0,n=48,axis='y',rt=r){
  const a=mesh(p,new T.CylinderGeometry(rt,r,h,n),m,x,y,z)
  if(axis==='z')a.rotation.x=PI/2
  if(axis==='x')a.rotation.z=-PI/2
  return a
}
const axle=(p,m,r,h,x,y,z,n=64)=>cyl(p,m,r,h,x,y,z,n,'z')
function torus(p,m,r,d,x,y,z,vertical=false){
  const a=mesh(p,new T.TorusGeometry(r,d,10,72),m,x,y,z)
  if(vertical)a.rotation.x=PI/2
  return a
}
function pipe(p,m,points,r,segments=40){
  const c=new T.CatmullRomCurve3(points.map(a=>v(...a)))
  return mesh(p,new T.TubeGeometry(c,segments,r,12,false),m)
}
function shape(p,m,path,d,x,y,z,b=.024){
  const geo=new T.ExtrudeGeometry(path,{depth:d-2*b,bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:40})
  return mesh(p,geo,m,x,y,z+b-d/2)
}
function plate(p,m,points,d,x,y,z,b){
  const s=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
  s.closePath()
  return shape(p,m,s,d,x,y,z,b)
}
function lathe(p,m,points,y=0,start=0,extent=tau){
  return mesh(p,new T.LatheGeometry(points.map(a=>new T.Vector2(...a)),64,start,extent),m,0,y,0)
}

export function create(){
  const root=new T.Group(), targets={}
  const part=(id,anchor,labelOffset)=>{
    const g=targets[id]=group(root)
    g.name=id
    g.userData={anchor,labelOffset}
    return g
  }
  const silver=metal(0xd1dee4,.59,.27), nickel=metal(0x90a6b4,.6,.35), blue=metal(0x3a5472), slate=metal(0x263955,.48,.38)
  const steel=metal(0x526781), black=metal(0x142034,.32), brass=metal(0xf4b45f,.57,.28), copper=metal(0xc87540)
  const white=metal(0xfff9ec,.12,.19), cold=metal(0x33beef,.28), hot=metal(0xfa6437,.24)
  const cut=metal(0xda7950,.36)
  function bolt(p,x,y,z,r=.11){
    axle(p,black,r*1.18,.04,x,y,z)
    axle(p,silver,r,.087,x,y,z+.035,6)
    axle(p,slate,r*.52,.014,x,y,z+.08,6)
  }

  // The flywheel has a heavy rim and six machined windows.
  const fly=part('flywheel',[0,0,0],[91,25])
  const disk=new T.Shape()
  disk.absarc(0,0,2.03,0,tau)
  for(let i=0;i<6;i++){
    const h=new T.Path()
    const a=tau*i/6
    h.absarc(cos(a)*1.255,sin(a)*1.255,.39,0,tau,true)
    disk.holes.push(h)
  }
  shape(fly,steel,disk,.255,0,0,-1.21)
  for(const z of [-1.417,-1.01]){
    torus(fly,nickel,1.923,.167,0,0,z)
    torus(fly,brass,1.87,.034,0,0,z+.16)
    torus(fly,silver,1.729,.018,0,0,z+.068)
  }
  axle(fly,blue,.73,.48,0,0,-1.18)
  for(let i=0;i<60;i++){
    const a=i*tau/60
    const tooth=box(fly,steel,.105,.108,.26,2.065*sin(a),2.065*cos(a),-1.2)
    tooth.rotation.z=-a
  }
  // Single throw with a cutaway front web exposing the con-rod bearing.
  const crank=part('crank',[0,0,0],[80,-17])
  const R=1.13, L=3.94
  axle(crank,slate,.425,1.36,0,0,-.97)
  axle(crank,nickel,.315,.91,0,R,0)
  const web=[[-.34,1.12],[-.32,1.26],[-.2,1.4],[.2,1.4],[.32,1.26],[.34,1.12],[.47,.03],[.97,-.94],[.89,-1.28],[.57,-1.48],[.28,-1.57],[-.28,-1.57],[-.57,-1.48],[-.89,-1.28],[-.97,-.94],[-.47,.03]]
  plate(crank,nickel,web,.39,0,0,-.494,.05)
  plate(crank,blue,web.slice(6),.31,0,0,.476,.048)
  plate(crank,steel,[[-.29,.06],[-.148,.911],[.148,.911],[.29,.06]],.131,0,0,.369,.024)
  plate(crank,nickel,[[-.134,.29],[-.065,.879],[.065,.879],[.134,.29]],.033,0,0,.45,.011)
  plate(crank,copper,[[-.78,-.97],[-.69,-1.24],[-.26,-1.424],[.26,-1.424],[.69,-1.24],[.78,-.97],[.66,-.78],[-.66,-.78]],.06,0,0,.658)
  for(const s of [-1,1])bolt(crank,s*.51,-1.08,.708)
  axle(crank,steel,.515,.37,0,0,.511)
  axle(crank,brass,.443,.085,0,0,.72)
  axle(crank,slate,.359,.17,0,0,.805)
  axle(crank,nickel,.305,.197,0,0,.89)
  axle(crank,black,.19,.017,0,0,.995,6)
  axle(crank,brass,.103,.015,0,0,1.007,6)
  torus(crank,silver,.32,.032,0,0,.965)
  axle(crank,silver,.232,.065,0,R,.47)
  axle(crank,slate,.158,.025,0,R,.511)
  axle(crank,steel,.091,.031,0,R,.525,6)
  // Forged H-section rod and split big-end bearing.
  const rod=part('rod',[0,1.51,.15],[-78,0])
  const rib=[[-.34,.26],[-.21,.7],[-.167,L-.63],[-.212,L-.24],[.212,L-.24],[.167,L-.63],[.21,.7],[.34,.26]]
  plate(rod,silver,rib,.333,0,0,0,.037)
  for(const s of [-1,1]){
    plate(rod,steel,[[-.15,.49],[-.084,.71],[-.059,L-.56],[0,L-.38],[.059,L-.56],[.084,.71],[.15,.49]],.034,0,0,s*.171,.011)
    box(rod,nickel,.185,.16,.424,s*.405,0,0)
    cyl(rod,brass,.091,.105,s*.408,-.13,0,6)
    cyl(rod,steel,.068,.13,s*.41,.12,0,6)
  }
  axle(rod,silver,.475,.47,0,0,0)
  axle(rod,brass,.389,.485,0,0,0)
  torus(rod,copper,.349,.027,0,0,.248)
  torus(rod,steel,.424,.011,0,0,.238)
  axle(rod,silver,.329,.426,0,L,0)
  // Turned aluminium piston with a radiused skirt and three separate rings.
  const piston=part('piston',[.58,.14,1.158],[75,0])
  lathe(piston,silver,[[1.18,-.603],[1.263,-.603],[1.304,-.575],[1.304,.17],[1.27,.203],[1.27,.586],[1.257,.64],[1.14,.64],[1.1,.62],[.001,.62],[.001,.475],[1.16,.475],[1.18,-.603]])
  for(const y of [.238,.377,.512]){
    cyl(piston,black,1.289,.092,0,y,0,80)
    cyl(piston,y<.25?copper:steel,1.312,.063,0,y,0,80)
    torus(piston,y<.25?brass:nickel,1.308,.009,0,y+.021,0,true)
  }
  cyl(piston,silver,1.299,.051,0,.578,0,80)
  for(const s of [-1,1]){
    axle(piston,steel,.28,1.077,0,-.014,s*.786)
    torus(piston,nickel,.286,.032,0,-.014,s*1.307)
    axle(piston,black,.22,.024,0,-.014,s*1.327)
    axle(piston,brass,.159,.017,0,-.014,s*1.341)
    axle(piston,slate,.093,.019,0,-.014,s*1.353)
  }
  const barrel=part('cylinder',[-1.62,4.42,.12],[-68,-22])
  const start=PI/2-.142, sweep=tau-start*2
  // The exposed edges of the section are painted warm copper.
  function section(material,ri,ro,y,h,c=cut,trim=0){
    const k=min(.023,h*.2)
    lathe(barrel,material,[[ri,0],[ro-k,0],[ro,k],[ro,h-k],[ro-k,h],[ri,h],[ri,0]],y,start+trim,sweep-2*trim)
    for(const s of [-1,1]){
      const r=(ri+ro)*.5
      box(barrel,c,ro-ri,h,.012,s*r*sin(start+trim),y+.5*h,r*cos(start+trim)).rotation.y=s*(trim-.142)
    }
  }
  section(steel,1.32,1.49,2.346,3.56)
  section(blue,1.488,1.59,2.341,3.568,brass)
  section(slate,1.32,1.79,2.065,.182)
  section(nickel,1.32,1.735,2.25,.092)
  for(let i=0;i<13;i++){
    const r=1.855+.062*cos(i/12*PI)
    section(i%2===0?nickel:steel,1.588,r,2.46+.256*i,.085,silver)
  }
  section(slate,1.585,1.762,5.715,.195)
  section(silver,1.32,1.91,5.915,.08)
  section(blue,1.322,1.805,5.998,.948,steel,.515)
  section(nickel,1.315,1.923,6.949,.132)
  for(const s of [-1,1]){
    const x=s*1.692
    cyl(barrel,slate,.12,4.916,x,4.602,-.633)
    cyl(barrel,silver,.14,.13,x,7.142,-.633,6)
    cyl(barrel,brass,.066,.06,x,7.21,-.633)
    box(barrel,steel,.28,.28,1.54,x,2.092,-.379)
    bolt(barrel,x,2.1,.4)
    box(barrel,steel,.256,.145,1.4,x,6.972,-.305)
    bolt(barrel,x,6.967,.387,.083)
    box(barrel,steel,1.379,.276,1.38,s*.882,6.905,-.459)
    cyl(barrel,slate,.48,.16,s*.667,7.063,-.017)
    cyl(barrel,nickel,.36,.075,s*.667,7.152,-.017)
    box(barrel,slate,.521,1.27,.446,s*.66,7.62,-.698)
    axle(barrel,nickel,.383,.433,s*.66,8.219,-.704)
    axle(barrel,steel,.161,.54,s*.66,8.219,-.363)
  }
  // Spark plug, from the hooked ground electrode to the terminal.
  const plug=part('plug',[0,8.15,0],[63,-33])
  plug.position.y=6
  cyl(plug,nickel,.168,1.085,0,.55)
  for(let i=0;i<13;i++)torus(plug,steel,.167,.017,0,.059+i*.068,0,true)
  cyl(plug,brass,.266,.057,0,1.075)
  cyl(plug,silver,.311,.277,0,1.236,0,6)
  cyl(plug,steel,.243,.058,0,1.394)
  cyl(plug,white,.162,1.118,0,1.955)
  for(let i=0;i<6;i++)torus(plug,white,.163,.046,0,1.713+i*.11,0,true)
  cyl(plug,silver,.089,.263,0,2.639)
  cyl(plug,brass,.128,.103,0,2.743)
  cyl(plug,white,.085,.088,0,-.025)
  cyl(plug,brass,.027,.063,0,-.085)
  pipe(plug,silver,[[.125,.03,0],[.125,-.14,0],[.093,-.18,0],[0,-.18,0]],.021,10)
  plug.userData.anchor=[0,2.175,0]
  // The port is sectioned along its length. A trailing path marks gas flow.
  const valves=[]
  for(const s of [-1,1]){
    const x=.66*s, accent=s===-1?cold:hot
    const assembly=part(s===-1?'intake':'exhaust',[s*1.58,6.457,0],[s*81,-13])
    const curve=new T.CatmullRomCurve3([[x,6.053,0],[x*1.03,6.234,0],[s*.885,6.416,0],[s*1.36,6.464,0],[s*2.17,6.464,0],[s*2.546,6.544,0],[s*2.83,6.71,0],[s*3.15,6.88,0]].map(p=>v(...p)))
    function channel(r,material){
      const n=48, positions=[], indices=[]
      for(let i=0;i<=n;i++){
        const p=curve.getPointAt(i/n), tangent=curve.getTangentAt(i/n)
        const d=v(-tangent.y,tangent.x,0)
        for(let j=0;j<=24;j++){
          const a=j/24*PI
          positions.push(p.x+d.x*r*cos(a),p.y+d.y*r*cos(a),-r*sin(a))
          if(i>0&&j>0){
            const k=i*25+j
            indices.push(k-26,k-25,k-1,k-25,k,k-1)
          }
        }
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
      g.setIndex(indices);g.computeVertexNormals()
      mesh(assembly,g,material)
    }
    channel(.288,s<0?metal(0x14598b):metal(0x8f351e))
    channel(.353,steel)
    for(const side of [-1,1]){
      const lip=[]
      for(let i=0;i<=32;i++){
        const p=curve.getPointAt(i/32), d=curve.getTangentAt(i/32)
        lip.push([p.x-side*d.y*.324,p.y+side*d.x*.324,0])
      }
      pipe(assembly,silver,lip,.037)
    }
    for(const d of [.655,.693,.945,.99]){
      const p=curve.getPointAt(d), ta=curve.getTangentAt(d)
      torus(assembly,d===.693||d===.945?accent:nickel,.351,.045,...p.toArray()).quaternion.setFromUnitVectors(v(0,0,1),ta)
    }
    const valve=group(assembly,x,6,0)
    torus(assembly,nickel,.357,.023,x,6.006,0,true)
    cyl(valve,silver,.365,.055,0,-.007)
    cyl(valve,accent,.348,.018,0,-.036)
    cyl(valve,nickel,.334,.127,0,.083,0,40,'y',.068)
    cyl(valve,silver,.065,1.771,0,.979)
    cyl(assembly,brass,.117,.476,x,6.87)
    cyl(valve,brass,.26,.061,0,1.76)
    cyl(valve,steel,.293,.123,0,1.854)
    cyl(valve,nickel,.303,.026,0,1.916)
    const spring=group(assembly,x,7.19,0)
    pipe(spring,silver,Array.from({length:141},(_,i)=>[.202*cos(i*.28274),.535*i/140,.202*sin(i*.28274)]),.039,154)
    // A cam is the convex hull of the base circle and a smaller nose circle.
    // The support function gives exactly the displacement of the flat follower.
    const cam=group(assembly,x,8.229,0)
    const outline=[]
    for(let i=0;i<=120;i++){
      const a=tau*i/120,sn=sin(a),cs=cos(a)
      outline.push(.34*cs+.125>.29?[.125*sn,-.34-.125*cs]:[.29*sn,-.29*cs])
    }
    plate(cam,nickel,outline,.359,0,0,0,.01)
    axle(cam,blue,.201,.051,0,0,.195)
    axle(cam,brass,.126,.073,0,0,.202)
    axle(cam,black,.069,.081,0,0,.204,6)
    axle(cam,accent,.043,.024,0,-.348,.189)
    const flow=group(root)
    const tracer=new T.MeshBasicMaterial({color:s<0?0x77ebff:0xffb266})
    const pulses=Array.from({length:5},()=>{
      const g=group(flow)
      cyl(g,tracer,.086,.175,0,.052,0,12,'y',0)
      cyl(g,tracer,.029,.121,0,-.086,0,12)
      return g
    })
    valves.push((a,t)=>{
      const phase=(a-(s<0?109:611))*rad*.5
      cam.rotation.z=-phase
      const lift=max(0,.34*cos(phase)+.125-.29)
      valve.position.y=6-lift
      spring.scale.y=1-lift/.535
      flow.visible=lift>.006
      for(let i=0;i<pulses.length;i++){
        const u=.033+.946*((1+i/5+(t*.82%1)*s)%1)
        const q=pulses[i]
        q.position.copy(curve.getPointAt(u));q.position.z=.081
        q.quaternion.setFromUnitVectors(v(0,1,0),curve.getTangentAt(u).multiplyScalar(s))
        q.scale.setScalar(min(1,lift*17))
      }
    })
  }
  // The coloured charge is a visual cue for the cycle, not a CFD simulation.
  function mist(color,opacity){
    return new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false})
  }
  const gas=mist(0x30aafc,.26)
  const volume=cyl(root,gas,1.301,1,0,4.9,0,64)
  const fire=mist(0xffbe5d,.72),flash=mist(0xfff1c2,.9)
  const flame=mesh(root,new T.SphereGeometry(1,48,24),fire)
  const kernel=mesh(root,new T.SphereGeometry(1,32,20),flash)
  const arc=pipe(root,new T.MeshBasicMaterial({color:0xe3faff}),
    [[0,5.899,0],[-.025,5.867,.016],[.014,5.847,.004],[0,5.82,0]],.011,12)
  const spark=add(root,new T.PointLight(0xff9933,0,3.8,1.75),0,5.69,.25)
  const coolColor=new T.Color(0x28aaff),warmColor=new T.Color(0xff6326)
  const transition=(a,l,h)=>T.MathUtils.smoothstep(a,l,h)
  function update(t=0){
    const a=angle(t),theta=a*rad, x=R*sin(theta),y=R*cos(theta)
    const H=y+sqrt(L*L-x*x)
    piston.position.y=H
    rod.position.set(x,y,0)
    rod.rotation.z=Math.asin(x/L)
    crank.rotation.z=fly.rotation.z=-theta
    const A=fly.userData.anchor
    A[0]=1.89*cos(theta-.55);A[1]=1.89*sin(theta-.55);A[2]=-1.04
    for(const animate of valves)animate(a,t)
    const h=5.984-H-.64
    volume.position.y=5.984-h/2
    volume.scale.y=h
    const heat=transition(a,348,372)*(1-transition(a,613,720))
    const burn=transition(a,345,365)*(1-transition(a,397,502))
    gas.color.copy(coolColor).lerp(warmColor,heat)
    gas.opacity=.185+.12*heat+.105*(1-h/2.61)
    arc.visible=a>343&&a<362
    spark.intensity=2.75*burn+(arc.visible ? .88 : 0)
    spark.position.y=5.984-h*.43
    flame.visible=kernel.visible=burn>.001
    const r=1.28*transition(a,344,399)
    flame.scale.set(r,h*.49,r)
    kernel.scale.set(r*.78,h*.405,r*.78)
    flame.position.copy(volume.position);kernel.position.copy(volume.position)
    fire.opacity=burn*.68;flash.opacity=burn*.62
  }
  function view(id){
    switch(id){
    case 'piston':return {center:[0,piston.position.y+.19,0],span:4.95,yaw:-.265,pitch:.161}
    case 'cylinder':return {center:[0,4.1,0],span:6.3,yaw:.388,pitch:.182}
    case 'rod':return {center:[rod.position.x*.5, (rod.position.y+piston.position.y)*.5,0],span:6.34,yaw:-.401,pitch:.089}
    case 'crank':return {center:[0,.05,0],span:5.1,yaw:.56,pitch:.169}
    case 'flywheel':return {center:[0,0,-1.06],span:5.91,yaw:-2.59,pitch:.144}
    case 'intake':return {center:[-1.41,7.02,0],span:4.78,yaw:-.237,pitch:.097}
    case 'exhaust':return {center:[1.41,7.02,0],span:4.78,yaw:.237,pitch:.097}
    case 'plug':return {center:[0,7.156,0],span:4.36,yaw:.107,pitch:-.083}
    default:return {center:[0,3.335,0],span:12.06,yaw:-.218,pitch:.118}
    }
  }
  // Batch repeated, rigid details (fins, teeth, fasteners) by material.
  // Only direct siblings are combined, preserving animated groups and pick IDs.
  function batch(parent){
    const groups=new Map()
    for(const item of parent.children){
      if(item.isGroup){batch(item);continue}
      if(!item.isMesh||item.material.transparent||parent===root)continue
      if(!groups.has(item.material))groups.set(item.material,[])
      groups.get(item.material).push(item)
    }
    for(const [mat,items] of groups){
      if(items.length<2)continue
      const geometry=new T.BufferGeometry()
      const verts=items.reduce((n,o)=>n+o.geometry.attributes.position.count,0)
      const size=items.reduce((n,o)=>n+(o.geometry.index?.count??o.geometry.attributes.position.count),0)
      const index=verts<65536?new Uint16Array(size):new Uint32Array(size)
      const position=new Float32Array(verts*3), normal=new Float32Array(verts*3)
      let offset=0, ptr=0
      for(const o of items){
        o.updateMatrix()
        const g=o.geometry.applyMatrix4(o.matrix)
        const n=g.attributes.position.count
        position.set(g.attributes.position.array,offset*3)
        normal.set(g.attributes.normal.array,offset*3)
        if(g.index)for(const i of g.index.array)index[ptr++]=offset+i
        else for(let i=0;i<n;i++)index[ptr++]=offset+i
        offset+=n
        parent.remove(o);g.dispose()
      }
      geometry.setAttribute('position',new T.BufferAttribute(position,3))
      geometry.setAttribute('normal',new T.BufferAttribute(normal,3))
      geometry.setIndex(new T.BufferAttribute(index,1))
      mesh(parent,geometry,mat)
    }
  }
  batch(root)
  update(0)
  return {root,targets,update,view,status}
}
