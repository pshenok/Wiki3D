import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,box,cyl,bar,bead,trim,annulus,circle,dark,brass} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),wall=group(root,[0.782,-0.337,2.889]),court=group(root,[0.049,-1.09,0.839]),gallery=group(root,[0,0.201,-1.896]),roof=group(root,[0.378,0.211,2.459])
  const stone=paint(0xdfb178,.112,.65),sand=paint(0xffda9f,.14,.641),brick=paint(0xb15d37,.117,.643),wood=paint(0x743620,.147,.53),cream=paint(0xffefcd,.091,.642),red=paint(0xc93937,.112,.521)

  const slate=paint(0x334257,.262),earth=paint(0xd49856,.092,.764),tile=paint(0x647283,.28)
  function ring(g,m,r1,r2,y,h){
    const row=group(g,null,0,y,0)
    row.rotation.x=-Math.PI/2
    annulus(row,m,r1,r2,h,0,.004)
  }
  cyl(court,stone,3.051,.183,0,-1.202,0,64,'y')
  for(const r of [.504,1.552,1.72])trim(court,brick,r,.024,0,-1.107,0,48).rotation.x=Math.PI/2
  box(court,sand,.423,.044,1.84,0,-1.093,1.421)
  ring(wall,earth,2.231,2.987,-.023,2.226)
  ring(wall,wood,2.934,3.014,-.974,.214)
  ring(wall,brick,2.943,3.012,1.037,.073)
  for(let j=0;j<3;j++){
    const y=-1.068+.717*j
    ring(gallery,wood,1.814,2.279,y,.075)
    ring(gallery,red,1.814,1.851,y+.223,.039)
  }
  circle(28,1,(x,z,a,i)=>{
    const outer=group(wall),inner=group(gallery)
    outer.rotation.y=inner.rotation.y=a
    box(inner,wood,.071,2.283,.076,0,-.027,1.869)
    for(let j=0;j<3;j++){
      const y=-.817+.717*j
      box(inner,wood,.191,.489,.072,.207,y,2.196)
      box(inner,cream,.111,.162,.085,.207,y+.067,2.166)
      if(j!==0){
        box(outer,wood,.194,.283,.051,0,y+.072,2.981)
        box(outer,dark,.141,.211,.059,0,y+.08,2.983)
      }
    }
    if(i%2===0)bead(inner,red,.093,0,.787,1.753,10)
  })
  box(wall,wood,.533,.709,.186,0,-.758,3.019)
  for(const s of [-1,1]){
    box(wall,red,.094,.748,.191,s*.298,-.753,3.048)
    bead(wall,brass,.039,s*.054,-.793,3.127)
  }
  box(wall,red,.839,.113,.371,0,-.378,3.068)
  box(wall,slate,.989,.088,.553,0,-.283,3.069)
  const profile=[[1.615,0],[2.461,.418],[3.247,-.031],[3.247,-.141],[2.461,.303],[1.615,-.111],[1.615,0]]
  slate.side=T.DoubleSide
  mesh(roof,slate,new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),84))
  trim(roof,tile,2.461,.051,0,.413,0,96).rotation.x=Math.PI/2
  circle(72,1,(x,z)=>{
    bar(roof,tile,.018,[x*2.461,.424,z*2.461],[x*3.247,-.021,z*3.247],6)
    bar(roof,tile,.018,[x*2.461,.424,z*2.461],[x*1.615,.012,z*1.615],6)
  })
  function update(t=0,focus=''){
    roof.visible=focus!=='court'&&focus!=='gallery'
    roof.position.y=1.223+.673*(1-Math.cos(.971*t))
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[0,0.374,0,7.901,0.432,0.667,1.121],
      wall:[0,-0.027,2.076,5.031,0.342,0.274,1.226],
      court:[0,-0.196,0,5.857,0.229,1.12],
      gallery:[0,-0.161,-1.571,3.266,0.087,0.654],
      roof:[0,1.441,0,7.77,0.573,0.494,1.343]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{wall,court,gallery,roof},update,view}
}
