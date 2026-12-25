import {exhibit} from '../lib/exhibit.js'
import {paint,group,mesh,box,cyl,annulus,circle,steel,light,dark,charcoal,teal,brass,copper} from '../gears/parts.js'
import {scene} from '../lib/organics.js'
import {T} from '../lib/forms.js'
const {cos,sqrt,PI}=Math

// A split pipe connection with a circular bolt pattern. Its axis is X.
export function flange(parent,x,r,mat){
  const side=group(parent,null,x,0,0)
  side.rotation.y=PI/2
  // Only the steel liner forms the bore. Overlapping inner faces flicker.
  annulus(side,mat,r+.093,r+.39,.205)
  annulus(side,steel,r,r+.093,.32)
  // Batch only the indexed fasteners. Keep the extruded rings separate.
  const bolts=group(side)
  bolts.name='bolts'
  circle(8,r+.238,(a,b)=>{
    cyl(bolts,steel,.081,.298,a,b,0,6)
    cyl(bolts,charcoal,.035,.309,a,b,0,6)
  },PI/8)
  scene().batch(bolts)
  return side
}
export function create(){
  const w=exhibit([0,.551,0,5.02,4.13,.584,.322])
  // Four steps from fully closed to fully open, then four back again.
  const rate=1.19
  w.interval=PI/(4*rate)
  const shell=w.detail('seats',[-1.37,.52,.23],[-1.37,0,0,3.09,2.69,.47,.303])
  const ball=w.detail('bore',[0,.688,.73],[0,.46,-.18,3.65,3.48,PI/2,0])
  const arm=w.detail('lever',[.63,2.02,.04],[0,.8,-.38,5.12,3.96,0,1.16])
  const blue=paint(0x2479a1)
  for(const s of [-1,1]){
    flange(shell,2.04*s,.65,blue)
    const neck=group(shell,null,1.492*s,0,0)
    neck.rotation.y=PI/2
    annulus(neck,blue,.65,.81,.963)
    annulus(neck,charcoal,.65,.792,.153,-s*.525)
    annulus(neck,light,.65,.709,.104,-s*.582)
  }
  // The sphere is a band capped by a cylindrical bore.
  const r=1.11,h=.65,edge=sqrt(r*r-h*h)
  const pts=[]
  for(let i=0;i<=28;i++){
    const y=edge*(i/14-1)
    pts.push(new T.Vector2(sqrt(r*r-y*y),y))
  }
  const lathe=new T.LatheGeometry(pts,64)
  mesh(ball,brass,lathe).rotation.z=PI/2
  const lining=new T.CylinderGeometry(h,h,edge*2,48,1,true)
  const wall=copper.clone()
  wall.side=T.DoubleSide
  mesh(ball,wall,lining).rotation.z=PI/2
  cyl(arm,steel,.144,.966,0,1.48,0,24,'y')
  cyl(arm,dark,.277,.272,0,1.37,0,28,'y')
  box(arm,steel,1.981,.151,.264,.776,1.885,0)
  box(arm,teal,1.38,.221,.329,1.354,1.892,0)
  cyl(arm,brass,.139,.142,0,2,0,6,'y')
  w.motion.push(t=>{ball.rotation.y=arm.rotation.y=PI/4*(1+cos(rate*t))})
  return w
}
