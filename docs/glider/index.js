import * as T from '../lib/three.module.min.js'
import {exhibit} from '../lib/exhibit.js'
import {group,paint,cyl,box,bar,plate,bead,light,steel,charcoal} from '../gears/parts.js'

export function create(){
  const w=exhibit([0,.217,0,10.27,7.5,-.582,.66])
  const wings=w.detail('wings',[3,.24,.21],[2.716,.194,0,5.923,3.796,-.25,1.053])
  const pod=w.detail('pod',[0,.43,1.67],[0,.158,1.48,3.54,2.09,1.034,.411])
  const tail=w.detail('tail',[0,.727,-3.01],[0,.641,-3.07,3.257,2.462,2.56,.461])
  const orange=paint(0xff5422,.11),blue=paint(0x1473ac,.646)
  bead(pod,light,1,0,.02,1.004,36).scale.set(.342,.38,1.919)
  bead(pod,blue,1,0,.264,1.62,32).scale.set(.287,.282,.828)
  cyl(pod,light,.098,3.712,0,0,-1.36,36,'z',.295)
  cyl(pod,charcoal,.148,.122,0,-.34,.781,26,'x')
  const fin=new T.Shape()
  fin.moveTo(-.37,0);fin.lineTo(.477,0);fin.lineTo(-.028,1.269);fin.lineTo(-.367,1.269)
  plate(tail,light,fin,.106,0,0,-3.079).rotation.y=-Math.PI/2
  box(tail,orange,.123,1.198,.105,0,.617,-3.455)
  for(const s of [-1,1]){
    const g=group(wings)
    g.rotation.z=s*.059
    const shape=new T.Shape()
    shape.moveTo(0,-.742);shape.lineTo(0,.195);shape.lineTo(s*3.754,.105)
    shape.lineTo(s*5.582,-.139);shape.lineTo(s*5.582,-.415);shape.lineTo(s*3.754,-.503)
    plate(g,light,shape,.087,0,.126,.263,.021).rotation.x=-Math.PI/2
    box(g,orange,.347,.092,.318,5.533*s,.132,.543).rotation.z=.111*s
    bar(g,steel,.024,[s*2.788,.183,.17],[s*5.321,.183,.35])
    const outline=new T.Shape()
    outline.moveTo(0,0);outline.lineTo(s*1.283,.272);outline.lineTo(s*1.283,.517);outline.lineTo(0,.529)
    plate(tail,light,outline,.076,0,1.26,-2.926).rotation.x=-Math.PI/2
    box(tail,orange,.256,.085,.298,s*1.25,1.259,-3.331)
  }
  return w
}
