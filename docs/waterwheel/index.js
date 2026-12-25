import * as T from '../lib/three.module.min.js'
import {group,paint,box,cyl,bead,plate,trim,annulus,circle,steel,dark,brass} from '../gears/parts.js'

export function create(){
  const speed=.578
  const root=new T.Group(),oak=paint(0xa3582b,.053,.64),ash=paint(0xdd9347,.02,.61)
  const water=paint(0x188dc6,.19,.23),foam=paint(0x77e5ff,.04,.36),brown=paint(0x773c22,.132,.525)
  const flume=group(root,[-1.816,2.791,.38]),buckets=group(root,[1.874,.41,.708])
  const axle=group(root,[0,0,1.769]),rotor=group(buckets)
  box(root,water,8.85,.16,4.018,-.72,-2.508,0)
  for(let j=0;j<24;j++)box(root,foam,.49+.31*Math.sin(2*j),.018,.048,-4.491+(j*2.41)%7.82,-2.424,-1.79+(j*.885)%3.63)
  rotor.name='rotor'
  let frontRim,frontSupport
  for(const s of [-1,1]){
    const frame=group(root,null,0,-2.422,s*1.25)
    if(s>0)frontSupport=frame
    box(frame,oak,1.827,.223,.481,0,.111,0)
    box(frame,brown,.397,2.386,.362,0,1.193,0)
    for(const k of [-1,1])box(frame,ash,.216,1.891,.254,k*.416,.977,0).rotation.z=k*.385
    box(frame,dark,.667,.492,.462,0,2.41,0)
    cyl(frame,steel,.39,.461,0,2.418,0,28)
    box(flume,oak,4.48,.452,.139,-2.525,2.789,s*.527)
    for(let j=0;j<2;j++)box(flume,brown,.251,5.18,.213,-4.48+j*1.67,.096,s*.569)
    const face=group(rotor,null,0,0,s*.681)
    const edge=group(face)
    if(s>0)frontRim=edge
    annulus(edge,oak,1.641,2.2,.147)
    trim(edge,dark,2.159,.038,0,0,s*.081)
    trim(edge,ash,1.717,.044,0,0,s*.084)
    circle(8,.993,(x,y,a)=>{
      box(face,ash,1.568,.196,.191,x,y,0).rotation.z=a
      cyl(edge,dark,.071,.249,x*1.84,y*1.84,0,8)
    })
    cyl(face,brown,.492,.279)
    trim(face,brass,.38,.04,0,0,s*.154)
    if(s>0){
      cyl(face,dark,.139,.04,1.13,0,.114)
      cyl(face,brass,.1,.045,1.13,0,.128)
    }
  }
  cyl(axle,steel,.225,3.826)
  for(const s of [-1,1]){
    cyl(axle,dark,.311,.253,0,0,s*1.853)
    cyl(axle,brass,.127,.133,.132,0,s*1.964)
  }
  annulus(rotor,oak,1.63,1.724,1.244)
  const cells=[]
  // Outline one open pocket on the cut face. Its two sides follow the
  // dividers at this bucket angle and the next one, one twentieth turn away.
  let tracker
  circle(20,1.937,(x,y,a,i)=>{
    const b=group(rotor,null,x,y,0)
    b.rotation.z=a
    box(b,ash,.535,.087,1.29,0,-.248,0).rotation.z=-.303
    if(i===5){
      tracker=group(b,null,0,0,.722)
      tracker.name='trackedBucket'
      const red=new T.MeshBasicMaterial({color:0xed2030})
      const outline=new T.Shape()
      outline.moveTo(.28,-.397)
      for(const [u,v] of [[-.303,-.215],[-.303,.42],[.28,.43],[.28,.295],[-.176,.29],[-.176,-.115],[.28,-.26]])
        outline.lineTo(u,v)
      outline.closePath()
      plate(tracker,red,outline,.17,0,0,0,.008)
      const white=new T.MeshBasicMaterial({color:0xffffff})
      plate(tracker,white,outline,.045,0,0,.052,.012,.014)
    }
    const fill=box(b,water,.4,.445,1.19,0,.015,0)
    fill.name='bucketWater'
    cells.push([a,fill])
  })
  box(flume,brown,4.48,.125,1.064,-2.525,2.576,0)
  box(flume,water,4.48,.176,.932,-2.525,2.726,0)
  // The sheet leaves the channel horizontally and curves into the buckets.
  const lip=-.285,reach=.79
  const height=f=>2.814-.85*f*f
  const sheet=new T.Shape()
  sheet.moveTo(lip,height(0))
  for(let i=1;i<=24;i++)sheet.lineTo(lip+reach*i/24,height(i/24))
  for(let i=24;i>=0;i--)sheet.lineTo(lip+reach*i/24,height(i/24)-.176)
  plate(flume,water,sheet,.91,0,0,0,0)
  const streaks=Array.from({length:13},()=>box(flume,foam,.21,.018,.037,0,0,0))
  const drops=Array.from({length:15},()=>bead(buckets,water,.042,0,0,0,8))
  frontRim.name='frontRim'
  function update(t=0,id=''){
    rotor.rotation.z=axle.rotation.z=-t*speed
    tracker.visible=id==='buckets'
    frontRim.visible=!tracker.visible
    frontSupport.visible=!tracker.visible&&id!=='axle'
    for(const [a,cell] of cells){
      // Clockwise travel measured from the top. Fill under the lip, then
      // drain over several bucket positions before starting the return.
      const travel=T.MathUtils.euclideanModulo(Math.PI/2-a+t*speed,2*Math.PI)
      const fraction=T.MathUtils.smoothstep(travel,.025,.34)*(1-T.MathUtils.smoothstep(travel,2.04,2.78))
      cell.visible=fraction>0
      cell.scale.x=fraction
      cell.position.x=-.21+.2*fraction
    }
    streaks.forEach((mark,i)=>{
      const x=T.MathUtils.euclideanModulo(1.48*t+i*1.639,5.22)-4.75
      const f=Math.max(0,(x-lip)/reach)
      mark.position.set(x,height(f),((i*3)%7-3)*.12)
      mark.rotation.z=-Math.atan(1.7*f/reach)
      mark.scale.x=Math.min(1,(x+4.75)*9,(.47-x)*9)
    })
    drops.forEach((drop,i)=>{
      const f=T.MathUtils.euclideanModulo(t*2.12+i*.381,1)
      drop.position.set(1.77-.39*f,-1.27-.56*f-.65*f*f,(i%5-2)*.204)
      drop.rotation.z=-Math.atan(.39/(.56+1.3*f))
      drop.scale.y=1.22+1.4*f
    })
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[-.718,.204,0,10.685,.652,.324,1.36],
      flume:[-1.28,2.31,0,5.3,.66,.385,1.62],
      buckets:[.12,.23,0,6.6,.21,.12,1.08],
      axle:[0,0,1.182,3.46,.235,.12]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,interval:Math.PI/(4*speed),targets:{flume,buckets,axle},update,view}
}
