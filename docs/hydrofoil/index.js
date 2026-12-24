import {exhibit} from '../lib/exhibit.js'
import {plate,bead,box,group,bar,paint,cyl,steel,light,dark,brass,teal,tau} from '../gears/parts.js'
import {surface,T} from '../lib/forms.js'
function profile(p,m,d,xy,z=0){
  const outline=new T.Shape(xy.map(([x,y])=>new T.Vector2(x,y)))
  return plate(p,m,outline,d,0,0,z,.012)
}
function propeller(parent,x,y,z,r,material,count=2){
  const hub=group(parent,null,x,y,z)
  cyl(hub,steel,.117*r,.21*r,0,0,0,24,'x')
  for(let i=0;i<count;i++){
    const blade=group(hub)
    blade.rotation.x=i*tau/count
    bead(blade,material,r*.53,0,.47*r,0).scale.set(.068,1,.174)
    box(blade,brass,.054*r,.062*r,.12*r,0,.94*r,0)
  }
  return hub
}
export function create(){
  const w=exhibit([0,-0.259,0,7.774,4.943,0.542,0.369])
  const glass=paint(0x193657),blue=paint(0x1fa1ec)
  const hull=w.detail('hull',[1.84,.137,.759],[.262,.431,0,7.44,3.98,.84,.639])
  const foil=w.detail('lift',[.593,-1.91,1.639],[.653,-1.51,0,6.349,4.33,1.107,.549])
  const drive=w.detail('motor',[-2.882,-1.84,0],[-2.624,-1.43,0,4.391,3.66,-.944,.252])
  // The transverse section narrows toward both the keel and the stem.
  function skin(material,bottom,top){
    const g=material.clone()
    g.side=T.DoubleSide
    surface(hull,g,(u,v)=>{
      const y=bottom+(top-bottom)*v
      return [-2.609+u*(5.831+.542*y),y+.171*u**4,
        (1.03-.81*y*y)*(1-u**5)]
    },40,5)
    surface(hull,g,(u,v)=>{
      const y=bottom+(top-bottom)*v
      return [-2.609+u*(5.831+.542*y),y+.171*u**4,
        -(1.03-.81*y*y)*(1-u**5)]
    },40,5)
  }
  skin(light,-.608,.164)
  skin(blue,.164,.364)
  for(const y of [-.608,.364])surface(hull,light,(u,v)=>[-2.609+u*(5.831+.542*y),y+.171*u**4,Math.sign(y)*(1-v*2)*(1.03-.81*y*y)*(1-u**5)],40,3)
  surface(hull,light,(u,v)=>{
    const y=-.608+.972*u
    return [-2.609,y,(1-v*2)*(1.03-.81*y*y)]
  },20,2)
  profile(hull,glass,1.432,[[-1.536,.365],[1.737,.365],[.608,1.281],[-1.141,1.281]])
  box(hull,light,2.25,.117,1.586,-.3,1.299,0)
  for(const s of [-1,1]){
    for(const x of [-.622,.361])box(hull,light,.076,.876,.046,x,.844,s*.721)
    bar(foil,dark,.099,[.48,-.541,.549*s],[.649,-1.899,.693*s])
  }
  bead(foil,blue,1,.627,-1.923,0,36).scale.set(.448,.097,2.759)
  for(const s of [-1,1])box(foil,brass,.213,.16,.099,.614,-1.876,s*2.669)
  box(drive,dark,.353,1.31,.149,-2.353,-1.178,0)
  bead(drive,teal,.624,-2.427,-1.84,0,28).scale.set(1,.32,.32)
  bead(drive,blue,1,-2.395,-1.575,0,32).scale.set(.251,.057,1.283)
  const prop=propeller(drive,-3.105,-1.84,0,.367,brass,3)
  w.motion.push(t=>prop.rotation.x=5.68*t)
  return w
}
