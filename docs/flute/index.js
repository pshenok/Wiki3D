import {exhibit} from '../lib/exhibit.js'
import {bead,cyl,bar,brass,dark,charcoal,light,steel,mesh,trim} from '../gears/parts.js'
import {T} from '../lib/forms.js'
function oval(g,m,x,y,z,a,b,c){const p=bead(g,m,1,x,y,z,32);p.scale.set(a,b,c);return p}
function bend(g,m,r,pts){const a=pts.map(p=>new T.Vector3(...p));return mesh(g,m,new T.TubeGeometry(new T.CatmullRomCurve3(a),48,r,14))}
export function create(){
  const w=exhibit([0,0,0,9,3.58,0.19,0.56])
  const head=w.detail('head',[-1.71,0.59,0.145],[-1.71,0.59,0.145,2.58,2.58,0.33,0.32])
  const crook=w.detail('crook',[-3.11,0.03,0],[-3.11,0.03,0,3.27,3.27,0.33,0.32])
  const pads=w.detail('pads',[1.46,-0.411,0.189],[1.46,-0.411,0.189,5.35,3.33,0.25,0.51])
  cyl(head,steel,.202,2.82,-1.59,.61,0,32,'x')
  oval(head,light,-1.226,.653,.198,.394,.225,.07)
  oval(head,charcoal,-1.226,.672,.252,.176,.104,.041)
  bend(crook,steel,.203,[[-3,.61,0],[-3.397,.472,0],[-3.624,.05,0],[-3.38,-.39,0],[-3,-.51,0]])
  for(const y of [-.51,.61])cyl(crook,brass,.239,.18,-2.93,y,0,32,'x')
  cyl(pads,steel,.202,6.71,.357,-.51,0,40,'x')
  cyl(pads,dark,.159,.02,3.723,-.51,0,32,'x')
  for(let j=0;j<14;j++){
    const x=-2.42+j*.424
    bar(pads,steel,.057,[x,-.51,.19],[x,-.133,.181])
    cyl(pads,steel,.185,.132,x,-.51,.231)
    cyl(pads,light,.148,.077,x,-.51,.318)
    trim(pads,brass,.128,.019,x,-.51,.35)
  }
  bar(pads,steel,.052,[-2.54,-.134,.176],[3.318,-.134,.176])
  return w
}
