import {exhibit} from '../lib/exhibit.js'
import {tau,bead,cyl,bar,brass,copper,dark,charcoal,steel,group,box,mesh,trim,paint} from '../gears/parts.js'
import {T,path,surface} from '../lib/forms.js'
const {sin,cos,sqrt}=Math
const wood=paint(0x973c1c,.12,.4),amber=paint(0xce7732,.12,.4),skin=paint(0xffe2aa,.12,.4),red=paint(0xcf3441,.12,.4)
function bend(g,m,r,pts){const a=pts.map(p=>new T.Vector3(...p));return mesh(g,m,new T.TubeGeometry(new T.CatmullRomCurve3(a),48,r,14))}
export function create(){
  const w=exhibit([0,0.01,0,7.89,7.51,0.42,0.407])
  const platter=w.detail('platter',[-0.56,-1.22,0.11],[-0.56,-1.22,0.11,4.95,4.95,0.31,0.84])
  const needle=w.detail('needle',[1,-0.793,0.36],[1,-0.793,0.36,3.05,3.05,0.406,0.242])
  const horn=w.detail('horn',[-0.78,1.688,0.21],[-0.78,1.688,0.21,5.37,5.37,-0.32,0.34])
  box(platter,wood,4.67,1.09,4.174,0,-2.234,0)
  for(const y of [-1.663,-2.781])box(platter,amber,4.9,.144,4.381,0,y,0)
  for(const x of [-2.073,2.073])for(const z of [-1.817,1.817])cyl(platter,wood,.207,.214,x,-2.913,z,23,'y')
  for(const x of [-2.156,2.156])box(platter,brass,.139,.984,.073,x,-2.226,2.081)
  cyl(platter,brass,.132,.715,2.631,-2.1,.51,22,'x')
  bar(platter,steel,.08,[2.957,-2.1,.51],[2.957,-2.55,.83])
  cyl(platter,wood,.122,.461,3.145,-2.55,.83,22,'x')
  const disc=group(platter,null,-.423,-1.429,0)
  cyl(disc,steel,1.774,.23,0,0,0,60,'y')
  cyl(disc,charcoal,1.67,.082,0,.128,0,84,'y')
  cyl(disc,red,.455,.039,0,.171,0,44,'y')
  cyl(disc,brass,.056,.224,0,.237,0,24,'y')
  bead(disc,skin,.061,.244,.175,.163)
  const radius=u=>1.547-.906*u
  path(disc,dark,u=>[radius(u)*cos(tau*9*u),.172,-radius(u)*sin(tau*9*u)],.018,432)
  // A rigid arm meets the spiral at the intersection of two circles.
  const arm=group(needle,null,1.427,-.767,-1.25)
  const length=1.87,d=sqrt(1.85**2+1.25**2)
  cyl(needle,steel,.203,.902,1.427,-1.138,-1.25,28,'y')
  bar(arm,steel,.105,[0,0,0],[length,0,0])
  cyl(arm,brass,.351,.202,length,0,0,36)
  cyl(arm,steel,.273,.215,length,0,0,36)
  bar(arm,brass,.043,[length,0,0],[length,-.49,0])
  w.motion.push(t=>{
    const u=t%27/27,r=radius(u),a=Math.atan2(-1.25,1.85)+Math.acos((r*r+d*d-length*length)/(2*r*d))
    const x=r*cos(a),z=r*sin(a)
    arm.rotation.y=-Math.atan2(z+1.25,x-1.85)
    disc.rotation.y=-9*tau*u-a
    needle.userData.anchor=[x-.423,-.767,z]
  })
  bend(horn,brass,.181,[[1.427,-.81,-1.25],[1.427,.54,-1.25],[1.196,.847,-1.25],[.63,1.032,-1.174]])
  const flare=group(horn,null,.65,1.026,-1.176)
  flare.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(-.735,.382,.574).normalize())
  const m=paint(0xe99524)
  m.side=T.DoubleSide
  surface(flare,m,(u,v)=>{
    const r=.183+1.524*v**2.5
    return [r*cos(tau*u),r*sin(tau*u),2.61*v]
  },60,24)
  trim(flare,brass,1.707,.058,0,0,2.61)
  for(let j=0;j<12;j++){
    const a=tau*j/12
    path(flare,copper,u=>[(.186+1.524*u**2.5)*cos(a),(.186+1.524*u**2.5)*sin(a),2.61*u],.025,23)
  }
  return w
}
