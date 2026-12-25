import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,box,cyl,bar,bead,trim,plate,steel,light,brass,teal} from '../gears/parts.js'
import {scene} from '../lib/organics.js'
import {stringMotion} from '../lib/string-motion.js'

export function create(){
  const root=new T.Group(),walnut=paint(0x5b3022,.041,.487),spruce=paint(0xf2b862,.061,.442),ebony=paint(0x392425)
  const top=group(root,[.908,-1.967,.419]),hole=group(root,[.571,-1.489,.443])
  const strings=group(root,[.128,.466,.599]),bridge=group(root,[0,-2.727,.551])
  const shape=new T.Shape()
  shape.moveTo(0,0)
  function side(s,reverse){
    const path=[[0,0],[1.23,-.022],[1.529,-.705],[1.213,-1.279],
      [1.016,-1.665],[.992,-1.951],[1.463,-2.485],
      [2.156,-3.393],[1.464,-4.355],[0,-4.36]]
    if(reverse)path.reverse()
    for(let j=1;j<path.length;j+=3)shape.bezierCurveTo(...path.slice(j,j+3).flatMap(([x,y])=>[x*s,y]))
  }
  side(1,false);side(-1,true)
  plate(root,ebony,shape,.044,0,0,-.398)
  const cavity=new T.Path()
  const outline=shape.getPoints(18).map(p=>new T.Vector2(p.x*.944,p.y*.945-.122))
  cavity.setFromPoints(outline)
  const rim=shape.clone()
  rim.holes.push(cavity)
  plate(root,walnut,rim,.813,0,0,0,.014)
  const opening=new T.Path()
  opening.absarc(0,-1.389,.506,0,Math.PI*2,true)
  shape.holes.push(opening)
  plate(top,spruce,shape,.074,0,0,.439,.006)
  for(let j=0;j<4;j++)trim(hole,[walnut,brass,teal,walnut][j],.526+j*.031,.018,0,-1.389,.489,66)
  box(root,walnut,.486,3.75,.284,0,1.848,.271)
  box(root,ebony,.515,4.276,.083,0,1.605,.474)
  box(root,walnut,.692,1.249,.287,0,4.372,.281)
  const {batch}=scene()
  const frets=group(root),tuners=group(root),fixed=group(strings),pins=group(bridge)
  const nut=3.722,saddle=-2.678,gauge=.012
  const saddleZ=.627,nutZ=.598
  box(root,light,.544,.079,.12,0,nut,nutZ-gauge-.06).name='nut'
  for(let j=1;j<=18;j++){
    const y=saddle+(nut-saddle)*2**(-j/12)
    box(frets,steel,.514,.022,.032,0,y,.517)
    if([3,5,7,9,12,15,17].includes(j))cyl(frets,light,.041,.021,0,y+.077,.519,12)
  }
  box(bridge,walnut,1.589,.359,.089,0,-2.739,.516)
  // The pale saddle has a rounded crown. The strings leave it at a
  // shallow tangent before dropping into the bridge beside the pins.
  box(bridge,light,.795,.042,.042,0,saddle,.573)
  cyl(bridge,light,.021,.799,0,saddle,saddleZ-gauge-.021,16,'x').name='saddle'
  const interval=Math.PI/(2*4.13)
  let vibrate
  for(let j=0;j<6;j++){
    const x=(j-2.5)*.091
    const side=Math.sign(x),y=4.151+.317*Math.min(j,5-j)
    cyl(tuners,brass,.074,.291,.227*side,y,.413,16)
    bar(tuners,steel,.039,[.226*side,y,.313],[.488*side,y,.313])
    bead(tuners,light,.091,.494*side,y,.313,12).scale.y=1.359
    const start=[1.36*x,saddle,saddleZ],end=[x,nut,nutZ]
    const pinY=-2.837
    cyl(pins,light,.034,.044,start[0],pinY,.566,12)
    bead(pins,light,.039,start[0],pinY,.586,12).scale.z=.64
    bar(fixed,steel,.009,[.227*side,y,.551],end)
    const tail=new T.QuadraticBezierCurve3(new T.Vector3(...start),
      new T.Vector3(start[0],saddle-.066,saddleZ),new T.Vector3(start[0],pinY+.032,.554))
    mesh(bridge,steel,new T.TubeGeometry(tail,6,gauge,6)).name='tail'
    if(j!==4)bar(fixed,steel,gauge,start,end,8)
    else vibrate=stringMotion(strings,start,end,interval,-2.28)
  }
  for(const parts of [frets,tuners,fixed,pins])batch(parts)
  function update(t=0,id='',aspect=1){
    root.rotation.z=id==='strings'&&aspect>1?-Math.PI/2:0
    vibrate(t,id)
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[0,.248,0,10.89,-.372,.156],
      // Keep both fixed ends and the full trace visible in either orientation.
      strings:aspect>1?[.32,.55,.6,Math.max(5.5,10.13/aspect),0,0]:
        [-.55,.32,.6,Math.max(5.5,10.13*aspect),0,0],
      bridge:[0,-2.73,.55,1.56,-.75,-.55],
      top:[0,-2.191,0,5.441,.376,.113],
      hole:[0,-1.389,.46,2.351,.281,.092]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,interval,targets:{strings,bridge,top,hole},update,view}
}
