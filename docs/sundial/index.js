import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,box,cyl,bar,bead,trim,plate,circle,light,brass,copper} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),tealBlue=paint(0x146476),brown=paint(0x793e26)
  const style=group(root,[0,.837,-.923]),shadow=group(root,[-1.36,.033,-1.72])
  const sun=group(root,[0,0,0])
  const lat=Math.PI/4,base=.881
  const hour=h=>Math.atan(Math.sin(lat)*Math.tan(h))
  for(const [r,height,y,m] of [[3.372,.251,-.415,brown],[3.305,.105,-.239,brass],[3.18,.208,-.113,tealBlue]])
    cyl(root,m,r,height,0,y,0,96,'y')
  for(const r of [3.073,2.715])trim(root,brass,r,.034,0,0,0,104).rotation.x=Math.PI/2
  for(let j=-20;j<=20;j++){
    const a=hour(j*Math.PI/48),major=j%4===0
    const mark=group(root,null,0,.011,base)
    mark.rotation.y=-a
    const dist=base*Math.cos(a)+Math.sqrt(3.047**2-base**2*Math.sin(a)**2)
    const length=major?2.311:.178
    box(mark,major?brass:light,major?.039:.018,.017,length,0,0,-dist+length/2)
    if(major)bead(mark,j===0?copper:brass,.071,0,.031,-dist+.137,12)
  }
  cyl(root,brass,.226,.127,0,.043,base,30,'y')
  const face=new T.Shape()
  face.moveTo(0,0);face.lineTo(1.36,0);face.lineTo(1.36,1.36);face.closePath()
  plate(style,brass,face,.061).rotation.y=Math.PI/2
  style.position.z=base
  bar(style,light,.039,[0,0,0],[0,1.36,-1.36])
  const shade=new T.BufferGeometry()
  const p=new T.Float32BufferAttribute([0,.038,base,0,.038,base-1.36,0,.038,base-2.72],3)
  shade.setAttribute('position',p)
  shade.computeVertexNormals()
  const m=new T.MeshBasicMaterial({color:0x0d1b2e,side:T.DoubleSide})
  mesh(shadow,m,shade).frustumCulled=false
  const ray=cyl(root,light,.014,1,0,0,0,9,'y')
  
  const at=h=>new T.Vector3(-4.563*Math.sin(h),1.36+4.563*Math.cos(h)*Math.cos(lat),base-1.36+4.563*Math.cos(h)*Math.sin(lat))
  for(let i=0;i<=56;i++)bead(root,light,.024,...at((i/56-.5)*2*Math.PI/3).toArray(),8)
  bead(sun,new T.MeshBasicMaterial({color:0xffbf3f}),.309,0,0,0,36)
  circle(12,.433,(x,y,a)=>box(sun,brass,.139,.047,.047,x,y,0).rotation.z=a)
  function update(t=0){
    const h=(t%10/10-.5)*2*Math.PI/3
    sun.position.copy(at(h))
    const sx=1.36*Math.tan(h)
    p.setX(2,sx);p.needsUpdate=true
    shadow.userData.anchor=[sx,.041,base-2.72]
    const point=new T.Vector3(sx,0,base-2.72)
    const v=at(h).sub(point)
    ray.position.copy(point).addScaledVector(v,.5)
    ray.scale.y=v.length()
    ray.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[0,1.813,.31,10.456,2.888,.636,1.215],
      sun:[sun.position.x,sun.position.y,sun.position.z,3.159,.416,.379],
      style:[0,.641,.251,3.827,1.965,.377],
      shadow:[0,0,-.15,7.594,3.142,1.236]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{sun,style,shadow},update,view}
}
