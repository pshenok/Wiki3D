import * as T from '../lib/three.module.min.js'
import {exhibit} from '../lib/exhibit.js'
import {group,mesh,paint,cyl,bar,bead,trim,light,charcoal,teal} from '../gears/parts.js'
import {path} from '../lib/forms.js'

export function create(){
  const w=exhibit([0,.21,0,8.65,5.2,.49,.646])
  const hull=w.detail('hull',[1.88,-.22,.551],[1.72,0,0,5.3,2.6,.72,-.29])
  const cockpit=w.detail('cockpit',[-.52,.27,.44],[-.72,0,0,2.87,2.37,-.36,1.167])
  const paddle=w.detail('paddle',[1.06,.78,1.81],[.811,.65,1.53,3.96,3.81,.88,.427])
  const wood=paint(0xa85321,.172),hide=paint(0xe5ab65,.087)
  const beam=u=>.827*(1-Math.pow(u,2))
  const y=u=>.089+.41*Math.pow(u,4)
  for(let i=0;i<64;i++){
    const u=i/32-1,v=u+1/32
    const ring=t=>[[0,y(t)],[-beam(t),y(t)],[-.69*beam(t),y(t)-.661*beam(t)],[.69*beam(t),y(t)-.661*beam(t)],[beam(t),y(t)]]
    const a=ring(u),b=ring(v)
    for(let j=0;j<5;j++){
      const k=(j+1)%5
      const vertices=[[u,a[j]],[u,a[k]],[v,b[k]],[v,b[j]]].map(([t,[z,h]])=>new T.Vector3(t*4.47,h,z))
      const geom=new T.BufferGeometry().setFromPoints(vertices)
      geom.setIndex([0,1,2,0,2,3]);geom.computeVertexNormals()
      hide.side=T.DoubleSide
      mesh(hull,hide,geom)
    }
  }
  for(const s of [-1,1]){
    path(hull,wood,t=>{const u=2*t-1;return [4.47*u,y(u),s*beam(u)]},.042,48)
    for(const x of [1.41,1.79,2.14,2.48]){
      const u=s*x/4.47
      bar(hull,teal,.034,[s*x,y(u)+.03,-beam(u)],[s*x,y(u)+.03,beam(u)])
    }
    bar(hull,light,.061,[s*4.47,y(1),0],[s*4.088,y(.915),0])
  }
  cyl(cockpit,charcoal,.473,.115,-.45,.148,0,48,'y').scale.x=1.397
  trim(cockpit,wood,.491,.079,-.45,.229,0).scale.x=1.39
  cockpit.children[1].rotation.x=Math.PI/2
  const shaft=group(paddle,null,.35,.801,0)
  shaft.rotation.y=.421
  cyl(shaft,wood,.058,4.626,0,0,0)
  for(const d of [-1,1]){
    const blade=bead(shaft,light,1,0,0,d*2.212,24)
    blade.scale.set(.187,.047,.758)
    cyl(shaft,teal,.077,.143,0,0,d*1.511)
  }
  w.motion.push(t=>{shaft.rotation.x=.284*Math.sin(t);shaft.rotation.y=.42+.136*Math.cos(t)})
  return w
}
