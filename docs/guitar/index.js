import * as T from '../lib/three.module.min.js'
import {group,paint,box,cyl,bar,bead,trim,plate,steel,light,brass,teal} from '../gears/parts.js'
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
  box(root,light,.544,.079,.106,0,3.722,.518)
  for(let j=1;j<=18;j++){
    const y=3.722-6.4*(1-Math.pow(2,-j/12))
    box(root,steel,.514,.022,.032,0,y,.517)
    if([3,5,7,9,12,15,17].includes(j))cyl(root,light,.041,.021,0,y+.077,.519,12)
  }
  box(bridge,walnut,1.589,.359,.089,0,-2.739,.516)
  box(bridge,light,.799,.044,.058,0,-2.678,.567)
  const interval=Math.PI/(2*4.13)
  let vibrate
  for(let j=0;j<6;j++){
    const x=(j-2.5)*.091,z=.598
    const side=Math.sign(x),y=4.151+.317*Math.min(j,5-j)
    cyl(root,brass,.074,.291,.227*side,y,.413,16)
    bar(root,steel,.039,[.226*side,y,.313],[.488*side,y,.313])
    bead(root,light,.091,.494*side,y,.313,12).scale.y=1.359
    cyl(bridge,light,.035,.072,x*1.36,-2.827,.574,12)
    bar(strings,steel,.009,[.227*side,y,.563],[x,3.722,z])
    bar(strings,steel,.009,[1.36*x,-2.827,z],[1.36*x,-2.678,z])
    if(j!==4)bar(strings,steel,.014,[1.36*x,-2.678,z],[x,3.722,z],7)
    else vibrate=stringMotion(strings,[1.36*x,-2.678,z],[x,3.722,z],interval,-2.28)
  }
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
      bridge:[0,-2.722,.556,2.435,-.315,.556],
      top:[0,-2.191,0,5.441,.376,.113],
      hole:[0,-1.389,.46,2.351,.281,.092]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,interval,targets:{strings,bridge,top,hole},update,view}
}
