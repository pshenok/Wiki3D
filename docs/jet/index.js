// Two-spool turbofan. The near half of each downstream casing is removed.
import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,box,cyl,trim,bar,circle,steel,light,dark,charcoal,brass,copper,teal,tau} from '../gears/parts.js'

const blue=paint(0x255e9b,.42,.23),ink=paint(0x162843,.48,.33)
const vane=paint(0xabc6db,.72,.23),hot=paint(0xd07c47,.59,.31)
const flame=paint(0xff7a19,.18,.46),yellow=paint(0xffd352,.25,.32)
flame.emissive.setHex(0xff4f05)
yellow.emissive.setHex(0xffaf18)
const axial=(g,m,a,b,r,s=r,n=48)=>cyl(g,m,r,b-a,(a+b)/2,0,0,n,'x',s)
function hoop(g,m,x,r,d){
  trim(g,m,r,d,x,0,0,72).rotation.y=Math.PI/2
}
function shell(g,m,profile,d,cut=true){
  const contour=profile.map(([x,r])=>new T.Vector2(r,x))
  for(const [x,r] of [...profile].reverse())contour.push(new T.Vector2(r-d,x))
  contour.push(contour[0])
  const geom=new T.LatheGeometry(contour,cut?32:72,cut?Math.PI/2:0,cut?Math.PI:tau)
  mesh(g,m,geom.rotateZ(-Math.PI/2))
  if(!cut)return
  // Bright cut edges outline the separate walls of the bypass and core.
  for(let i=1;i<profile.length;i++){
    const [x1,r1]=profile[i-1],[x2,r2]=profile[i]
    for(const s of [-1,1]){
      const edge=box(g,light,Math.hypot(r2-r1,x2-x1),d,.037,(x1+x2)/2,s*(r1+r2-d)*.5,0)
      edge.rotation.z=s*Math.atan2(r2-r1,x2-x1)
    }
  }
}

// Swept, twisted blade surfaces. Share a single buffer across the row.
function blades(parent,mat,X,base,tip,count,chord,twist,fan=false,half=false){
  const g=group(parent,null,X)
  const points=[],indices=[],rows=fan?11:5,cols=fan?5:3
  for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
    const h=i/rows,u=j/cols-.5,r=base+h*(tip-base)
    const sweep=fan?.31*h*h-.12*h:.045*h
    const z=twist*(sweep+u*tau*r/count*(fan?1.05:.74))
    const x=chord*(u*(1.05-.43*h)+.14*(1-4*u*u)+(fan?.25*h*h:0))
    points.push(x,r,z)
    const a=i*(cols+1)+j,b=a+cols+1
    if(i<rows&&j<cols)indices.push(a,b,a+1,b,b+1,a+1)
  }
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geom.setIndex(indices)
  geom.computeVertexNormals()
  const finish=mat.clone()
  finish.side=T.DoubleSide
  for(let i=0;i<count;i++){
    const angle=tau*(i+.5)/count
    if(half&&Math.sin(angle)>0)continue
    mesh(g,finish,geom).rotation.x=angle
  }
  return g
}

export function create(){
  const root=new T.Group()
  const fan=group(root,[-4.12,.93,1.0]),compressor=group(root,[-1.63,.68,.69])
  const combustor=group(root,[.38,.42,.82]),turbine=group(root,[2.14,-.48,.81])
  const nozzle=group(root,[3.94,1.02,0])
  shell(fan,blue,[[-4.54,2.67],[-4.35,2.72],[-3.48,2.69]],.158,false)
  shell(fan,steel,[[-4.73,2.51],[-4.67,2.62],[-4.54,2.67],[-4.29,2.68]],.109,false)
  hoop(fan,light,-4.704,2.50,.094)
  shell(fan,ink,[[-4.64,2.49],[-3.46,2.51]],.058,false)
  hoop(fan,steel,-3.48,2.62,.061)
  shell(fan,blue,[[-3.48,2.69],[-2.81,2.65],[-1.02,2.36],[-.48,2.24]],.151)
  shell(fan,steel,[[-.49,2.25],[-.26,2.20]],.124)
  shell(fan,ink,[[-2.94,2.54],[-.34,2.13]],.053)
  const rotor=blades(fan,steel,-3.993,.497,2.423,19,.72,1,true)
  axial(rotor,ink,-.52,.47,.48,.65)
  axial(rotor,blue,-.89,-.52,.25,.484)
  axial(rotor,steel,-1.085,-.89,.043,.256)
  hoop(rotor,teal,-.502,.49,.038)
  for(let i=0;i<3;i++)cyl(rotor,light,.023,.058,-.926+i*.092,.193+i*.052,0,8,'x')
  blades(fan,titanium,-3.29,.67,2.46,21,.36,-1)
  const fast=[],slow=[rotor]
  axial(compressor,steel,-3.52,3.02,.158)
  axial(compressor,blue,-3.59,-2.97,.61,.71)
  shell(compressor,steel,[[-3.13,1.42],[-2.41,1.41],[-1.15,1.22],[-.38,1.14]],.102)
  axial(compressor,dark,-3.04,-.31,.60,.766)
  for(let i=0;i<5;i++){
    const x=-2.82+i*.507,tip=1.278-.066*i
    const stage=blades(compressor,i%2?light:vane,x,.58+.036*i,tip,21,.286,1)
    const radius=.668+i*.039
    axial(stage,blue,-.113,.113,radius)
    hoop(stage,teal,-.106,radius,.024)
    fast.push(stage)
    blades(compressor,steel,x+.25,radius,tip,18,.166,-1,false,true)
  }

  shell(combustor,dark,[[-.39,1.13],[.02,1.29],[.70,1.28],[1.18,1.11]],.119)
  axial(combustor,copper,-.36,1.17,.394)
  const flames=[]
  // Open the near-side liners to show the hot gas, represented in orange.
  circle(10,.79,(y,z,a)=>{
    const can=group(combustor,null,0,y,z)
    axial(can,steel,-.432,-.176,.178,.212,20)
    axial(can,brass,-.226,-.091,.227,.234,20)
    shell(can,hot,[[-.1,.233],[.52,.245],[1.16,.196]],.041,z>-.1)
    const flameCore=group(can)
    axial(flameCore,flame,-.082,.33,.082,.185,12)
    axial(flameCore,flame,.33,.949,.185,.105,12)
    axial(flameCore,yellow,.54,1.151,.137,.061,12)
    flames.push(flameCore)
    hoop(can,brass,.929,.205,.024)
  })
  shell(turbine,hot,[[1.17,1.122],[1.72,1.16],[2.96,1.38]],.11)
  axial(turbine,dark,1.17,3.06,.598,.475)
  for(let i=0;i<3;i++){
    const x=1.43+i*.565,h=1.005+i*.091
    const stage=blades(turbine,i===0?copper:brass,x,.485,h,19,.342,-1)
    axial(stage,i===0?hot:steel,-.132,.132,.64-i*.043)
    hoop(stage,brass,.105,.611-i*.043,.038)
    blades(turbine,titanium,x+.27,.55-i*.043,h,16,.205,1,false,true)
    ;(i?slow:fast).push(stage)
  }
  shell(nozzle,steel,[[2.96,1.378],[3.37,1.33],[4.28,1.041]],.097)
  shell(nozzle,dark,[[4.26,1.058],[4.54,.957]],.072)
  hoop(nozzle,dark,3.02,1.331,.061)
  hoop(nozzle,alloy,4.52,.918,.041)
  axial(nozzle,ink,2.99,3.32,.475,.544)
  axial(nozzle,titanium,3.32,4.89,.544,.096)
  axial(nozzle,steel,4.89,5.08,.096,.015)
  for(let i=0;i<5;i++){
    const angle=tau*(i+.18)/5
    bar(nozzle,steel,.055,[3.18,.50*Math.cos(angle),.50*Math.sin(angle)],[3.29,1.269*Math.cos(angle),1.269*Math.sin(angle)],8)
  }

  // Light streaks identify bypass and exhaust flows.
  const streams=[]
  for(let i=0;i<6;i++){
    const streak=group(root)
    const a=.75+i*.948
    const cold=mesh(streak,teal,new T.SphereGeometry(.041,8,5))
    cold.scale.x=8
    const hot=mesh(root,yellow,new T.SphereGeometry(.025,8,5))
    hot.scale.x=10
    streams.push({streak,a,hot})
  }
  function update(t=0){
    for(const stage of slow)stage.rotation.x=1.02*t
    for(const stage of fast)stage.rotation.x=1.88*t
    flames.forEach((f,i)=>f.scale.x=.93+.084*Math.sin(12*t+3*i))
    streams.forEach(({streak,a,hot},i)=>{
      const u=(.42*t+i*.382)%1,v=(.86*t+i*.618)%1
      const r=1.94-.48*u
      streak.position.set(-3.16+7.29*u,r*Math.cos(a),r*Math.sin(a))
      streak.scale.x=.17+.85*Math.sin(Math.PI*u)
      hot.position.set(3.30+2.36*v,.739*Math.cos(a),.739*Math.sin(a))
      hot.scale.y=hot.scale.z=.16+.97*Math.sin(Math.PI*v)
    })
  }
  function view(id,aspect=1){
    switch(id){
      case 'fan': return {center:[-4.08,0,0],span:6.51,yaw:-1.38,pitch:.15}
      case 'compressor': return {center:[-1.8,0,.68],span:3.51,yaw:.19,pitch:.23}
      case 'combustor':return {center:[.41,0,.67],span:2.98,yaw:-.08,pitch:.11}
      case 'turbine':return {center:[2.04,0,.79],span:3.04,yaw:.14,pitch:.14}
      case 'nozzle':return {center:[4,0,0],span:3.76,yaw:.91,pitch:.35}
      default:return {center:[-.39,0,0],span:Math.max(7.65,11.91/Math.max(1,aspect)),yaw:-.68,pitch:.28}
    }
  }
  update()
  return {root,targets:{fan,compressor,combustor,turbine,nozzle},update,view}
}
const titanium=paint(0x74879b,.57,.29),alloy=paint(0xe4edff,.63,.28)
