import * as T from '../lib/three.module.min.js'
import {exhibit} from '../lib/exhibit.js'
import {paint,cyl,box,bar,plate,bead,trim,light,charcoal} from '../gears/parts.js'
import {stringMotion} from '../lib/string-motion.js'

export function create(){
  const w=exhibit([0,.84,0,3.52,7.96,-.38,.24])
  const body=w.detail('body',[.728,-.82,.27],[0,-.81,0,3.67,4.94,.05,.03])
  const bridge=w.detail('bridge',[0,-1.05,.53],[0,-1.05,.46,1.17,.83,.23,-1.18])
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
  }
  // A narrow rib joins the plates. The two slots cut through only the top.
  const outline=shape.getPoints(24)
  function inset(scale){
    return outline.map(p=>new T.Vector2(p.x*scale,(p.y+.81)*scale-.81))
  }
  const ribs=shape.clone()
  ribs.holes.push(new T.Path(inset(.963)))
  const border=new T.Shape(inset(.969))
  border.holes.push(new T.Path(inset(.954)))
  plate(body,paint(0x743018),border,.004,0,0,.276,0)
  plate(body,cherry,ribs,.41,0,0,0,0)
  plate(body,amber,shape,.07,0,0,-.24,.009)
  plate(body,paint(0x39211f),shape,.004,0,0,-.204,0)
  for(const d of [-1,1]){
    const f=new T.Path()
    f.moveTo(d*.546,-.235)
    f.bezierCurveTo(d*.36,-.16,d*.55,.042,d*.628,-.167)
    f.bezierCurveTo(d*.705,-.365,d*.552,-.746,d*.588,-1.015)
    f.lineTo(d*.69,-1.05)
    f.lineTo(d*.599,-1.077)
    f.bezierCurveTo(d*.622,-1.32,d*.86,-1.506,d*.772,-1.636)
    f.bezierCurveTo(d*.682,-1.744,d*.525,-1.54,d*.704,-1.524)
    f.bezierCurveTo(d*.742,-1.425,d*.525,-1.237,d*.51,-1.081)
    f.lineTo(d*.434,-1.05)
    f.lineTo(d*.504,-1.016)
    f.bezierCurveTo(d*.478,-.77,d*.658,-.324,d*.546,-.235)
    shape.holes.push(f)
  }
  plate(body,amber,shape,.07,0,0,.24,0).name='soundboard'
  // A curved crown supports four strings at different heights.
  const crown=x=>.674-.64*x*x
  const arch=new T.Shape()
  arch.moveTo(-.31,.275)
  arch.lineTo(-.16,.275)
  arch.bezierCurveTo(-.165,.474,.165,.474,.16,.275)
  arch.lineTo(.31,.275)
  arch.lineTo(.31,.321)
  arch.bezierCurveTo(.148,.32,.22,.537,.33,.51)
  for(let i=25;i>=-25;i--)arch.lineTo(i*.013,crown(i*.013))
  arch.bezierCurveTo(-.22,.537,-.148,.32,-.31,.321)
  arch.closePath()
  for(const d of [-1,1]){
    const eye=new T.Path()
    eye.absellipse(d*.161,.515,.052,.04,0,Math.PI*2,true)
    arch.holes.push(eye)
  }
  const heart=new T.Path()
  heart.moveTo(0,.467)
  heart.bezierCurveTo(-.139,.55,-.035,.61,0,.555)
  heart.bezierCurveTo(.035,.61,.139,.55,0,.467)
  arch.holes.push(heart)
  const wood=plate(bridge,maple,arch,.077,0,-1.05,0,0)
  wood.geometry.translate(0,0,-.077/2)
  wood.position.z=0
  wood.rotation.x=Math.PI/2
  wood.name='arch'
  box(strings,cherry,.342,2.36,.32,0,2.38,.15)
  for(const d of [-1,1])box(strings,cherry,.05,.83,.32,d*.155,3.955,.15)
  box(strings,cherry,.342,.83,.06,0,3.955,.017)
  box(strings,charcoal,.446,3.72,.112,0,1.66,.382)
  box(strings,charcoal,.39,.055,.046,0,3.55,.441).name='nut'
  const tail=new T.Shape()
  tail.moveTo(-.25,-2.16)
  tail.quadraticCurveTo(0,-2.09,.25,-2.16)
  tail.quadraticCurveTo(.117,-2.46,.1,-2.82)
  tail.lineTo(-.1,-2.82)
  tail.quadraticCurveTo(-.117,-2.46,-.25,-2.16)
  plate(strings,charcoal,tail,.115,0,0,.334,.008)
  for(const d of [-1,1])bar(strings,charcoal,.021,[d*.062,-2.8,.34],[d*.038,-3,.24])
  w.interval=.4
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.13
    const start=[x,-1.05,crown(x)+.012],end=[x*.65,3.55,.476]
    cyl(strings,light,.027,.032,x,-2.215,.395,12)
    bar(strings,light,.012,[x,-2.215,.402],start)
    if(i===0)w.motion.push(stringMotion(strings,start,end,w.interval,-1.8))
    else bar(strings,light,.012,start,end)
    const d=i%2?1:-1,y=3.65+i*.22
    cyl(strings,charcoal,.061,.563,d*.106,y,.16,16,'x')
    bead(strings,charcoal,.132,d*.414,y,.16).scale.z=1.42
    bar(strings,light,.013,end,[x*.5,y,.207])
  }
  for(const d of [-1,1]){
    cyl(strings,amber,.266,.22,d*.104,4.57,.18,32,'x')
    trim(strings,cherry,.174,.051,d*.217,4.57,.18).rotation.y=Math.PI/2
  }
  const {view,update}=w
  w.update=(t=0,id='',aspect=1)=>{
    w.root.rotation.z=id==='strings'&&aspect>1?-Math.PI/2:0
    update(t,id)
  }
  w.view=(id,aspect=1)=>{
    if(id!=='strings')return view(id,aspect)
    const horizontal=aspect>1
    const center=horizontal?[.91,.46,.45]:[-.46,.91,.45]
    const span=horizontal?Math.max(4.45,8.96/aspect):Math.max(4.45,8.96*aspect)
    return {center,span,yaw:0,pitch:0}
  }
  w.update()
  return w
}
