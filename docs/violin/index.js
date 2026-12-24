import * as T from '../lib/three.module.min.js'
import {exhibit} from '../lib/exhibit.js'
import {paint,cyl,box,bar,plate,bead,trim,light,charcoal} from '../gears/parts.js'
import {path} from '../lib/forms.js'

export function create(){
  const w=exhibit([0,.84,0,3.52,7.96,-.38,.24])
  const body=w.detail('body',[.728,-.82,.27],[0,-.81,0,3.26,4.65,.54,.12])
  const bridge=w.detail('bridge',[0,-1.05,.53],[0,-1.05,.4,1.74,1.19,.8,-.396])
  const strings=w.detail('strings',[0,1.96,.51],[0,2.39,.24,2.04,4,.61,.11])
  const cherry=paint(0xb3421b,.11),amber=paint(0xed7b27,.09),maple=paint(0xffcb86,.07)
  const shape=new T.Shape()
  shape.moveTo(0,-3)
  for(const d of [-1,1]){
    const curves=[
      [1.48,-3.05,1.81,-1.79,1.06,-1.28],[.77,-1.07,.69,-.34,.991,-.257],
      [1.32,.54,1.08,1.411,0,1.38]]
    if(d<0)for(const [a,b,c,e,f,g] of curves)shape.bezierCurveTo(-a,b,-c,e,-f,g)
    else {
      shape.bezierCurveTo(1.08,1.411,1.32,.54,.991,-.257)
      shape.bezierCurveTo(.69,-.34,.77,-1.07,1.06,-1.28)
      shape.bezierCurveTo(1.81,-1.79,1.48,-3.05,0,-3)
    }
    path(body,charcoal,t=>[d*(.641+.067*Math.sin(7*t)),.005-1.52*t,.278],.031)
    for(const t of [0,1])cyl(body,charcoal,.075,.024,d*(.641+.067*Math.sin(7*t)),.005-1.52*t,.278)
    bar(body,charcoal,.017,[d*.51,-1.05,.28],[d*.704,-1.019,.28])
    box(bridge,maple,.106,.088,.245,d*.233,-1.05,.396)
    box(bridge,maple,.192,.109,.049,d*.233,-1.05,.291)
  }
  plate(body,cherry,shape,.41)
  for(const d of [-1,1])plate(body,amber,shape,.071,0,0,d*.232,.04)
  box(bridge,maple,.665,.088,.084,0,-1.05,.545)
  box(strings,cherry,.342,3.04,.32,0,2.751,.15)
  box(strings,charcoal,.446,3.66,.112,0,1.63,.382)
  box(strings,charcoal,.347,.688,.115,0,-2.469,.334)
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.13
    bar(strings,light,.014,[x,-2.3,.402],[x,-1.05,.61])
    bar(strings,light,.014,[x,-1.05,.61],[x*.65,3.55,.455])
    const d=i%2?1:-1,y=3.65+i*.22
    cyl(strings,charcoal,.061,.563,d*.106,y,.16,16,'x')
    bead(strings,charcoal,.132,d*.414,y,.16).scale.z=1.42
    bar(strings,light,.013,[x*.65,3.55,.455],[x*.59,y,.167])
  }
  for(const d of [-1,1]){
    cyl(strings,amber,.266,.22,d*.104,4.57,.18,32,'x')
    trim(strings,cherry,.174,.051,d*.217,4.57,.18).rotation.y=Math.PI/2
  }
  return w
}
