import * as T from '../lib/three.module.min.js'
import {exhibit} from '../lib/exhibit.js'
import {group,mesh,box,cyl,bar,bead,paint,steel,dark,charcoal,light,brass,copper} from '../gears/parts.js'
import {path} from '../lib/forms.js'

export function create(){
  const w=exhibit([0,.938,0,4.58,7.25,.338,.186])
  const a=w.detail('tank',[.89,-1.886,1.276],[0,-1.793,0,4.256,2.886,.758,.553])
  const b=w.detail('wick',[0,-.666,.13],[0,-.417,0,2.911,2.674,-.318,.279])
  const g=w.detail('globe',[-1.213,.42,0],[0,.564,0,4.745,4.648,-.77,.244])
  const red=paint(0xc23726,.22),wine=paint(0x7c1a24)
  function turn(p,m,r,y,h,end=r){
    return cyl(p,m,r,h,0,y,0,52,'y',end)
  }
  turn(a,wine,1.801,-2.426,.21)
  turn(a,red,1.757,-2.063,.573,1.678)
  turn(a,red,1.678,-1.562,.438,.996)
  cyl(a,brass,.274,.27,1.018,-1.441,.906,12,'y')
  turn(b,dark,1.21,-1.286,.147)
  turn(b,brass,.701,-1.027,.387,.36)
  turn(b,copper,.328,-.776,.183)
  box(b,charcoal,.354,.3,.083,0,-.649,0)
  const flame=group(b,null,0,-.561,0)
  bead(flame,paint(0xff8400,0),.348,0,.556,0,24).scale.y=1.822
  cyl(flame,paint(0xff9427,0),.314,1.045,0,1.133,0,28,'y',.017)
  bead(flame,paint(0xffee93,0),.212,0,.376,.181,24).scale.y=1.928
  const glass=paint(0x5097ac,.01)
  glass.side=T.DoubleSide
  const contour=[[1.076,-1.223],[1.316,-.862],[1.43,-.39],[1.399,.224],[1.062,1.777]]
  mesh(g,glass,new T.LatheGeometry(contour.map(([r,y])=>new T.Vector2(r,y)),42,Math.PI/2,Math.PI))
  for(let j of [-1,1]){
    for(let i=1;i<contour.length;i++){
      const [r,y]=contour[i],[q,z]=contour[i-1]
      bar(g,light,.036,[r*j,y,0],[q*j,z,0])
    }
    path(g,red,u=>[j*(1.51+.459*Math.sin(Math.PI*u)),4.067*u-1.57,0],.179,31)
    bar(g,red,.178,[1.533*j,2.44,0],[.725*j,2.44,0])
    cyl(g,brass,.193,.411,j*1.715,1.936,0)
  }
  path(g,steel,u=>[1.718*Math.cos(Math.PI*u),1.96+2.455*Math.sin(Math.PI*u),0],.059,55)
  turn(g,wine,1.343,1.871,.289,.93)
  turn(g,dark,.887,2.328,.682)
  for(let i=0;i<3;i++)turn(g,red,1.036,2.16+i*.193,.142,.891)
  turn(g,red,1.155,2.807,.346,.332)
  turn(g,brass,.256,3.03,.148)
  w.motion.push(t=>{
    flame.rotation.z=.112*Math.sin(3.779*t)+.057*Math.cos(6.628*t)
    flame.scale.y=.946+.084*Math.sin(7.39*t)
  })
  w.update(0)
  return w
}
