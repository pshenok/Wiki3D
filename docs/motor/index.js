import * as T from '../lib/three.module.min.js'
import {group,mesh,box,bar,cyl,trim,paint,plate,steel,light,dark,charcoal,brass,copper} from '../gears/parts.js'

const red=paint(0xef3d51,.22),blue=paint(0x3286eb,.22),wire=paint(0xff873e,.54,.27)
const bearing=paint(0x657e9b,.55)
function segment(p,m,inside,outside,a,b,d,z){
  const shape=new T.Shape()
  shape.absarc(0,0,outside,a,b,false)
  shape.absarc(0,0,inside,b,a,true)
  shape.closePath()
  return plate(p,m,shape,d,0,0,z,.017)
}
function path(p,m,tube,curve,n){
  return mesh(p,m,new T.TubeGeometry(curve,n,tube,8,false))
}
function cable(p,m,r,points){
  const curve=new T.CatmullRomCurve3(points.map(x=>new T.Vector3(...x)))
  return path(p,m,r,curve,28)
}

export function create(){
  const root=new T.Group()
  const magnets=group(root,[-1.6,.62,1.02])
  const armature=group(root,[.9,0,1.12])
  const commutator=group(root,[.35,0,1.9])
  const brushes=group(root,[1.66,.01,1.92])
  const base=group(root,null,0,-2.22,0)

  box(base,dark,4.8,.28,5.88,0,0,.09)
  box(base,bearing,4.72,.08,5.78,0,.17,.09)
  for(const sign of [-1,1]){
    for(const z of [-2.53,2.71]){
      cyl(base,charcoal,.192,.11,sign*2.04,-.18,z,18,'y')
      cyl(base,steel,.12,.076,sign*2.04,.23,z,6,'y')
    }
    const a=sign>0?0:Math.PI
    const pole=sign>0?blue:red
    segment(magnets,pole,1.24,1.89,a-.97,a+.97,2.08,0)
    segment(magnets,dark,1.9,2.05,a-1.08,a+1.08,2.22,0)
    for(let k=0;k<5;k++)segment(magnets,bearing,2.02,2.11,a-.75,a+.75,.068,k*.395-.79)
    box(magnets,dark,.37,.68,1.72,sign*1.32,-1.7,0)
    // White N and S glyphs are solid inlays on the exposed pole faces.
    const glyph=sign<0?[[-.14,-.21],[-.14,.21],[.14,-.21],[.14,.21]]:
      [[.14,.19],[-.12,.19],[-.12,0],[.12,0],[.12,-.19],[-.14,-.19]]
    const letter=glyph.map(([x,y])=>[x+sign*1.55,y,1.07])
    for(let i=1;i<letter.length;i++)bar(magnets,light,.034,letter[i-1],letter[i],8)

    // Each carbon contact slides on one of two rotating copper arcs.
    box(brushes,charcoal,.48,.28,.46,sign*.654,0,1.86)
    box(brushes,brass,.55,.46,.63,sign*1.15,0,1.86)
    box(brushes,dark,.093,.49,.65,sign*1.12,0,1.86)
    box(brushes,bearing,.31,1.84,.43,sign*1.15,-1.1,1.86)
    box(brushes,dark,.65,.18,.68,sign*1.15,-1.93,1.86)
    cyl(brushes,steel,.117,.23,sign*1.54,0,1.86,18,'x')
    cyl(brushes,brass,.18,.09,sign*1.66,0,1.86,6,'x')
    cable(brushes,pole,.052,[[sign*1.68,0,1.86],[sign*2.08,-.17,1.86],
      [sign*2.01,-.76,2.04],[sign*1.83,-1.19,2.45],[sign*1.66,-1.84,2.51]])
    cyl(brushes,pole,.165,.23,sign*1.66,-1.9,2.51,24,'y')
    cyl(brushes,brass,.082,.106,sign*1.66,-1.74,2.51,18,'y')
    segment(commutator,copper,.27,.414,a-Math.PI/2+.055,a+Math.PI/2-.055,.76,1.86)
    cable(commutator,wire,.047,[[sign*.47,-sign*.51,1.29],[sign*.515,-sign*.43,1.4],[sign*.38,-sign*.05,1.52]])
  }
  // A single coil wound around a laminated core in the plane of the shaft.
  cyl(armature,steel,.18,6.06,0,0,-.14,40)
  box(armature,dark,1.52,.98,1.87,0,0,0)
  for(let k=0;k<7;k++)box(armature,bearing,1.14,1.35,.20,0,0,-.75+k*.25)
  const loop=new T.CurvePath()
  const corner=.31, hx=.935, hz=1.27
  const pt=(x,z)=>new T.Vector3(x,0,z)
  for(const s of [1,-1]){
    loop.add(new T.LineCurve3(pt(s*hx,-s*(hz-corner)),pt(s*hx,s*(hz-corner))))
    loop.add(new T.QuadraticBezierCurve3(pt(s*hx,s*(hz-corner)),pt(s*hx,s*hz),pt(s*(hx-corner),s*hz)))
    loop.add(new T.LineCurve3(pt(s*(hx-corner),s*hz),pt(-s*(hx-corner),s*hz)))
    loop.add(new T.QuadraticBezierCurve3(pt(-s*(hx-corner),s*hz),pt(-s*hx,s*hz),pt(-s*hx,s*(hz-corner))))
  }
  const turn=new T.TubeGeometry(loop,60,.052,8,true)
  for(let i=0;i<10;i++)mesh(armature,wire,turn,0,(i-4.5)*.113,0)
  cyl(commutator,charcoal,.294,.894,0,0,1.86)
  for(const z of [1.46,2.27])cyl(commutator,dark,.405,.042,0,0,z)
  cyl(armature,steel,.345,.21,0,0,-1.38)
  for(const z of [-2.10,2.52]){
    box(root,dark,.46,2,.24,0,-1.02,z)
    cyl(root,bearing,.424,.286,0,0,z)
    trim(root,steel,.35,.046,0,0,z+.14)
    cyl(root,charcoal,.265,.325,0,0,z)
  }
  // One white timing mark makes the direction of motion visible.
  cyl(armature,brass,.278,.32,0,0,-2.63)
  box(armature,light,.16,.12,.3,0,.25,-2.63)
  function update(t=0){
    const angle=.67+t*1.47
    commutator.rotation.z=armature.rotation.z=angle
    // Keep the labels on the near half of the rotor while it turns.
    armature.userData.anchor=[Math.sin(angle)>0?.933:-.933,0,.24]
    commutator.userData.anchor=[Math.sin(angle)*.414,Math.cos(angle)*.414,1.91]
  }
  function view(id){
    if(id==='armature')return {center:[0,0,0],span:4.6,yaw:.16,pitch:1.17}
    if(id==='commutator')return {center:[0,0,1.86],span:2.34,yaw:.15,pitch:1.23}
    if(id==='brushes')return {center:[.05,-.3,1.94],span:4.53,yaw:-.24,pitch:.68}
    if(id==='magnets')return {center:[0,0,0],span:5.54,yaw:.17,pitch:.27}
    return {center:[0,-.54,0],span:8.24,yaw:.44,pitch:.59}
  }
  update()
  return {root,targets:{magnets,armature,commutator,brushes},update,view}
}
