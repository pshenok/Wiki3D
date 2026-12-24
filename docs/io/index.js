import {globe} from '../jupiter/index.js'
import * as T from '../lib/three.module.min.js'
import {exhibit} from '../lib/exhibit.js'
import {paint,group,mesh,cyl,bead,trim,circle,light,dark,brass,copper} from '../gears/parts.js'
export function create(){
  const w=exhibit([0,.47,0,4.67,5.64,.39,.32])
  const land=w.detail('plains',[-1.04,-.39,1.57],[0,0,0,4.34,4.34,-.61,-.21])
  const crater=w.detail('vent',[.81,.3,1.82],[.81,.3,1.82,2.29,2.14,.19,.51])
  const spray=w.detail('plume',[0,2.54,0],[0,2.41,0,2.97,2.33,.75,.05])
  const {sin,cos}=Math
  globe(land,1.94,(x,y,z)=>{
    const n=cos(x*24+sin(y*22)+z*19)+sin(y*18+cos(z*32))+sin(x*53+y*69+sin(z*42))
    const c=new T.Color(0xeb8b32).lerp(new T.Color(0xffeda0),.52+n*.146)
    if(n< -1.7)c.multiplyScalar(.21)
    if(n>2.1)c.lerp(new T.Color(0xf8fcfc),.84)
    return [c,.006*n]
  },146)
  const field=group(crater)
  field.rotation.order='YXZ'
  field.rotation.set(-.175,.466,0)
  cyl(field,copper,.479,.076,0,0,1.912)
  cyl(field,dark,.36,.072,0,0,1.941)
  const lava=paint(0xff4121,.06)
  trim(field,lava,.281,.039,0,0,1.97)
  circle(7,.66,(x,y,a,i)=>{
    const path=new T.CatmullRomCurve3(Array.from({length:15},(_,j)=>{
      const u=(j+2)/16,r=u*(.94+.26*sin(i)),q=a+.19*sin(8*u+i)
      return new T.Vector3(r*cos(q),r*sin(q),Math.sqrt(1.951**2-r*r))
    }))
    mesh(field,dark,new T.TubeGeometry(path,26,.045,6))
  })
  cyl(spray,dark,.257,.136,0,1.951,0,24,'y')
  cyl(spray,copper,.176,.071,0,2.028,0,24,'y')
  for(let i=0;i<155;i++){
    const grain=bead(spray,i%4?light:brass,.025+i%3*.009,0,0,0,8)
    const a=i*2.4
    w.motion.push(t=>{
      const u=(t*.45+.6127*i)%1,r=u*(.91+.27*cos(35*i))
      grain.position.set(r*cos(a),2+u*(1-u)*(3.63+sin(i)*.52)-u*u*(2.06-Math.sqrt(1.94**2-(.91+.27*cos(35*i))**2)),r*sin(a))
    })
  }
  return w
}
