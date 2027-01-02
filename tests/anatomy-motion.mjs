import {circulation,cellVisible,chamberFocus,chamberLabel,chamberKey,chamberPulse,chamberCell,valveTip,bloodRoute,bloodPoint,oxygenated,oxygenOffset,oxygenArrow,oxygenDirection,carbonExchange,carbonLabelOffset,flowArrows} from '../docs/circulation.js'
import {Triangle,Vector3} from '../docs/lib/three.module.min.js'
import {onSeekLimit} from '../docs/lesson-slider.js'
import assert from 'node:assert/strict'
import {project,transform} from '../docs/renderer.js'
import {bileMotion,bilePoint} from '../docs/bile.js'
import {Ray} from '../docs/lib/three.module.min.js'
import {meshes} from '../docs/model.js'
import {bend,palmAt,closePalmLabel,wristSweep,wristMotion,wristScene} from '../docs/wrist.js'
import {knee as kneePivot,kneeAngleX,kneePull,kneePullLabel,kneeMotion,kneeScene} from '../docs/knee-motion.js'
import {absorptionVisibility,absorptionOffset,absorption,closeWaterDrop,chewing,chewingInset,stomachLabel,bowelLabel,mixLens,stomachMix,colonMix,throatDetail,swallowInset,foodSqueeze,digestion,foodPoint,foodLabel,foodFocus} from '../docs/digestion.js'
import {hip,heel as hipHeel,swing,socketView,hipMotion,hipScene} from '../docs/hip.js'
import {tipArc,tipTrail,landscapeLabel,gaugeOffset} from '../docs/hinge.js'
import {ankleSweep,ankleLabel,tilt,heelTrail,ankle,ankleScene,ankleMotion} from '../docs/ankle.js'

// Keep the normal distance when possible, then reserve the last 34 px
// for the angle. Never push the text over the bones to make it fit.
assert.equal(gaugeOffset(160,70),82)
assert.equal(gaugeOffset(100,70),66)
assert.equal(gaugeOffset(90,70),null)
assert.equal(gaugeOffset(-10,70),null)

// Labels at the narrowest tested landscape size must clear the tools.
const narrowKnee={w:320,h:267,mobile:true}
assert.equal(kneeAngleX(160,80,-1,1300,narrowKnee),236)
assert.equal(kneeAngleX(160,80,-1,3000,narrowKnee),null)
assert.equal(Math.round(kneeAngleX(160,80,1,1300,narrowKnee)),57)
assert.equal(kneeAngleX(160,80,1,1300,{...narrowKnee,compactLandscape:true}),82)
assert.equal(kneeAngleX(160,220,1,500,narrowKnee),null)
for(const side of [1,-1])assert.equal(kneeAngleX(150,83,side,315,{w:300,h:166,mobile:true}),150-side*56)
const kneecap=landscapeLabel(110,80,110,-1,61,250,272)
assert.ok(kneecap.tx>=69&&kneecap.ty>=60&&kneecap.ty<80)
assert.deepEqual(landscapeLabel(110,65,105,-1,34,250,272),{tx:86,ty:105})
assert.deepEqual(landscapeLabel(165,188,91,1,32,250,272),{tx:188,ty:91})
assert.equal(landscapeLabel(55,25,120,-1,61,250,272),null)
assert.equal(landscapeLabel(226,249,90,1,32,250,272),null)

const {lessonLinks,motionCaption,stepTarget,stepIndex,advanceMotion,cycleFrame,motionPercent,sharedPosition,sharedMotion,motionPosition}=await import('../docs/anatomy-motion.js')
for(const {steps} of [ankleMotion,wristMotion,kneeMotion]){
  for(const step of steps){
    if(step.at===.25||step.at===.75)assert.ok(step.bones)
    for(const guided of [true,false]){
      const original=guided?step.text:step.plain??step.text
      assert.equal(motionCaption(step,guided,true),original)
      const bones=motionCaption(step,guided,false)
      assert.equal(bones,step.bones??original)
      assert.doesNotMatch(bones,/muscles|hamstrings|quadriceps|calf|tendons/i)
    }
  }
}
// A native range cannot emit input when a key points past either end.
{
  const slider={},pauses=[]
  let key
  onSeekLimit(slider,value=>pauses.push([key,value]))
  for(const value of [0,50,100]){
    slider.valueAsNumber=value
    for(key of ['Home','End','PageUp','PageDown','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Tab']){
      slider.onkeydown({key,ctrlKey:true})
      slider.onkeydown({key})
    }
  }
  assert.deepEqual(pauses,[
    ['Home',0],['PageDown',0],['ArrowLeft',0],['ArrowDown',0],
    ['End',100],['PageUp',100],['ArrowRight',100],['ArrowUp',100]
  ])
}
for(let i=0;i<=100;i++){
  assert.equal(motionPercent(i/100),i)
  assert.equal(sharedPosition('#hands@'+i,'hands'),i)
  for(const [key,motion] of [['hands',wristMotion],['thigh',kneeMotion],['feet',ankleMotion],['shin',ankleMotion],['calf',ankleMotion]]){
    for(const guided of [true,false])for(const muscles of [true,false]){
      for(const mode of ['','steps','loop'])for(const slow of [true,false]){
        const {percent,suffix}=motionPosition(i,guided,muscles,mode,slow)
        const hash='#'+key+'@'+percent+suffix
        assert.deepEqual(sharedMotion(hash,key,motion),{percent:i,guided,muscles,mode,slow})
      }
    }
  }
}
assert.equal(sharedMotion('#hands@50-plain','hands',{}),null)
assert.equal(sharedMotion('#femur@50-bones','femur',hipMotion),null)
for(const suffix of ['-plain-bones','-bones-bones','-bones-plain-plain','-bones-','-slow-loop','-loop-steps','-steps-loop','-slow-slow','-steps-steps','-loop-plain']){
  assert.equal(sharedMotion('#hands@50'+suffix,'hands',wristMotion),null)
}
for(const hash of ['#hands','#feet@25','#hands@','#hands@-1','#hands@101','#hands@2.5','#hands@25@0','#hands@05','#hands@2x']){
  assert.equal(sharedPosition(hash,'hands'),null)
}
assert.equal(motionPercent(1-Number.EPSILON),99)
const {centre,wave,squeezeAt,squeezeLayout,swallowScene,swallowMotion,ringSection,ringProfile,ringInsetSize,ringInsetPosition,ringPointerOpacity}=await import('../docs/swallow.js')
assert.deepEqual([0,.11,.4,.8,.93,1].map(p=>stepTarget(swallowMotion.steps,p,1)),[.4,.4,.8,.93,1,0])
const overlay=[{left:12,right:121,top:12,bottom:48},{left:271,right:310,top:12,bottom:126}]
assert.equal(squeezeLayout(70,122,28,0,312,overlay),null)
assert.equal(squeezeLayout(209,259,28,0,312,overlay),'left')
assert.equal(squeezeLayout(132,184,28,0,312,overlay),'right')
assert.equal(squeezeLayout(150,202,28,0,312,overlay),'arrows')
assert.equal(squeezeLayout(70,122,66,0,312,overlay),'right')
const swallowBar=[{left:100,right:220,top:138,bottom:182}]
assert.equal(ringPointerOpacity(160,150,10,swallowBar),0)
assert.equal(ringPointerOpacity(160,128,10,swallowBar),0)
assert.equal(ringPointerOpacity(160,123,10,swallowBar),.5)
assert.equal(ringPointerOpacity(160,118,10,swallowBar),1)
assert.equal(ringPointerOpacity(75,150,10,swallowBar),1)
// A closed ring, an open ring and a passing bite share one inset.
for(let width=166;width<=230;width++){
  const size=ringInsetSize(width,272,true,true)
  assert.ok(size>=.62)
  assert.ok(width-47*size-width/2>72*size)
  assert.ok(width-90*size>width/2+26)
}
for(const [w,h,top,bottom] of [[167,272,48,226],[187,224,48,178],[320,194,5,132],[390,361,5,300]]){
  const original=swallowMotion.scale(w,h,true)
  const {cy,scale}=swallowMotion.fitSwallow(.437*h,original,top,bottom)
  assert.ok(scale>0&&scale<=original)
  assert.ok(cy+(swallowMotion.mid[1]-1.467)*scale>=top-1e-6)
  assert.ok(cy+(swallowMotion.mid[1]-meshes.stomach.min[1])*scale<=bottom)
}
for(const w of [300,320])for(const h of [165,166,170,175,189]){
  const {cx,cy,size,fits}=ringInsetPosition(w,h,true,false,w/2)
  assert.ok(fits&&cx-41*size>0&&cx+45*size<w/2-57)
  assert.ok(cy-41*size>48&&cy+68*size<h)
}
assert.equal(ringInsetPosition(320,164,true,false,158).fits,false)
assert.equal(ringInsetPosition(320,175,true,false,90).fits,false)
assert.equal(ringInsetSize(320,194,true,false),.86)
assert.equal(ringInsetSize(900,800,false,false),1.55)
assert.deepEqual(swallowMotion.steps.map(({at})=>ringSection(at)),[
  {opening:0,slice:0},{opening:0,slice:0},{opening:1,slice:0},
  {opening:1,slice:1},{opening:0,slice:0}
])
for(let i=0;i<=1000;i++){
  const {point,opacity}=squeezeAt(i/1000)
  assert.ok(opacity>=0&&opacity<=1)
  if(opacity>0){
    const food=1.454-.274*i/1000
    assert.ok(point[1]>food+.013&&wave(point[1],food)<.5)
    assert.deepEqual(point,centre(point[1]))
  }
  const {opening,slice}=ringSection(i/1000)
  const {rim,lining,depth}=ringProfile(opening)
  assert.ok(rim>=18*slice&&rim<lining&&lining<33)
  assert.ok(Math.abs(rim+depth-lining)<1e-10)
  assert.ok(opening>=0&&opening<=1&&slice>=0&&slice<=opening)
}
assert.deepEqual(swallowMotion.steps.map(({at})=>squeezeAt(at).opacity),[0,1,0,0,0])
assert.deepEqual(centre(1.18),[.055,1.18,.035])
assert.deepEqual(centre(1.34),[.001,1.34,-.029])
for(let k=1;k<=274;k++){
  const point=centre(1.454-k*.001),previous=centre(1.454-(k-1)*.001)
  const delta=point.map((n,i)=>n-previous[i])
  assert.ok(Math.hypot(...delta)<.003)
  // At one millimetre of descent per sample, the lateral step should
  // change gradually even at the sharp turn into the stomach.
  if(k>1){
    const before=centre(1.454-(k-2)*.001)
    assert.ok(Math.hypot(...delta.map((v,i)=>v-(previous[i]-before[i])))<.0005)
  }
}
assert.ok(wave(1.32,1.32)>1)
assert.ok(wave(1.349,1.32)<.5)
assert.ok(Math.abs(wave(1.25,1.32)-1)<.001)
// On a bend near the stomach, a vertical strip moves relative to the
// centreline. Check its normal against the deformed strip on both slopes.
{
  const y=1.233,z=centre(y)[2]+.007
  const vertices=new Float32Array([y-.00005,y,y+.00005].flatMap(h=>[.007,h,z,0,0,1,1]))
  const scene=swallowScene({vertices},{})
  const v=scene.items[2].vertices
  for(const t of [.79,.81,.84,.89,.92]){
    scene.move(t)
    const slope=(v[16]-v[2])/(v[15]-v[1])
    assert.ok(Math.abs(v[11]+slope*v[12])<.0001)
    assert.ok(Math.abs(Math.hypot(v[10],v[11],v[12])-1)<1e-6)
  }
}
const wallPoint=new Float32Array([.008,1.32,-.028,1,0,0,1])
const originalWall=wallPoint.slice()
const demo=swallowScene({vertices:wallPoint},{})
const [bite,stomachOverlay,wall]=demo.items
assert.equal(wall.rest,wallPoint)
assert.deepEqual(bite.rest,bite.vertices)
assert.notEqual(bite.rest,bite.vertices)
assert.ok(stomachOverlay.cutaway&&wall.cutaway)
assert.equal(bite.style[2],1)
assert.ok(bite.indices.every(i=>i<bite.vertices.length/7))
// Each edge is shared and all faces point outwards, including the caps.
{
  const edges=new Map(),v=bite.vertices
  for(let i=0;i<bite.indices.length;i+=3){
    const face=bite.indices.subarray(i,i+3)
    const [a,b,c]=Array.from(face,k=>k*7)
    const [x,y,z]=[0,1,2].map(j=>v[b+j]-v[a+j])
    const [u,w,t]=[0,1,2].map(j=>v[c+j]-v[a+j])
    assert.ok((y*t-z*w)*v[a+3]+(z*u-x*t)*v[a+4]+(x*w-y*u)*v[a+5]>0)
    for(let j=0;j<3;j++){
      const key=[face[j],face[(j+1)%3]].sort().join(',')
      edges.set(key,(edges.get(key)??0)+1)
    }
  }
  assert.ok([...edges.values()].every(n=>n===2))
}
for(let step=0;step<=100;step++){
  const t=step/100
  const tracked=demo.move(t)
  assert.ok(wall.vertices.every(Number.isFinite)&&bite.vertices.every(Number.isFinite))
  const point=centre(1.454-.274*t)
  assert.deepEqual(tracked,point)
  assert.equal(swallowMotion.target(point,1),swallowMotion.mid)
  for(const zoom of [1.27,3,6]){
    const target=swallowMotion.target(point,zoom)
    for(const [i,v] of point.entries()){
      const original=v-swallowMotion.mid[i]
      const shift=original/zoom-(v-target[i])*zoom
      if(i===1&&t<.8)assert.ok(shift>=-1e-9&&shift<.015*zoom)
      else assert.ok(Math.abs(shift)<1e-9)
    }
  }
  // At the squeeze step, clear Overview above and Guides below on a small phone.
  if(t===.4){
    const h=267,scale=swallowMotion.scale(320,h,true)*6
    const projectY=y=>h/2+(swallowMotion.target(point,6)[1]-y)*scale
    assert.ok(projectY(squeezeAt(t).point[1])>64)
    assert.ok(projectY(point[1]-.013)<h-56)
  }
  const organ=t<.9?meshes.esophagus:meshes.stomach
  point.forEach((n,k)=>assert.ok(n>=organ.min[k]&&n<=organ.max[k]))
}
assert.deepEqual(wall.vertices,originalWall)
assert.deepEqual(wallPoint,originalWall)
demo.move(.4)
const pausedBite=bite.vertices.slice(),pausedWall=wall.vertices.slice()
demo.move(.93)
demo.move(.4)
assert.deepEqual(bite.vertices,pausedBite)
assert.deepEqual(wall.vertices,pausedWall)

const {elbowMotion,elbowScene,elbow,wrist,wristAt,wristTrail,visibleWristTrail,elbowSweepRatio,bendArc,musclePair,muscleLayout}=await import('../docs/elbow.js')
assert.deepEqual([0,.25,.5,.75,1].map(p=>stepTarget(elbowMotion.steps,p,1)),[.25,.5,.75,1,0])
assert.deepEqual(elbowMotion.steps.map(({at})=>elbowMotion.measure(at)),['0°','52°','104°','52°','0°'])
const point=(key,position)=>({key,vertices:new Float32Array([...position,0,1,0,1])})
// Keep the straight arm clear of the controls without moving a tall view.
for(const h of [165,193,234,380]){
  const barTop=h-56,normal=elbowMotion.scale(300,h,true)
  const {cy,scale}=elbowMotion.portraitFrame(.437*h,normal,barTop)
  const mid=elbowMotion.mid[1]
  assert.ok(cy-(meshes.humerus_l.max[1]-mid)*scale>=4)
  assert.ok(cy+(mid-meshes.hand_l.min[1])*scale<=barTop-4)
  if(h===380)assert.deepEqual([cy,scale],[.437*h,normal])
}
const upper=point('humerus',elbow),lower=point('forearm',wrist),hand=point('hands',[.28,.74,.08])
const arm=elbowScene([upper,lower,hand])
const distance=(a,b)=>Math.hypot(...[0,1,2].map(i=>a[i]-b[i]))
assert.equal(arm.items[1].rest,lower.vertices)
assert.equal(arm.items[2].rest,hand.vertices)
const reach=distance(lower.vertices,hand.vertices)
for(let i=0;i<=40;i++){
  const t=i/40
  const [biceps,triceps]=musclePair(t)
  assert.ok(biceps.length>=.64&&biceps.length<=1&&triceps.length>=.64&&triceps.length<=1)
  assert.equal(biceps.pull>0,t>0&&t<.5)
  assert.equal(triceps.pull>0,t>.5&&t<1)
  if(i>0){
    const [a,b]=musclePair((i-1)/40)
    assert.equal(biceps.length<a.length,t<=.5)
    assert.equal(triceps.length>b.length,t<=.5)
  }
  arm.move(t)
  const [fixed,forearm,palm]=arm.items.map(d=>d.vertices)
  const arc=bendArc(t)
  const angle=([,y,z])=>Math.atan2(z-elbow[2],elbow[1]-y)
  assert.ok(Math.abs(angle(arc.at(-1))-angle(forearm))<1e-6)
  assert.ok(Math.abs(angle(arc[0])-angle(wrist))<1e-6)
  for(const p of arc)assert.ok(Math.abs(distance(p,elbow)-distance(arc[0],elbow))<1e-6)
  const trail=wristTrail(t)
  assert.ok(distance(trail.at(-1),forearm)<1e-6)
  for(let j=1;j<trail.length;j++){
    const rise=trail[j][1]-trail[j-1][1]
    assert.ok(t<=.5?rise>=0:rise<=0)
    assert.ok(Math.abs(distance(elbow,trail[j])-distance(elbow,wrist))<1e-6)
  }
  assert.deepEqual(fixed,upper.vertices)
  assert.ok(Math.abs(distance(elbow,forearm)-distance(elbow,wrist))<1e-6)
  assert.ok(Math.abs(distance(forearm,palm)-reach)<1e-6)
  assert.ok(distance(forearm,wristAt(.91*(1-Math.cos(2*Math.PI*t))))<1e-6)
  assert.ok(Math.abs(Math.hypot(...palm.slice(3,6))-1)<1e-6)
  if(i===20)assert.ok(forearm[1]>elbow[1]&&forearm[2]>wrist[2])
}
// Keep the wrist arrow in frame at high zoom, even on the return trip.
for(const [w,h,mobile,landscape] of [[320,234,true,false],[390,361,true,false],[167,272,true,true],[804,724,false,false]]){
  const scale=elbowMotion.scale(w,h,mobile)*3
  const view={rot:transform(elbowMotion.yaw,0),center:elbow}
  const x=w/2,y=h*.437
  const sweep=Array.from({length:41},(_,i)=>project(wristTrail(i/80).at(-1),view,scale,x,y))
  const ratio=elbowSweepRatio(sweep,x,y,w,h-56,mobile,landscape)
  assert.ok(ratio>0&&ratio<1)
  for(const t of [.25,.5,.75]){
    const trail=wristTrail(t).map(p=>project(p,view,scale*ratio,x,y))
    assert.ok(trail.every(([a,b])=>a>=(landscape?52:8)&&b>=8&&b<h-64))
    assert.ok(Math.hypot(trail[0][0]-trail.at(-1)[0],trail[0][1]-trail.at(-1)[1])>18)
  }
}
const guideBar={left:103,right:217,top:211}
const visibleTrail=points=>visibleWristTrail(points,320,267,guideBar)
const shortTrail=[[90,222],[80,210],[70,196]]
assert.deepEqual(visibleTrail([[240,250],[110,236],...shortTrail]),shortTrail)
assert.deepEqual(visibleTrail([[0,210],...shortTrail]),shortTrail)
assert.deepEqual(visibleTrail([...shortTrail,[99,221]]),[])
assert.equal(visibleTrail(shortTrail),shortTrail)
assert.ok(distance(wristTrail(.25).at(-1),wristTrail(.75).at(-1))<1e-6)
assert.ok(distance(wristTrail(.25)[0],wristTrail(.75)[0])>.3)
assert.deepEqual(arm.items[1].vertices,lower.vertices)
assert.deepEqual(arm.items[2].vertices,hand.vertices)

const {jawTurnWidth,jawMotion,jawInset,jointRadius,guideOpacity,chinTrackOpacity,jawScene,jawSurface,jawMask,jawPose,chinAt,chinOpacity,jointDetail,glideArrow}=await import('../docs/jaw.js')
assert.deepEqual([0,.25,.5,.75,1].map(p=>stepTarget(jawMotion.steps,p,1)),[.25,.5,.75,1,0])
const {guideCaption}=await import('../docs/anatomy-motion.js')
for(const step of [jawMotion.steps[0],jawMotion.steps[2]]){
  assert.match(guideCaption(step,true,true,'turn'),/sideways/)
  assert.equal(guideCaption(step,false,true,'turn'),step.plain)
  assert.equal(guideCaption(step,true,true,'cropped'),step.plain)
  assert.equal(guideCaption(step,true,true,'profile'),step.text)
}
// A detailed dental mesh can use the same low 16 bits for vertices
// in opposite arches. Only the triangle with a lower root should move.
{
  const high=65536
  const vertices=new Float32Array((high+3)*7)
  const indices=new Uint32Array([0,1,2,high,high+1,high+2])
  for(let i=1;i<vertices.length;i+=7)vertices[i]=1.54
  vertices[(high+1)*7+1]=1.51
  const mask=jawMask({name:'teeth',vertices,indices})
  assert.deepEqual(Array.from(indices,i=>mask[i]),[0,0,0,1,1,1])
}
// The rear corner sweeps a wider arc than the front teeth. Ignore
// the unused vertex even when it lies outside the visible arch.
const arch=[1,1,3,0,0,0,0,4,3,6,0,0,0,0,12,0,0,0,0,0,0]
assert.equal(jawTurnWidth([{vertices:arch,indices:[0,1]}],[1,0,2]),10)
assert.equal(jawTurnWidth([{vertices:arch,indices:[0]}],[1,0,2]),2)
// A point on the joint axis translates without swinging around it.
const restPose=jawPose(0),widePose=jawPose(.5)
assert.deepEqual(jawPose(1),restPose)
// Both the fixed and sliding rings must clear the mobile guide bar
// and zoom controls when examining the joint from either side.
assert.equal(jawMotion.target(null,1),jawMotion.mid)
for(const sex of ['male','female']){
  const pivot=sex==='female'?{y:1.586,z:0}:undefined
  const poses=[jawPose(0,pivot),jawPose(.5,pivot)]
  // The horizontal tools and Guides leave only 73 px at 320 × 440.
  for(const h of [175,176,194,218,233]){
    const cy=jawMotion.fitChin(.437*h,320,h,h-57)
    const scale=jawMotion.scale(320,h,true)
    for(const zoom of [1,2,3,4,5,6]){
      const center=jawMotion.target(null,zoom,sex,h,cy,scale)
      const radius=jointRadius(scale*zoom,h)+2
      for(const pose of poses){
        const y=cy+(center[1]-pose.y)*scale*zoom
        assert.ok(y-radius>45&&y+radius<h-57)
      }
    }
  }
  for(const [w,h] of [[320,234],[320,267],[390,361]]){
    for(const zoom of [1,2,4,6]){
      const center=jawMotion.target(null,zoom,sex)
      if(zoom===1)assert.equal(center,jawMotion.mid)
      if(zoom===6)assert.ok(Math.abs(center[1]-(poses[0].y+poses[1].y)/2)<.001)
      const scale=jawMotion.scale(w,h,true)*zoom
      const radius=Math.max(9,.012*scale)+2
      for(const sign of [1,-1]){
        const rot=transform(sign*jawMotion.yaw,0)
        for(const pose of poses){
          const [x,y]=project([sign*.045,pose.y,pose.z],{rot,center},scale,w/2,h*.437)
          assert.ok(x-radius>0&&x+radius<w-50)
          assert.ok(y-radius>50&&y+radius<h-56)
        }
      }
    }
  }
}
// Panning any edge over the joint must not leave a floating diagram.
for(const [x,y] of [[-1,100],[320,100],[160,0],[160,195]]){
  assert.equal(guideOpacity(x,y,320,194,0,12),0)
}
for(const x of [6,314]){
  assert.equal(guideOpacity(x,100,320,194,0,12),.5)
  assert.equal(guideOpacity(x,100,320,194,6,12),0)
}
assert.equal(guideOpacity(160,100,320,194,0,12),1)
// Pan the chin past either side while the offset arrow is still in view.
for(const sign of [1,-1]){
  const edge=sign>0?0:250
  const track=margin=>chinTrackOpacity(edge+sign*margin,215,sign*80,250,272)
  assert.equal(track(-13),0)
  assert.equal(track(4),.5)
  assert.equal(track(12),1)
  assert.equal(track(170),0)
}
// On short phones both profiles need space for the joint and its caption.
for(const w of [320,360,390])for(const h of [218,220,234,250,275,299]){
  const scale=jawMotion.scale(w,h,true)
  for(const sign of [-1,1]){
    const {factor,dx,dy}=jawInset(w,h,scale,sign)
    assert.ok(factor>=.7&&dy-46*factor>130)
    assert.ok(Math.abs(dx-w/2)-46*factor>60)
    assert.ok(Math.min(dx,w-dx)>34&&dy+63*factor<h-6)
  }
}
// At 320–478px across, reserve the whole bottom strip for Guides.
for(const w of [166,167,177,187,208,229,248])for(const sign of [-1,1]){
  const {factor,dx,dy,aboveBar}=jawInset(w,272,jawMotion.scale(w,272,true),sign,true)
  assert.ok(aboveBar&&factor>=.6)
  assert.ok(sign*(dx-w/2)>46*factor)
  assert.ok(Math.min(dx,w-dx)>46*factor)
  assert.ok(dy+63*factor+5<231)
}
// The narrow landscape viewer shares its lower edge with Guides.
for(const w of [249,250,295,319])for(const sign of [-1,1]){
  const {factor,dx,dy}=jawInset(w,272,jawMotion.scale(w,272,true),sign,true)
  assert.ok(factor>=.7&&dy+63*factor<266)
  assert.ok(Math.abs(dx-w/2)-46*factor>54)
  assert.ok(Math.min(dx,w-dx)>46*factor)
}
// The horizontal tools leave both lower corners available at 300 × 440 and taller.
for(const w of [300,310,319,320])
for(const h of [175,176,180,190,194,205,217])for(const sign of [-1,1]){
  const {factor,dx,dy}=jawInset(w,h,jawMotion.scale(w,h,true),sign)
  assert.ok(factor>=.7&&dy-46*factor>50&&dy+63*factor<h-6)
  assert.ok(Math.abs(dx-w/2)-46*factor>60)
}
assert.ok(jawInset(320,174,450,1).factor<.7)
// Landscape zoom controls sit over the crown at the default camera angle.
for(const w of [249,250,295,319]){
  const scale=jawMotion.scale(w,272,true)
  const cy=jawMotion.fitChin(.437*272,w,272,230,45)
  assert.ok(cy-.123*scale>=50)
  assert.ok(cy+.118*scale<=225)
}
// On a 320 × 480 phone the open chin used to touch the Guides bar.
for(const h of [194,203,235,267,361]){
  const y=jawMotion.fitChin(.437*h,320,h,h-57)
  if(h>=235)assert.equal(y,.437*h)
  assert.ok(y-.12*jawMotion.scale(320,h,true)>0)
}
// At the same jaw position the glide cue reverses on closing.
for(const t of [0,.5,1])assert.ok(glideArrow(t).opacity<1e-10)
for(const t of [.25,.75])assert.equal(glideArrow(t).opacity,1)
for(let i=1;i<50;i++){
  const t=i/100,out=glideArrow(t),back=glideArrow(1-t)
  assert.ok(out.turn>90&&out.turn<180)
  assert.ok(Math.abs(out.turn-back.turn-180)<1e-6)
  assert.ok(Math.abs(out.opacity-back.opacity)<1e-9)
}
const startJoint=jointDetail(restPose)
assert.deepEqual(startJoint,{x:14,y:-20,turn:15})
for(let i=0;i<=100;i++){
  const pose=jawPose(i/100)
  const {x,y,turn}=jointDetail(pose)
  assert.ok(Math.abs((startJoint.x-x)/3200-(pose.z-restPose.z))<1e-10)
  assert.ok(Math.abs((y-startJoint.y)/3200-(restPose.y-pose.y))<1e-10)
  assert.ok(Math.abs((startJoint.turn-turn)*Math.PI/180-pose.angle)<1e-10)
  const a=turn*Math.PI/180
  assert.ok(Math.hypot(x-42*Math.sin(a),y+42*Math.cos(a))+5.5<46)
}
assert.ok(widePose.z>restPose.z&&widePose.y<restPose.y)
assert.deepEqual(chinAt(0),chinAt(1))
// A rear three-quarter view must not mark the near jaw as the chin.
for(const sign of [-1,1]){
  const opacity=yaw=>chinOpacity(transform(sign*yaw,0)[8])
  assert.equal(opacity(0),1)
  assert.equal(opacity(Math.PI/2),1)
  assert.ok(opacity(1.75)>0&&opacity(1.75)<1)
  assert.equal(opacity(2),0)
  assert.equal(opacity(Math.PI),0)
}
assert.ok(chinAt(.5)[1]<chinAt(0)[1])
const joints=jawScene([{
  name:'mandible',indices:new Uint16Array(),
  vertices:new Float32Array([-.045,restPose.y,restPose.z,1,0,0,1,.045,restPose.y,restPose.z,1,0,0,1])
}])
for(let i=0;i<=100;i++){
  const t=i/100,{y,z}=jawPose(t)
  joints.move(t)
  for(const offset of [0,7]){
    assert.ok(Math.abs(joints.items[0].vertices[offset+1]-y)<1e-6)
    assert.ok(Math.abs(joints.items[0].vertices[offset+2]-z)<1e-6)
  }
}
const pelvis=point('pelvis',[.10,.96,-.02])
const thigh=point('femur',hip),knee=point('patella',[.082,.46,.01]),foot=point('feet',hipHeel)
const profile={w:804,h:724,mobile:false,rot:[0,0,0,0,0,0,1]}
// A short portrait screen still has room to show which muscle pulls.
for(const [w,h,x] of [[320,234,195],[360,249,217]]){
  const layout={...profile,w,h,mobile:true,split:false}
  const scale=elbowMotion.scale(w,h,true)
  const pair=muscleLayout(x,h*.4,scale,layout)
  assert.ok(pair.cy-(pair.offset+17)*pair.size-14>48)
  assert.ok(pair.cy+(pair.offset+22)*pair.size<h-56)
  assert.ok(pair.cx+43*pair.size<x-.415*scale)
  assert.equal(muscleLayout(x,h*.4,scale*2,layout),null)
}
// In the shortest portrait view both rows sit beside the bottom controls.
// Reserve the width of the three-digit angle in the reverse profile.
for(const [h,x,side,w=320] of [[165,175,1,300],[166,125,-1,300],[184,187,1],[193,189,1],[193,130,-1],[212,192,1],[212,127,-1],[234,124,-1]]){
  const layout={w,h,mobile:true,split:false,rot:transform(side*elbowMotion.yaw,0)}
  const scale=elbowMotion.scale(w,h,true)
  const pair=muscleLayout(x,h*.4,scale,layout)
  assert.ok(pair&&pair.cy-(pair.offset+17)*pair.size-15>48)
  assert.ok(pair.cy+(pair.offset+23)*pair.size<h)
  assert.ok(pair.cx-43*pair.size>=6)
  assert.ok(pair.cx+43*pair.size<x-(side>0?.415*scale:60))
  assert.equal(muscleLayout(105,h*.4,scale,layout),null)
}
// Landscape phones place the zoom toolbar on the left.
for(const [w,x] of [[250,166],[333,208],[374,229]]){
  const layout={...profile,w,h:272,mobile:true,split:true,progress:.25}
  const pair=muscleLayout(x,107,247,layout)
  assert.ok(pair.cx-43*pair.size>x&&pair.cx+43*pair.size<w)
  assert.ok(pair.cy-(pair.offset+32)*pair.size>0)
  const reverse={...layout,rot:[0,0,0,0,0,0,-1]}
  const mirrored=muscleLayout(182,135,247,reverse)
  assert.ok(mirrored.cx-43*mirrored.size>=52)
  assert.equal(muscleLayout(70,107,247,reverse),null)
  if(w>=333){
    const socket=socketView([x-10,57],150,layout)
    assert.ok(socket.cx-43*socket.size>=52)
  }
}
// Short portrait phones still fit a socket below Overview, clear of Guides.
for(const progress of [.25,.75]){
  const layout={...profile,w:320,h:193,mobile:true,split:false,progress}
  const dial=socketView([180,48],87,layout)
  assert.ok(dial&&dial.size>=.70)
  assert.ok(dial.cy-64*dial.size>=56)
  assert.ok(dial.cx+43*dial.size<102&&dial.cy+43*dial.size<137)
  const reverse={...layout,rot:[0,0,0,0,0,0,-1]}
  const mirrored=socketView([140,48],87,reverse)
  assert.ok(mirrored&&mirrored.cx-43*mirrored.size>124)
  assert.ok(mirrored.cx+43*mirrored.size<=320-68)
  assert.ok(mirrored.cy-64*mirrored.size>=12&&mirrored.cy+43*mirrored.size<100)
  assert.equal(socketView([200,48],87,reverse),null)
  assert.equal(socketView([120,48],87,layout),null)
  assert.equal(socketView([180,48],87,{...layout,h:164}),null)
}
// On narrower phones the dial can extend below the top of Guides
// when it stays entirely beside the buttons in both profiles.
for(const h of [165,166,180,192])for(const side of [1,-1]){
  const w=300,scale=hipMotion.scale(w,h,true)
  const rot=transform(side*hipMotion.yaw,0)
  const pivot=project(hip,{rot,center:hipMotion.mid},scale,w/2,h*.437)
  const dial=socketView(pivot,scale,{w,h,rot,mobile:true,split:false,progress:.25})
  assert.ok(dial&&dial.size>=.70)
  const {cx,cy,size}=dial
  if(side>0)assert.ok(cy-64*size>=56&&cx+43*size<93&&cy+43*size<h)
  else assert.ok(cx-43*size>124&&cx+43*size<w-68&&cy+43*size<h-56)
}
// A 568 × 320 phone leaves 296 × 272 for the moving leg.
for(const progress of [.25,.50,.75]){
  const layout={...profile,w:296,h:272,mobile:true,split:true,progress}
  const socket=socketView([181,56],150,layout)
  assert.ok(socket&&socket.cx-43*socket.size>=52)
  assert.ok(socket.cy-64*socket.size>=54)
  assert.ok(socket.cx+52*socket.size+(socket.cy-56)+15<181)
  assert.equal(socketView([165,56],150,layout),null)
}
const socketAt=(progress,side)=>socketView([402+side*120,107],550,
  {...profile,progress,rot:[0,0,0,0,0,0,side]})
assert.equal(socketAt(.25,0),null)
assert.equal(socketView([60,100],550,profile),null)
assert.equal(socketView([-50,100],550,profile),null)
// A whole sweep, including the arrowhead, must clear the phone toolbar.
for(const [motion,joint,tip,rotation] of [
  [wristMotion,wrist,[.278,.733,.093],bend],
  [ankleMotion,ankle,[.117,.013,.135],tilt]
]){
  for(const [w,h] of [[320,193],[320,212],[320,234],[360,249],[320,267],[390,361]]){
    const scale=motion.scale(w,h,true)
    for(let i=0;i<=100;i++){
      for(const p of tipTrail(joint,tip,rotation,i/100,15/scale)){
        const y=.437*h+(motion.mid[1]-p[1])*scale
        assert.ok(y+6<=h-56,motion.name)
      }
    }
  }
}
// Keep the label on the muscle side when possible. A narrow panel
// needs a line across the calf, with room for the label beyond the shin.
assert.equal(ankleLabel(165,108,1,380,250,272).side,1)
// Two zoom steps bring the landmarks just below Overview at 321 × 320.
for(const [x,side] of [[103,-1],[143,1]]){
  const point=ankleLabel(x,50,side,524,167,272)
  assert.equal(point.side,-1)
  assert.ok(point.ty>=66&&point.ty<272*.52-68)
  assert.ok(point.tx>=40&&point.tx<=84)
  if(side===1)assert.ok(x-point.tx>=.105*524+10)
}
const calfLabel=ankleLabel(140,100,1,325,167,272)
assert.equal(calfLabel.side,-1)
assert.ok(calfLabel.tx>=84&&calfLabel.tx<96)
assert.equal(ankleLabel(140,100,1,1200,167,272),null)
assert.equal(ankleLabel(180,100,1,325,167,272),null)
// Check either side of the pivot throughout the zoomed ankle lesson.
for(const [w,h,compactLandscape] of [[167,272,true],[187,272,true],[390,361,false]]){
  const {scale,shift}=compactLandscape?ankleMotion.landscapeFrame(w,h,45):
    {scale:ankleMotion.scale(w,h,true),shift:0}
  const rot=transform(ankleMotion.yaw,0)
  const frame={w,h,mobile:true,compactLandscape,rot}
  for(const zoom of [1,2,3,6]){
    const view={rot,center:ankleMotion.target(null,zoom)}
    const xy=p=>project(p,view,scale*zoom,w/2+shift,h*.437)
    const [x,y]=xy(ankle)
    for(const heelSide of [false,true]){
      let ratio
      for(let i=heelSide?51:0;i<=100;i++){
        const raw=heelSide?heelTrail(i/100,14/(scale*zoom)):
          tipTrail(ankle,[.117,.013,.135],tilt,i/100,15/(scale*zoom))
        const path=raw.map(xy)
        const close=ankleSweep(path,xy,scale*zoom,frame,heelSide)
        if(zoom===1)assert.equal(close,null)
        for(const [j,[u,v]] of (close??path).entries()){
          assert.ok(u>=(compactLandscape?51:8)&&u<=w-8&&v<=h-60,[w,zoom,i,u,v].join(' '))
          const [a,b]=path[j]
          ratio??=(u-x)/(a-x)
          assert.ok(ratio>0&&ratio<=1&&Math.abs(u-x-ratio*(a-x))<1e-6&&Math.abs(v-y-ratio*(b-y))<1e-6)
        }
      }
    }
  }
}
// Both ankle arrows need room beside the landscape zoom stack.
for(const [w,h] of [[167,272],[187,272],[210,350],[250,312],[295,272],[364,442]]){
  const edge=45
  const {scale,shift}=ankleMotion.landscapeFrame(w,h,edge)
  const view={rot:transform(ankleMotion.yaw,0),center:ankleMotion.mid}
  for(let i=0;i<=100;i++){
    const t=i/100
    const trail=tipTrail(ankle,[.117,.013,.135],tilt,t,15/scale)
    if(t>.5)trail.push(...heelTrail(t,14/scale))
    for(const point of trail){
      const [x]=project(point,view,scale,w/2+shift,h*.437)
      assert.ok(x>=edge+5&&x<=w-5,'ankle arrow at '+w+' / '+t+' x='+x)
    }
  }
  if(w>=295)assert.equal(shift,0)
}
// On short phones the unscaled finger trail must clear Guides even
// where the hand has reached its minimum display size.
for(const h of [165,166,184,193,234]){
  const barTop=h-56,normal=wristMotion.scale(300,h,true)
  const {scale,cy}=wristMotion.portraitFrame(h*.437,normal,barTop)
  assert.equal(scale,normal)
  if(h>=193)assert.ok(Math.abs(cy-h*.437)<1e-6)
  const view={rot:transform(wristMotion.yaw,0),center:wristMotion.mid}
  for(let i=0;i<=100;i++){
    for(const p of tipTrail(wrist,[.278,.733,.093],bend,i/100,15/scale)){
      assert.ok(project(p,view,scale,150,cy)[1]<=barTop-6)
    }
    assert.ok(project(palmAt(i/100),view,scale,150,cy)[1]>56)
  }
}
// At maximum wrist flexion even the arrowhead must clear the rail.
for(const [w,h] of [[167,272],[187,272],[205,332],[250,312],[295,272],[364,442]]){
  const edge=45
  const {scale,shift}=wristMotion.landscapeFrame(w,h,edge)
  const view={rot:transform(wristMotion.yaw,0),center:wristMotion.mid}
  assert.equal(scale,wristMotion.scale(w,h,true))
  const [jointX]=project(wrist,view,scale,w/2+shift,h*.437)
  const room=w-6-jointX
  const offset=gaugeOffset(room,.05*scale,true)
  assert.ok(offset!==null&&offset+29<=room)
  assert.ok(offset>=6+.75*.05*scale)
  if(w>=250)assert.equal(shift,0)
  for(let i=0;i<=100;i++){
    for(const p of tipTrail(wrist,[.278,.733,.093],bend,i/100,15/scale)){
      const [x]=project(p,view,scale,w/2+shift,h*.437)
      assert.ok(x>=edge+5&&x<=w-5,'wrist arrow at '+w+' / '+i+'%')
    }
  }
}
// At close range, protect both the toolbar above and the arrow below.
assert.equal(closePalmLabel(325,78,193,91),68)
assert.equal(closePalmLabel(600,125,320,160),130)
assert.equal(closePalmLabel(850,125,320,160),null)
assert.equal(closePalmLabel(325,105,193,120),null)
// A cropped fingertip trail moves toward the wrist as a unit. Its
// scale must stay constant across both bends and reversed seeks.
for(const [w,h,compactLandscape] of [[167,272,true],[187,272,true],[390,361,false]]){
  const {scale,shift}=compactLandscape?wristMotion.landscapeFrame(w,h,45):
    {scale:wristMotion.scale(w,h,true),shift:0}
  for(const zoom of [1,2,4,6]){
    const rot=transform(wristMotion.yaw,0)
    const view={rot,center:wristMotion.target(null,zoom)}
    const xy=p=>project(p,view,scale*zoom,w/2+shift,h*.437)
    const [x,y]=xy(wrist)
    let ratio
    for(let i=0;i<=100;i++){
      const path=tipTrail(wrist,[.278,.733,.093],bend,i/100,15/(scale*zoom)).map(xy)
      const short=wristSweep(path,xy,scale*zoom,{w,h,compactLandscape,rot})
      if(zoom===1){assert.equal(short,null);continue}
      for(const [j,[u,v]] of short.entries()){
        assert.ok(u>=(compactLandscape?51:9)&&u<=w-9&&v<=h-61)
        const [a,b]=path[j]
        ratio??=(v-y)/(b-y)
        assert.ok(Math.abs(u-x-ratio*(a-x))<1e-6&&Math.abs(v-y-ratio*(b-y))<1e-6)
      }
    }
  }
}
// Button zoom must keep the pivot in frame even as the limb swings
// away from the centre of the opening view.
for(const [motion,pivot] of [[hipMotion,hip],[elbowMotion,elbow],[wristMotion,wrist],[ankleMotion,ankle]]){
  assert.equal(motion.target(null,1),motion.mid)
  for(const [w,h,mobile] of [[320,267,true],[390,361,true],[804,724,false]]){
    const scale=motion.scale(w,h,mobile)
    for(const zoom of [1.27,2,4,6]){
      const center=motion.target(null,zoom)
      for(const yaw of [motion.yaw,0,Math.PI/2]){
        const rot=transform(yaw,0)
        const [x,y]=project(pivot,{rot,center},scale*zoom,w/2,h/2)
        assert.ok(x>54&&x<w-54&&y>50&&y<h-60,motion.name)
        if(zoom===6)assert.ok(Math.hypot(x-w/2,y-h/2)<h*.08,motion.name)
      }
    }
  }
}
// Both ends of the swing must clear the zoom stack and the bottom bar.
const {hipGuideRatio}=await import('../docs/hip.js')
for(const [w,h] of [[167,272],[203,272],[295,272],[320,234],[390,361],[804,724]]){
  const split=w<320,mobile=w<760
  const frame=split?hipMotion.landscapeFrame(w,h,45):{scale:hipMotion.scale(w,h,mobile),shift:0}
  const left=split?53:mobile?8:99,right=w-(mobile&&!split?57:8),bottom=h-64
  for(const yaw of [hipMotion.yaw,1.55])for(const zoom of [1,1.28,2,3,4,6]){
    const scale=frame.scale*zoom
    const view={rot:transform(yaw,0),center:hipMotion.target(null,zoom)}
    const screen=p=>project(p,view,scale,w/2+frame.shift,h*(mobile?.437:.46))
    const [x,y]=screen(hip)
    const ratio=hipGuideRatio(x,y,scale,view.rot,left,right,bottom)
    if(zoom===1&&split)assert.equal(ratio,1,w+' '+yaw)
    for(let i=0;i<=100;i++){
      for(const point of tipTrail(hip,hipHeel,swing,i/100,15/scale)){
        const [a,b]=screen(point)
        const u=x+(a-x)*ratio,v=y+(b-y)*ratio
        assert.ok(u>=left-1e-6&&u<=right+1e-6&&v<=bottom,'hip arrow at '+w+' / '+zoom+' / '+i)
      }
    }
  }
}
const stride=hipScene([pelvis,thigh,knee,foot])
assert.deepEqual(hipMotion.steps.map(({at})=>hipMotion.measure(at)),['0°','42°','0°','12°','0°'])
for(let i=0;i<=100;i++){
  const t=i/100
  stride.move(t)
  const left=socketAt(t,1),right=socketAt(t,-1)
  assert.equal(left.cx+right.cx,profile.w)
  assert.equal(left.cy,right.cy)
  assert.equal(left.angle,-right.angle)
  assert.ok(Math.abs(left.angle*Math.PI/180-swing(t))<1e-10)
  const [fixed,head,joint,end]=stride.items.map(item=>item.vertices)
  assert.equal(fixed,pelvis.vertices)
  assert.ok(distance(head,hip)<1e-6)
  assert.ok(Math.abs(distance(joint,end)-distance(knee.vertices,hipHeel))<1e-6)
  assert.ok(Math.abs(distance(head,end)-distance(hip,hipHeel))<1e-6)
  assert.ok(distance(tipTrail(hip,hipHeel,swing,t).at(-1),end)<1e-6)
  if(i%50===0)assert.deepEqual(end,foot.vertices)
  else assert.equal(end[2]>hipHeel[2],i<50)
}

const {eggMotion,eggPoint,eggLabel,eggTrail,eggDirection,ciliaPath,ciliaView}=await import('../docs/egg-path.js')
{
  const {transform,project}=await import('../docs/renderer.js')
  const rot=transform(eggMotion.yaw,0)
  const paused=ciliaPath(.6)
  assert.notEqual(paused,ciliaPath(.65))
  assert.equal(paused,ciliaPath(.6))
  for(const [w,h,mobile,compactLandscape] of [[250,272,true,true],[295,272,true,true],[320,235,true],[320,267,true],[390,360,true],[812,720,false]]){
    const scale=eggMotion.scale(w,h)
    const screen=p=>project(p,{rot,center:eggMotion.mid},scale,w/2,h*(mobile?.437:.46))
    const view={w,h,mobile,compactLandscape,rot,progress:.6}
    const panel=ciliaView(screen,scale,view)
    if(w>=295&&h>=267){
      assert.ok(panel)
      assert.ok(panel.left>=(compactLandscape?52:12)&&panel.top>=54)
      assert.ok(panel.left+124*panel.size<panel.x)
      assert.ok(panel.top+46*panel.size<screen([0,.9339,0])[1])
    }
    for(const progress of [0,.22,.9,1])assert.equal(ciliaView(screen,scale,{...view,progress}),null)
    assert.equal(ciliaView(screen,scale*3,view),null)
    assert.equal(ciliaView(screen,scale,{...view,rot:transform(Math.PI/2,0)}),null)
    for(const zoom of [1,1.27,3,6]){
      for(let i=0;i<=100;i++){
        const point=eggPoint(i/100)
        const center=eggMotion.target(point,zoom)
        const [x,y]=project(point,{rot,center},scale*zoom,w/2,h*(mobile?.437:.46))
        assert.ok(x>12&&x<w-54&&y>40&&y<h-64)
      }
    }
    for(const progress of [.22,.6]){
      if(compactLandscape&&progress===.22)continue
      const zoom=1.27**3,center=eggMotion.target(eggPoint(progress),zoom)
      const close=p=>project(p,{rot,center},scale*zoom,w/2,h*(mobile?.437:.46))
      const tag=eggLabel(close,scale*zoom,{progress,w,h,mobile,compactLandscape,rot})
      assert.equal(tag?.label,'Fallopian tube',w+' × '+h+' at '+progress)
      assert.ok(tag.ty>=67&&tag.ty<=h-77)
      assert.ok(Math.hypot(tag.tx-tag.x,tag.ty-tag.y)>=24)
      if(tag.horizontal)assert.deepEqual([tag.x,tag.y],close(eggPoint(.1)))
    }
    const names=eggMotion.steps.map(({at:progress})=>{
      const tag=eggLabel(screen,scale,{progress,w,h,mobile,compactLandscape,rot})
      assert.ok(tag&&tag.ty>60&&tag.ty<h-70)
      assert.equal(eggLabel(screen,scale,{progress,w,h,mobile,compactLandscape,rot:transform(Math.PI/2,0)}),null)
      return tag.label
    })
    assert.deepEqual(names,['Left ovary','Fallopian tube','Fallopian tube','Uterus'])
  }
}
{
  const front=([x,y])=>[1000*x,-1000*y]
  for(const t of [0,.1,.9,1])assert.equal(eggDirection(t,front),null)
  assert.equal(eggDirection(.6,()=>[0,0]),null)
  for(const t of [.22,.6,.85]){
    const angle=eggDirection(t,front)*Math.PI/180
    const [x,y]=front(eggPoint(t)),[u,v]=front(eggPoint(t+.01))
    assert.ok((u-x)*Math.cos(angle)+(v-y)*Math.sin(angle)>0)
    const reverse=eggDirection(t,([x,y])=>[-1000*x,1000*y])*Math.PI/180
    assert.ok(Math.abs(Math.cos(angle-reverse)+1)<1e-8)
  }
}
// A sharp turn in the route also jolts the camera at high magnification.
{
  const route=eggTrail(1)
  const direction=route.slice(1).map((p,i)=>p.map((x,k)=>(x-route[i][k])/distance(p,route[i])))
  for(let i=1;i<direction.length;i++){
    const dot=direction[i].reduce((sum,x,k)=>sum+x*direction[i-1][k],0)
    assert.ok(dot>Math.cos(10*Math.PI/180),'Abrupt change in egg travel direction')
  }
}
assert.deepEqual(eggTrail(.1),[])
assert.deepEqual(eggTrail(1),eggTrail(.9))
for(let i=11;i<=100;i++){
  const route=eggTrail(i/100)
  assert.deepEqual(route[0],eggPoint(0))
  assert.deepEqual(route.at(-1),eggPoint(i/100))
  assert.deepEqual(route.slice(0,-1),eggTrail(1).slice(0,route.length-1))
}
assert.deepEqual(eggPoint(0),eggPoint(.1))
assert.deepEqual(eggPoint(.9),eggPoint(1))
for(let i=1;i<=1000;i++)assert.ok(distance(eggPoint(i/1000),eggPoint((i-1)/1000))<.0001)
// The hand and heart are connected twice. The same line must read in
// opposite directions on the return, including after zoom and rotation.
for(const [x,y] of [[0,-210],[0,210],[-70,-70],[40,0],[320,240]]){
  const arrows=flowArrows([[0,0],[0,0],[x,y],[x,y]],[0,0])
  assert.ok(arrows.length)
  for(const [tip,left,right] of arrows){
    const dx=tip[0]-(left[0]+right[0])/2,dy=tip[1]-(left[1]+right[1])/2
    assert.ok(Math.abs(Math.hypot(dx,dy)-12)<1e-6)
    assert.ok(dx*x+dy*y>0)
    assert.ok(Math.abs(dx*y-dy*x)<1e-6)
  }
}
assert.deepEqual(flowArrows([[0,0],[100,0]],[74,0]),[])
assert.deepEqual(flowArrows([[0,0],[20,0]],[0,0]),[])
assert.deepEqual(flowArrows([[0,0],[37,0],[24,0]],[0,0]),[])
// The hand stays above Guides even when the arm tilts toward the viewer.
for(const [w,h,bar] of [[320,234,178],[320,267,211],[390,350,294],[296,272,232]]){
  const scale=circulation.scale(w,h,true,bar),cy=h*.437
  const hand=bloodPoint(1)
  for(const yaw of [0,1.3,Math.PI/2,Math.PI,-1.3])for(const pitch of [-.7,0,.33,.66,1]){
    const rot=transform(yaw,pitch)
    for(const zoom of [.5,1,1.5,4]){
      const target=p=>circulation.target(p,zoom,rot,(bar-cy-18)/scale)
      const center=target(hand)
      const [,y]=project(hand,{rot,center},scale*zoom,w/2,cy)
      assert.ok(y<=bar-18+1e-6)
      if(zoom===1){
        assert.deepEqual(center,target(bloodPoint(.4)))
        // Both labels must fit at once when turning the upright body.
        if(!pitch)assert.ok(project(bloodPoint(.4),{rot,center},scale,w/2,cy)[1]>=54-1e-6)
      }
    }
  }
}
// In compact landscape, the zoom stack is on the left of the route.
for(const w of [220,250,296]){
  const scale=circulation.scale(w,272,true,232,45)
  for(const yaw of [0,-.2,-.5,Math.PI]){
    const rot=transform(yaw,.6)
    const [x]=project(bloodPoint(1),{rot,center:circulation.mid},scale,w/2,119)
    assert.ok(x>=45+18)
  }
}
assert.equal(circulation.scale(296,272,true,232,45),circulation.scale(296,272,true,232))
// The same cell leaves and returns to the hand. Oxygen changes at
// the lung and tissue stops, independently of the direction of seeking.
assert.deepEqual([.37,.38,.39,.40,.55,.98,.99,1].map(t=>oxygenOffset(t)===null?null:Math.round(oxygenOffset(t))),
  [null,36,18,0,0,0,18,36])
// The oxygen trail points into the cell at the lung and away at the hand.
assert.deepEqual(oxygenArrow(.4),[36,15])
assert.deepEqual(oxygenArrow(1).map(Math.round),[15,24])
for(let i=0;i<=1000;i++){
  const t=i/1000,arrow=oxygenArrow(t)
  if(!arrow)continue
  const [from,tip]=arrow
  assert.equal(tip<from,carbonExchange(t).outward)
  assert.ok(Math.abs(tip-from)>=6&&Math.min(from,tip)>=15)
  assert.ok(Math.abs(tip-oxygenOffset(t))>=12-1e-8)
}
// CO₂ moves out of blood at the lung and into blood at the hand.
// Rewinding either stop must restore the same phase.
for(const [start,end,outward] of [[.38,.40,true],[.98,1,false]]){
  const mid=(start+end)/2
  const paused=carbonExchange(mid)
  assert.equal(paused.outward,outward)
  assert.ok(Math.abs(paused.phase-.5)<1e-10)
  assert.equal(carbonExchange(start).phase,0)
  assert.equal(carbonExchange(end).phase,1)
  for(let tick=0;tick<=20;tick++){
    const t=start+(end-start)*tick/20
    const phase=carbonExchange(t).phase
    assert.ok(Math.abs(oxygenOffset(t)-36*(outward?1-phase:phase))<1e-8)
  }
  assert.deepEqual(carbonExchange(mid),paused)
  assert.deepEqual(bloodPoint(start),bloodPoint(end))
}
{
  const landscape={w:250,h:272}
  const rail={left:6,right:45,top:84,bottom:198}
  const overlays=[{left:6,right:115,top:6,bottom:43},{left:15,right:235,top:232,bottom:268}]
  for(const point of [[60,24],[125,249],[40,130]])
    assert.equal(cellVisible(point,landscape,rail,overlays),false)
  for(const point of [[130,24],[125,225],[240,249]])
    assert.equal(cellVisible(point,landscape,rail,overlays),true)
  for(const point of [[-8,192],[40,192],[251,120],[150,-1],[150,273]])
    assert.equal(cellVisible(point,landscape,rail),false)
  for(const point of [[64,192],[40,205],[145,72]])
    assert.equal(cellVisible(point,landscape,rail),true)
  // At 360px wide, a lung panned beside Overview needs a rightward
  // oxygen path. Beside Guides there is only clearance above the cell.
  const narrow={w:187,h:272}
  const buttons=[overlays[0],{left:39,right:148,top:231,bottom:267}]
  assert.deepEqual(oxygenDirection([131,25],narrow,rail,buttons),[1,0])
  assert.deepEqual(oxygenDirection([23,249],narrow,rail,buttons),[0,-1])
  assert.deepEqual(oxygenDirection([161,249],narrow,rail,buttons),[0,-1])
  assert.deepEqual(oxygenDirection([131,62],narrow,rail,buttons),[-1,0])
  for(const point of [[16,202],[26,212]]){
    const bounds={...narrow,controlTop:231}
    assert.deepEqual(oxygenDirection(point,bounds,rail,buttons),[0,1])
    assert.deepEqual(carbonLabelOffset(point,bounds,rail,buttons),[56,6])
  }
  assert.deepEqual(oxygenDirection([35,212],narrow,rail,buttons),[1,0])
  const layout={w:390,mobile:true,overview:{right:121,bottom:48}}
  const dock={left:341,right:380,top:12,bottom:126}
  assert.deepEqual(oxygenDirection([306,34],layout,dock),[-1,0])
  assert.deepEqual(oxygenDirection([306,148],layout,dock),[1,0])
  assert.deepEqual(oxygenDirection([220,34],layout,dock),[1,0])
  const short={...layout,w:320,h:175,controlTop:119}
  const guides=[{left:103,right:217,top:119,bottom:163}]
  for(const x of [57,65,78,95]){
    const point=[x,147]
    const [dx,dy]=carbonLabelOffset(point,short,dock,guides)
    assert.ok(x+dx>=21&&dx<=-30&&dy<=-35)
    assert.deepEqual(oxygenDirection(point,short,dock,guides),[-1,0])
  }
  assert.deepEqual(carbonLabelOffset([78,101],short,dock,guides),[46,-35])
  const zoom={left:271,right:311,top:12,bottom:126}
  for(const x of [223,233,247,258]){
    const [dx,dy]=carbonLabelOffset([x,147],short,zoom,guides)
    assert.ok(x+dx>=guides[0].right&&x+dx+21<=zoom.left)
    assert.ok(147+dy+14<guides[0].top)
    assert.deepEqual(oxygenDirection([x,147],short,zoom,guides),[1,0])
  }
  const taller={...short,h:234,controlTop:178}
  const lowerBar=[{...guides[0],top:178,bottom:222}]
  assert.deepEqual(carbonLabelOffset([223,206],taller,zoom,lowerBar),[46,-35])
  const phone={...layout,h:361}
  const bars=[{left:12,right:120,top:12,bottom:48},{left:138,right:252,top:305,bottom:349}]
  for(const y of [0,3,11,350,358,361]){
    const x=y<12?199:66
    const [dx,dy]=oxygenDirection([x,y],phone,dock,bars)
    assert.equal(dx,0)
    assert.ok(y+dy*36>=12&&y+dy*36<=phone.h-12)
  }
  assert.deepEqual(oxygenDirection([66,3],phone,dock,bars),[1,0])
  assert.deepEqual(oxygenDirection([199,358],phone,dock,bars),[1,0])
  const desktop={w:804,h:724},tools={left:40,right:90,top:254,bottom:469}
  const [dx,dy]=oxygenDirection([5,276],desktop,tools)
  assert.ok(5+36*dx>=11&&5+36*dx<tools.left-11)
  assert.equal(dy,1)
  assert.deepEqual(oxygenDirection([90,276],desktop,tools),[1,0])
  assert.deepEqual(oxygenDirection([120,276],desktop,tools),[1,0])
  for(const x of [5,20,35]){
    const [cx,cy]=carbonLabelOffset([x,320],desktop,tools)
    assert.equal(x+cx,tools.left/2)
    assert.equal(cy,-52)
  }
  assert.deepEqual(carbonLabelOffset([55,488],desktop,tools),[46,35])
  assert.deepEqual(carbonLabelOffset([360,145],{...layout,h:360},dock),[-46,35])
  assert.deepEqual(carbonLabelOffset([18,217],{...landscape,controlTop:231},rail),[46,-35])
  assert.deepEqual(carbonLabelOffset([5,180],desktop,tools),[46,-35])
  assert.deepEqual(carbonLabelOffset([45,66],layout),[46,35])
  assert.deepEqual(carbonLabelOffset([45,100],layout),[46,-35])
  assert.deepEqual(carbonLabelOffset([180,66],layout),[46,-35])
  assert.deepEqual(carbonLabelOffset([320,66],layout),[-46,-35])
}
for(const t of [0,.2,.379,.441,.55,.7,.979])assert.equal(carbonExchange(t),null)
assert.deepEqual(bloodPoint(0),bloodPoint(1))
assert.equal(circulation.scale(390,362,true),.98*362)
assert.equal(circulation.scale(860,740,false),1.16*740)
{
  const links=lessonLinks([{...circulation,articles:['aorta']},{...digestion,articles:['small','colon']}])
  assert.equal(links.size,6)
  for(const [article,step] of Object.entries({veins:1,heart:2,lungs:4,arteries:7,esophagus:2,stomach:3})){
    const food=['esophagus','stomach'].includes(article)
    const motion=food?digestion:circulation
    const link=links.get(article)
    assert.equal(link.step,step)
    assert.equal(link.total,motion.steps.length)
    const position=sharedMotion(link.href,food?'small':'aorta',motion)
    assert.equal(position.percent/100,motion.steps[step-1].at)
  }
}
assert.deepEqual(circulation.steps.map(s=>oxygenated(s.at)),[false,false,false,true,true,true,true,false])
const chambers=circulation.steps.filter(s=>s.chamber)
assert.deepEqual(chambers.map(s=>[s.at,s.chamber]),[
  [.20,'Right atrium'],[.24,'Right ventricle'],[.55,'Left atrium'],[.60,'Left ventricle']
])
// Both atria contract first, then both ventricles on each pass.
// Check forward and reverse seeks in both front and mirrored views.
for(const [start,end,exit] of [[.20,.24,.27],[.55,.60,.62]]){
  for(const column of [0,1]){
    const x=column?8:-8
    for(const f of [0,.25,.5,.75,1,.5,0]){
      const cell=chamberCell(start+(end-start)*f,column+(f>.5?2:0))
      assert.equal(cell.x,x)
      const expected=f===.5?.5:f<.5?0:1
      assert.ok(Math.abs(cell.lower-expected)<1e-9)
      assert.ok(Math.abs(cell.y-(-8+16*f*f*(3-2*f)))<1e-9)
      assert.equal(cell.opacity,1)
      assert.equal(cell.opening,f===0||f===1?0:1)
    }
    // Project the dot center onto a moving leaflet. The other leaflet
    // mirrors this one. Include both strokes, even between slider ticks.
    let lastY=-Infinity
    for(let i=0;i<=200;i++){
      const {y,radius,opening}=chamberCell(start+(end-start)*i/200,column)
      const {gap,drop}=valveTip(opening)
      const u=Math.max(0,Math.min(1,(4*(4-gap)+y*drop)/16))
      const distance=Math.hypot(4+u*(gap-4),y-u*drop)
      assert.ok(y>lastY&&radius>=2.39)
      assert.ok(distance>radius+.5+1) // white cell rim and dark leaflet outline
      lastY=y
    }
    // The atrium narrows before the cell reaches the valve. Check the
    // curved roof and inner wall throughout that squeeze, in both views.
    for(let i=0;i<=100;i++){
      const t=start+(end-start)*i/200
      const {x,y,radius}=chamberCell(t,column)
      const height=chamberPulse(t)[0],width=1-.55*(1-height)
      const clearance=radius+.5+.75*width
      assert.ok(Math.abs(x)-2*width>clearance)
      for(let j=0;j<=50;j++){
        const u=j/50,v=1-u
        const px=(15*v*v+34*u*v+2*u*u)*width
        const py=-(2*v*v+36*u*v+13*u*u)*height
        assert.ok(Math.hypot(px-Math.abs(x),py-y)>clearance)
      }
    }
    // Follow the chamber wall through the squeeze. Include both the
    // white rim of the dot and the outline of the curved outer wall.
    for(let i=0;i<=50;i++){
      const t=end+(exit-end)*i/50
      const {x,y,radius}=chamberCell(t,column+2)
      const height=chamberPulse(t)[1],width=1-.55*(1-height)
      assert.equal(Math.sign(x),column?1:-1)
      assert.ok(y-radius-.5*height>2*height)
      for(let j=0;j<=50;j++){
        const u=j/50,v=1-u
        const px=(15*v*v+29*u*v+2*u*u)*width
        const py=(2*v*v+29*u*v+15*u*u)*height
        assert.ok(Math.hypot(px-Math.abs(x),py-y)>radius+.5*height+.75*width)
      }
    }
    assert.ok(Math.abs(chamberCell((end+exit)/2,column+2).opacity-.5)<1e-9)
    assert.equal(chamberCell(exit,column+2).opacity,0)
  }
}
for(const t of [.53,.54,.55,.54,.53]){
  assert.ok(Math.abs(chamberCell(t,1).opacity-(t-.53)/.02)<1e-9)
}
let previousGap=-1
for(let i=0;i<=20;i++){
  const {gap,drop}=valveTip(i/20)
  assert.ok(gap>previousGap&&drop>=0&&drop<=4)
  assert.ok(Math.abs(Math.hypot(4-gap,drop)-4)<1e-9)
  previousGap=gap
}
assert.ok(Math.abs(previousGap-4)<1e-9)
for(const t of [0,.2,.24,.32,.4,.55,.6,.64,1])assert.deepEqual(chamberPulse(t),[1,1])
for(const t of [.22,.575])assert.deepEqual(chamberPulse(t),[.65,1])
for(const t of [.28,.62,.28])assert.deepEqual(chamberPulse(t),[1,.65])
// Keep the source palette intact while zooming, rewinding or hiding Guides.
{
  const items=[{key:'lungs'},{name:'arteries_thorax'},{name:'veins_thorax'},{group:'skin'},
    {key:'heart'},{name:'coronary_arteries'},{name:'aorta'}]
  const original=Object.freeze([1,'ed9a91',.43,2])
  for(const d of items)d.style=original
  const focus=chamberFocus(items)
  for(const {at} of chambers){
    assert.equal(focus(at,true,1),false)
    assert.equal(focus(at,true,2),true)
    const partial=items.map(d=>d.style[2])
    assert.equal(focus(at,true,5),true)
    assert.equal(focus(at,true,5),false)
    for(const [i,d] of items.entries()){
      if(i>=4)assert.equal(d.style,original)
      else{
        assert.ok(0<d.style[2]&&d.style[2]<partial[i]&&partial[i]<original[2])
        assert.deepEqual([d.style[0],d.style[1],d.style[3]],[1,'ed9a91',2])
      }
    }
    for(const args of [[.4,true,5],[.7,true,5],[at,false,5],[at,true,1]]){
      focus(at,true,5)
      assert.equal(focus(...args),true)
      assert.ok(items.every(d=>d.style===original))
    }
  }
}
for(const [w,h,mobile,compactLandscape] of [[320,267,true,false],[295,272,true,true],[800,730,false,false]]){
  for(const yaw of [0,Math.PI]){
    const rot=transform(yaw,0),layout={w,h,mobile,compactLandscape,rot}
    const xy=t=>project(bloodPoint(t),{rot,center:circulation.mid},circulation.scale(w,h,mobile),w/2,h/2)
    for(const step of chambers){
      const other=chambers.find(s=>s.at===step.partner)
      assert.equal(other.partner,step.at)
      const position=s=>chamberLabel(s,xy(s.at),layout,xy(s.at),xy(s.partner))
      assert.deepEqual(position(step),position(other))
      const key=s=>chamberKey(s,position(s),layout,xy(s.at))
      assert.equal(key(step).x,key(other).x)
      assert.equal(key(step).y,key(other).y)
    }
    for(const step of circulation.steps){
      const point=project(bloodPoint(step.at),{rot,center:circulation.mid},circulation.scale(w,h,mobile),w/2,h/2)
      const label=chamberLabel(step,point,layout)
      if(!step.chamber){assert.equal(label,null);continue}
      const icon=chamberKey(step,label,layout,point)
      assert.equal(icon.active,(yaw===0?[0,2,1,3]:[1,3,0,2])[chambers.indexOf(step)])
      const dock={top:icon.y-20,bottom:icon.y+20,left:icon.x-20,right:icon.x+20}
      assert.notEqual(chamberKey(step,label,{...layout,dock},point)?.y,icon.y)
      const radius=18*icon.scale
      assert.equal(radius,36)
      assert.ok(icon.y+radius<=h&&icon.x>=radius&&icon.x<=w-radius)
      assert.ok(Math.abs(Math.abs(icon.y-label.ty)-18-radius)<1e-9)
      assert.equal(chamberKey(step,label,{...layout,controlTop:60,overview:{bottom:42}},point),null)
      const {side,tx,ty}=label
      assert.ok((tx-point[0])*side>=23)
      assert.ok(tx+61*side>=0&&tx+61*side<=w)
      assert.ok(ty>=70&&ty<h-60)
      assert.equal(chamberLabel(step,[-1,0],layout),null)
    }
  }
}
// At the outer edges shrink the key before the valve tips get clipped.
for(const side of [-1,1]){
  const layout={w:390,h:360,rot:transform(0,0)}
  for(const [inset,radius] of [[39,36],[38,28],[30,24],[26,18]]){
    const x=side===1?layout.w-inset:inset
    const label={tx:x-side*26,ty:100,side}
    const key=chamberKey(chambers[0],label,layout,[195,100])
    assert.equal(key.scale*18,radius)
  }
}
// A 360px landscape split leaves only 187px for the entire route.
for(const yaw of [0,Math.PI]){
  const rot=transform(yaw,0)
  const layout={w:187,h:272,rot,mobile:true,compactLandscape:true,controlTop:231,overview:{bottom:43}}
  const xy=t=>project(bloodPoint(t),{rot,center:circulation.mid},112,93.5,136)
  for(const step of chambers){
    const point=xy(step.at),partner=xy(step.partner)
    const label=chamberLabel(step,point,layout,point,partner)
    assert.ok(label&&(label.ty>=point[1]+34||label.tx>=point[0]+23)&&label.tx+61<=177)
    assert.deepEqual(label,chamberLabel(step,partner,layout,partner,point))
    const key=chamberKey(step,label,layout,point)
    assert.ok(key&&key.y+18*key.scale<=layout.controlTop)
  }
}
// On a 360 × 320 phone the camera follows the cell at five zoom clicks.
// Keep the diagram in place as the cell crosses either valve.
{
  const layout={w:187,h:272,rot:transform(0,0),mobile:true,compactLandscape:true,controlTop:231,overview:{bottom:43}}
  const scale=circulation.scale(187,272,true,231,45),zoom=1.27**5
  for(const [start,end] of [[20,25],[55,61]]){
    let position
    for(let i=start;i<=end;i++){
      const t=i/100,step=circulation.steps.findLast(s=>s.from<=t)
      const center=circulation.target(bloodPoint(t),zoom,layout.rot,(231-272*.437-18)/scale)
      const xy=time=>project(bloodPoint(time),{rot:layout.rot,center},scale*zoom,93.5,272*.437)
      const label=chamberLabel(step,xy(step.at),layout,xy(t),xy(step.partner))
      assert.ok(label&&label.ty-xy(t)[1]>=34)
      const key=chamberKey(step,label,layout,xy(t))
      assert.ok(key&&key.y+key.scale*18<=231)
      position??=[key.x,key.y,key.scale]
      assert.deepEqual([key.x,key.y,key.scale],position)
    }
  }
}
// At 320 × 480 keep the chamber key visible between Overview and Guides
// while following the cell at maximum zoom.
{
  const layout={w:320,h:194,mobile:true,rot:transform(0,0),overview:{bottom:48},controlTop:138}
  for(const step of chambers){
    for(const y of [75,81,88,100]){
      const point=[160,y]
      const label=chamberLabel(step,point,layout)
      const key=chamberKey(step,label,layout,point)
      assert.equal(key.scale,24/18)
      assert.ok(key.y+24<=layout.controlTop&&key.y-24>=layout.overview.bottom+4)
      assert.ok(key.y-label.ty>=42)
      const short={...layout,controlTop:126}
      const tight=chamberKey(step,chamberLabel(step,point,short),short,point)
      assert.equal(tight.scale,1)
      assert.ok(tight.y+18<=short.controlTop)
    }
  }
}
// When a short phone gains height, a smaller key may fit above Guides.
// Keep the larger diagram beside the bar for the entire valve crossing.
for(const yaw of [0,Math.PI])for(const h of [175,184,194]){
  const bar={left:102.9375,right:217.0625},dock={left:271,right:311,top:12,bottom:126}
  const layout={w:320,h,mobile:true,rot:transform(yaw,0),controlTop:h-56,overview:{bottom:48},bar,dock}
  for(const pair of [chambers.slice(0,2),chambers.slice(2)]){
    let previous
    for(const step of pair){
      const point=[160,54]
      const label=chamberLabel(step,point,layout)
      const key=chamberKey(step,label,layout,point)
      const radius=18*key.scale
      // The side without the zoom rail has room for the full-size key.
      assert.equal(radius,label.side<0?36:24)
      assert.ok(key.y+radius<=layout.controlTop||key.x+radius<bar.left||key.x-radius>bar.right)
      assert.ok(key.x+radius<dock.left&&key.y+radius<layout.h)
      assert.ok(key.y-radius>=label.ty+18)
      previous??=[key.x,key.y]
      assert.deepEqual([key.x,key.y],previous)
      const blocked=chamberKey(step,label,{...layout,bar:{left:0,right:320}},point)
      if(h===175)assert.equal(blocked,null)
      else assert.ok(blocked.y+18*blocked.scale<=layout.controlTop)
    }
  }
}
// At 765 × 580 the right ventricle passes behind Guides on the way
// to the lung. Its caption must clear both the bar and the zoom buttons.
{
  const layout={w:396,h:518,rot:transform(0,0),controlTop:443,toolEdge:68,overview:{bottom:74}}
  const step=circulation.steps.find(s=>s.chamber==='Right ventricle')
  for(const anchor of [[70,490],[145,420],[200,25]]){
    const {tx,ty,side}=chamberLabel(step,anchor,layout,[201,222])
    assert.ok(ty+20<layout.controlTop&&ty-18>layout.overview.bottom)
    assert.ok(Math.min(tx,tx+61*side)>layout.toolEdge)
  }
}
// Follow the departing cell at maximum zoom from tilted views.
for(const pitch of [-.99,0,.99])for(const yaw of [0,1.2,2.4,3.6,4.8]){
  const rot=transform(yaw,pitch)
  const layout={w:320,h:267,mobile:true,compactLandscape:false,rot}
  for(const percent of [22,24,29,32,35,37,53,57,60,63]){
    const t=percent/100,step=circulation.steps.findLast(s=>s.from<=t)
    const center=circulation.target(bloodPoint(t),6)
    const xy=at=>project(bloodPoint(at),{rot,center},6*circulation.scale(320,267,true),160,133.5)
    const cell=xy(t),anchor=xy(step.at),label=chamberLabel(step,anchor,layout,cell,xy(step.partner))
    if(anchor[1]>layout.h){
      assert.equal(label,null)
      continue
    }
    assert.ok(label)
    const along=(cell[0]-label.tx)*label.side
    assert.ok(along < -17||along>78||Math.abs(cell[1]-label.ty)>=33.99)
  }
}
assert.ok(bloodPoint(.2)[0]<0&&bloodPoint(.55)[0]>0)
assert.deepEqual(bloodPoint(.38),bloodPoint(.44))
for(const t of [.4,.41,.44])assert.deepEqual(carbonExchange(t),{outward:true,phase:1})
// Allow time to see oxygen enter before the cell brightens at the lung.
for(const speed of [1,.5]){
  const advance=(start,ms,stop=1)=>advanceMotion(circulation.steps,start,ms/speed,stop,speed)
  // Keep the cell moving at the same pace across the caption change
  // until it reaches the ventricle. The following leg can then speed up.
  for(const [entry,change,arrival,ms] of [[.20,.23,.24,1000],[.55,.58,.60,1200]]){
    const half=(arrival-change)/2
    assert.ok(Math.abs(advance(change-half,ms)-(change+half))<1e-10)
    assert.ok(Math.abs(advance(entry,ms*(arrival-entry)/(arrival-change))-arrival)<1e-10)
    assert.equal(advance(change,ms+100,arrival),arrival)
    assert.ok(Math.abs(advance(change,ms+100)-advance(arrival,100))<1e-10)
  }
  const halfway=advance(.38,750)
  assert.ok(Math.abs(oxygenOffset(halfway)-18)<1e-8)
  assert.equal(oxygenated(halfway),false)
  assert.equal(advance(.38,1600,.4),.4)
  assert.ok(Math.abs(advance(.38,1600)-advance(.4,100))<1e-10)
  assert.ok(Math.abs(advance(halfway,850)-advance(.38,1600))<1e-10)
}
// The white trail resets at every change of vessel. Its interior
// points should reuse the projected bends, even after seeking backward.
for(const [from,to] of [[0,.2],[.2,.4],[.4,.55],[.55,.7],[.7,1]]){
  for(let j=99;j>=0;j--){
    const t=from+(to-from)*j/100
    let calls=0
    const {leg,point,tail}=bloodRoute(t,p=>{calls++;return p.slice()})
    assert.equal(calls,leg.length+2)
    assert.deepEqual(leg[0],bloodPoint(from))
    assert.deepEqual(leg.at(-1),bloodPoint(to))
    assert.deepEqual(tail[0],bloodPoint(Math.max(from,t-.055)))
    assert.deepEqual(point,bloodPoint(t))
    assert.equal(tail.at(-1),point)
    assert.ok(tail.slice(1,-1).every(p=>leg.includes(p)))
  }
}
assert.deepEqual(bloodPoint(.98),bloodPoint(1))
// The camera should not snap at the shoulder or pulmonary bends. Keep
// each key reading stop fixed even as the connecting segments turn.
for(const t of [.14,.16,.18,.29,.33,.49,.65,.74,.78]){
  const p=bloodPoint(t),a=bloodPoint(t-.0001),b=bloodPoint(t+.0001)
  const dot=p.reduce((n,v,k)=>n+(v-a[k])*(b[k]-v),0)
  assert.ok(dot/(distance(a,p)*distance(b,p))>Math.cos(Math.PI/12),String(t))
}
for(const [t,p] of [[.20,[-.018,1.32,.024]],[.24,[.005,1.285,.053]],
  [.55,[.035,1.321,.005]],[.60,[.047,1.275,.046]],[.70,[.004,1.391,.014]]]){
  assert.ok(distance(bloodPoint(t),p)<1e-12)
}
for(let i=1;i<=1000;i++){
  const p=bloodPoint(i/1000)
  assert.ok(distance(p,bloodPoint((i-1)/1000))<.005)
  assert.deepEqual(circulation.target(p,1),circulation.mid)
  assert.ok(distance(circulation.target(p,4),p)<.03)
}
for(const {steps} of [bileMotion,circulation,eggMotion,jawMotion,elbowMotion,swallowMotion,ankleMotion,wristMotion,hipMotion,kneeMotion]){
  let progress=0
  for(let i=0;i<=1000;i++){
    const t=i/1000
    assert.equal(stepIndex(steps,motionPercent(t)/100),stepIndex(steps,t))
  }
  const visible=steps.map(()=>0)
  // The two ventricular approaches add 800 ms and 200 ms respectively.
  const frames=Math.max(200,steps.length*32)+(steps===circulation.steps?10:0)
  for(let frame=0;frame<frames&&progress<1;frame++){
    visible[stepIndex(steps,progress)]+=100
    const next=advanceMotion(steps,progress,100)
    const half=advanceMotion(steps,progress,100,1,.5)
    assert.ok(Math.abs(advanceMotion(steps,half,100,1,.5)-next)<1e-10)
    assert.ok(next>progress&&next<=1)
    progress=next
  }
  assert.equal(progress,1)
  assert.ok(visible.slice(0,-1).every(ms=>ms>=2900))
  for(const speed of [1,.5]){
    assert.deepEqual(cycleFrame(steps,.99999,null,160,1,speed,false),{progress:1,held:null})
    assert.deepEqual(cycleFrame(steps,.99999,null,160,1,speed,true),{progress:1,held:0})
    assert.deepEqual(cycleFrame(steps,1,2900,99,1,speed,true),{progress:1,held:2900+99*speed})
    assert.deepEqual(cycleFrame(steps,1,2950,100,1,speed,true),{progress:0,held:null})
    assert.ok(cycleFrame(steps,0,null,100,1,speed,true).progress>0)
  }
  assert.equal(advanceMotion(steps,1,160),1)
  assert.equal(advanceMotion(steps,.42,0),.42)
  assert.equal(new Set(steps.map(step=>step.text)).size,steps.length)
  for(const [i,{at,from,text,plain}] of steps.entries()){
    // Hidden diagrams must not leave instructions pointing at missing marks.
    assert.doesNotMatch(plain??text,/gold|dotted/i)
    if(plain)assert.ok(plain.trim().length>0)
    if(i){
      const start=steps[i-1].at
      assert.equal(advanceMotion(steps,start,60000,at),at)
      assert.equal(advanceMotion(steps,at-.00001,160,at),at)
      assert.equal(advanceMotion(steps,at-.00001,160,at,.5),at)
      assert.equal(advanceMotion(steps,at,160,at),at)
    }
    assert.equal(stepIndex(steps,at),i)
    assert.equal(stepIndex(steps,from),i)
    assert.equal(stepTarget(steps,stepTarget(steps,at,1),-1),at)
    assert.equal(stepTarget(steps,from,1),steps[(i+1)%steps.length].at)
  }
}

// The foremost point can be at the tooth sockets. Keep the marker
// below them and within 0.1 mm of the moving bone in both references.
function checkChin({vertices,indices},t,sex){
  const point=new Vector3(...chinAt(t,sex)),face=new Triangle(),hit=new Vector3()
  if(t===0)assert.ok(point.y<1.515&&point.z>.055)
  for(let i=0;i<indices.length;i+=3){
    face.a.fromArray(vertices,indices[i]*7)
    face.b.fromArray(vertices,indices[i+1]*7)
    face.c.fromArray(vertices,indices[i+2]*7)
    if(face.closestPointToPoint(point,hit).distanceTo(point)<.0001)return
  }
  assert.fail('Chin marker missed the '+sex+' mandible at '+t)
}

export function checkChinMotion(scene,jaw,sex){
  for(let frame=0;frame<=40;frame++){
    const t=frame/40
    scene.move(t)
    checkChin(jaw,t,sex)
  }
}

export function checkJawMesh(name,raw,indices){
  const n=raw.byteLength/12,m=indices.byteLength/2
  const source=new DataView(raw.buffer),vertices=new Float32Array(n*7)
  for(let k=0;k<n;k++)for(let axis=0;axis<3;axis++){
    vertices[k*7+axis]=source.getInt16(k*12+axis*2,true)/36000+(axis===1?.86:0)
    vertices[k*7+3+axis]=source.getInt8(k*12+6+axis)/127
  }
  const original=vertices.slice(),part={name,vertices,indices:new Uint16Array(indices.buffer)}
  const mask=jawMask(part),scene=jawScene([part]),moved=scene.items[0].vertices
  if(name==='teeth'){
    const [lower,upper]=scene.items
    assert.deepEqual(lower.indices,part.indices.filter(i=>mask[i]))
    assert.deepEqual(upper.indices,part.indices.filter(i=>!mask[i]))
    assert.equal(upper.vertices,upper.rest)
    assert.equal(upper.vertices,part.vertices)
    assert.equal(lower.paintedBone,true)
    assert.notEqual(lower.style,part.style)
  }
  const rest=moved.slice()
  assert.deepEqual(scene.items[0].rest,rest)
  assert.notEqual(scene.items[0].rest,moved)
  assert.deepEqual(rest.subarray(0,original.length),original)
  assert.ok(mask.includes(0)&&mask.includes(1))
  if(name==='mandible'){
    const faces=scene.items[0].indices
    scene.move(.5)
    const y=jawMotion.fitChin(.437*194,320,194,137)
    const scale=jawMotion.scale(320,194,true)
    assert.ok(faces.every(i=>y+(jawMotion.mid[1]-moved[7*i+1])*scale<=132))
    const isolated=jawSurface(part)
    assert.deepEqual(isolated.indices,faces)
    assert.deepEqual(isolated.vertices,rest)
    assert.equal(faces.length,part.indices.filter(i=>mask[i]).length*16)
    assert.ok(faces.every(i=>i>=n||mask[i]))
    assert.ok(rest.length>original.length)
    checkChinMotion(scene,scene.items[0],'male')
  }
  scene.move(.5)
  for(let k=0;k<n;k++){
    const j=k*7
    if(!mask[k])assert.equal(moved[j+1],original[j+1])
    if(name==='teeth'&&vertices[j+1]<1.527)assert.ok(moved[j+1]<original[j+1])
    if(name==='teeth'&&vertices[j+1]>1.55)assert.equal(mask[k],0)
  }
  for(let k=0;k<m;k+=3){
    const [a,b,c]=part.indices.subarray(k,k+3)
    assert.equal(mask[a],mask[b])
    assert.equal(mask[b],mask[c])
  }
  // The added surface must rotate rigidly with the source landmarks.
  for(let j=original.length;j<rest.length;j+=7){
    const distance=(v,pose)=>Math.hypot(v[j+1]-pose.y,v[j+2]-pose.z)
    assert.ok(Math.abs(distance(rest,restPose)-distance(moved,widePose))<1e-6)
  }
  scene.move(1)
  assert.deepEqual(moved,rest)
  assert.deepEqual(vertices,original)
}

const toe=point('feet',[.1,.02,.13]),heel=point('feet',hipHeel)
const shin=point('shin',[.08,.44,-.02])
const leg=ankleScene([shin,toe,heel,point('feet',ankle)])
const footLength=distance(toe.vertices,heel.vertices)
for(let i=0;i<=100;i++){
  const t=i/100
  leg.move(t)
  const [fixed,front,back,centre]=leg.items.map(d=>d.vertices)
  assert.equal(fixed,shin.vertices)
  assert.ok(distance(centre,ankle)<1e-6)
  assert.ok(Math.abs(distance(front,back)-footLength)<1e-6)
  if(i>50){
    const trace=heelTrail(t)
    assert.ok(distance(trace.at(-1),back)<1e-6)
    assert.ok((trace.at(-1)[1]-trace[0][1])*(i<=75?1:-1)>0)
    if(i<=75)assert.ok(distance(trace[0],hipHeel)<1e-6)
  }
  if(i%50===0)assert.deepEqual(front,toe.vertices)
  else if(i<50)assert.ok(front[1]>toe.vertices[1]&&back[1]<heel.vertices[1])
  else assert.ok(front[1]<toe.vertices[1]&&back[1]>heel.vertices[1])
}

const finger=point('hands',[.278,.733,.093])
const movingHand=wristScene([lower,finger,point('hands',wrist),point('hands',palmAt(0))])
for(let i=0;i<=100;i++){
  movingHand.move(i/100)
  const [fixed,tip,pivot,palm]=movingHand.items.map(d=>d.vertices)
  assert.ok(distance(palm,palmAt(i/100))<1e-6)
  assert.equal(fixed,lower.vertices)
  assert.ok(distance(pivot,wrist)<1e-6)
  assert.ok(Math.abs(distance(tip,wrist)-distance(finger.vertices,wrist))<1e-6)
  if(i%50===0)assert.deepEqual(tip,finger.vertices)
  else assert.equal(tip[2]>finger.vertices[2],i<50)
}

// Returning toward rest does not change sides until the joint crosses zero.
for(const motion of [hipMotion,wristMotion,ankleMotion]){
  const [positive,negative]=motion===ankleMotion?['Toes up','Toes down']:['Flexion','Extension']
  assert.deepEqual([0,.25,.4,.5,.75,.9,1].map(motion.pose),
    ['Neutral',positive,positive,'Neutral',negative,negative,'Neutral'])
  for(let i=0;i<=1000;i++){
    assert.equal(motion.pose(i/1000)==='Neutral',motion.measure(i/1000)==='0°')
  }
}
assert.deepEqual(wristMotion.steps.map(({at})=>wristMotion.measure(at)),['0°','30°','0°','30°','0°'])
assert.deepEqual(ankleMotion.steps.map(({at})=>ankleMotion.measure(at)),['0°','15°','0°','25°','0°'])
for(const [scene,pivot,tip,rotation] of [[leg,ankle,toe,tilt],[movingHand,wrist,finger,bend]]){
  for(let i=0;i<=100;i++){
    const t=i/100
    scene.move(t)
    const arc=tipArc(pivot,tip.vertices,rotation(t))
    assert.ok(distance(arc[0],tip.vertices)<1e-6)
    assert.ok(distance(arc.at(-1),scene.items[1].vertices)<1e-6)
    const trail=tipTrail(pivot,tip.vertices,rotation,t)
    assert.ok(distance(trail.at(-1),scene.items[1].vertices)<1e-6)
    for(const p of trail)assert.ok(Math.abs(distance(p,pivot)-distance(tip.vertices,pivot))<1e-6)
  }
  const outgoing=tipTrail(pivot,tip.vertices,rotation,.125)
  const returning=tipTrail(pivot,tip.vertices,rotation,.375)
  assert.ok(distance(outgoing.at(-1),returning.at(-1))<1e-6)
  assert.ok(distance(outgoing[0],returning[0])>.03)
}


const {compactKneecap,flex:kneeFlex,kneeGuideRatio}=await import('../docs/knee-motion.js')
// Keep the kneecap landmark clear of the landscape zoom stack for
// the complete glide without following it back and forth on playback.
assert.equal(kneeMotion.target(null,1,true),kneeMotion.mid)
assert.equal(kneeMotion.target(null,6,false),kneeMotion.mid)
for(const width of [167,203,295]){
  for(const zoom of [1,2,3,4,5,6]){
    const scale=kneeMotion.scale(width,272)*zoom
    const view={rot:transform(kneeMotion.yaw,0),center:kneeMotion.target(null,zoom,true)}
    for(const p of tipArc(kneePivot,[.082,.46,.012],kneeFlex(.5)*.45)){
      const [x,y]=project(p,view,scale,width/2,272*.437)
      assert.ok(x>52&&x<width-8&&y>50&&y<216)
    }
  }
}
// A zoomed sweep must stop before the toolbar on either side.
for(const side of [-1,1]){
  const tools=side<0?{left:341,right:380}:{left:10,right:49}
  const ratio=kneeGuideRatio(195,140,390,305,side,2200,tools)
  const edge=195-side*.158*2200*ratio
  assert.ok(Math.abs(edge-(side<0?332:58))<1e-6)
}
// Keep the knee arrow in view at every stop, in either profile.
for(const [width,height] of [[167,272],[320,234],[390,361],[804,724]]){
  for(const side of [-1,1]){
    const x=width*.48,y=height*.4,barTop=height-56
    const scale=kneeMotion.scale(width,height)
    assert.equal(kneeGuideRatio(x,y,width,barTop,side,scale),1)
    const zoomed=scale*3
    const ratio=kneeGuideRatio(x,y,width,barTop,side,zoomed)
    assert.ok(ratio>0&&ratio<1)
    const view={rot:transform(-side*kneeMotion.yaw,0),center:kneePivot}
    const tip=[kneePivot[0],kneePivot[1]-.14,kneePivot[2]]
    for(let step=1;step<100;step++){
      const angle=kneeFlex(step/100)
      const sign=step<50?1:-1
      for(const point of tipArc(kneePivot,tip,angle-sign*.56,-sign*.35,.018)){
        const [a,b]=project(point,view,zoomed*ratio,x,y)
        assert.ok(a>8&&a<width-8&&b>8&&b<barTop-8)
      }
    }
  }
}
// The landscape toolbar is on the left. Keep the muscle name above it
// or clear of its right edge, and yield to the kneecap in tight views.
{
  const split={w:250,h:272,mobile:true,split:true}
  const cap=compactKneecap(108,110,272)
  assert.ok(cap.tx-51>=50&&cap.ty<272-64)
  assert.ok(kneePullLabel(102,62,110,-1,470,{...split,capY:cap.ty}))
  assert.equal(compactKneecap(102,110,272),null)
  assert.equal(compactKneecap(130,110,272),null)
  assert.equal(compactKneecap(108,185,272),null)
  const right=kneePullLabel(145,62,110,1,470,split)
  assert.ok(right&&145+right.dx+76<=split.w-8)
  const left=kneePullLabel(109,62,110,-1,470,split)
  assert.ok(left&&109+left.dx-76>=8)
  assert.equal(kneePullLabel(109,62,110,-1,470,{...split,capY:73}),null)
  assert.equal(kneePullLabel(109,78,120,-1,470,split),null)
  assert.equal(kneePullLabel(145,62,110,1,470,{...split,split:false}),null)
}
// The same knee angle needs a different cue on the way back.
assert.deepEqual(kneeMotion.steps.map(({at})=>kneePull(at)?.name),
  [undefined,'Hamstrings',undefined,'Quadriceps',undefined])
for(const [t,key] of [[.25,'hamstrings_l'],[.75,'quadriceps_l']]){
  const {anchor}=kneePull(t)
  // On short phones the two profiles share the space below Overview.
  for(const h of [165,166,184,192,193,212,227,234])for(const side of [1,-1]){
    const w=h<193?300:320
    const scale=kneeMotion.scale(w,h)
    const view={rot:transform(side*kneeMotion.yaw,0),center:kneeMotion.mid}
    const [x,y]=project(anchor,view,scale,w/2,h*.437)
    const [,joint]=project(kneePivot,view,scale,w/2,h*.437)
    const dir=t===.25?side:-side
    const tag=kneePullLabel(x,y,joint,dir,scale,{w,h,mobile:true})
    assert.ok(tag&&dir*tag.dx>=(h<193?6:12))
    const edge=x+tag.dx+dir*(tag.font===12?71:76)
    assert.ok(edge>=8&&edge<=w-54)
    assert.ok(y+tag.dy>=60&&y+tag.dy<joint-(h<193?6:18))
  }
  assert.ok(anchor.every((v,i)=>v>=meshes[key].min[i]&&v<=meshes[key].max[i]))
  assert.ok(anchor[1]>=.58)
  for(const [w,h] of [[320,234],[360,249],[320,267],[390,361]]){
    const scale=kneeMotion.scale(w,h)
    const view={rot:transform(kneeMotion.yaw,0),center:kneeMotion.mid}
    const [px,py]=project(anchor,view,scale,w/2,h*.437)
    const [,jy]=project(kneePivot,view,scale,w/2,h*.437)
    const dir=t===.25?1:-1
    const tag=kneePullLabel(px,py,jy,dir,scale,{w,h,mobile:true})
    assert.ok(tag&&dir*tag.dx>=12)
    const end=px+tag.dx+dir*(tag.font===13?76:86)
    assert.ok(end>=8&&end<=w-54)
    assert.ok(py+tag.dy>=60&&py+tag.dy<jy-32)
    assert.equal(kneePullLabel(px,10,jy,dir,scale,{w,h,mobile:true}),null)
  }
}

// The shin and foot stay together while the kneecap follows a shorter arc.
{
  const thigh=point('femur',kneePivot),cap=point('patella',[.082,.46,.012])
  const parts=[thigh,shin,heel,cap]
  const originals=parts.map(d=>d.vertices.slice())
  const scene=kneeScene(parts)
  assert.deepEqual(kneeMotion.steps.map(s=>kneeMotion.measure(s.at)),['0°','30°','60°','30°','0°'])
  for(let i=0;i<=100;i++){
    scene.move(i/100)
    const [fixed,lower,foot,p]=scene.items.map(d=>d.vertices)
    assert.deepEqual(fixed,originals[0])
    assert.ok(Math.abs(distance(lower,foot)-distance(originals[1],originals[2]))<1e-6)
    assert.ok(Math.abs(distance(foot,kneePivot)-distance(originals[2],kneePivot))<1e-6)
    if(i===50){
      assert.ok(foot[2]<-.35)
      assert.ok(p[1]<originals[3][1]&&p[2]>kneePivot[2])
    }
  }
  assert.deepEqual(parts.map(d=>d.vertices),originals)
  assert.deepEqual(scene.items.map(d=>d.vertices),originals)
}

// Check both resolutions against the original muscle attachments.
export function checkLimbMuscle(name,raw){
  const src=new DataView(raw.buffer),vertices=new Float32Array(raw.length/12*7)
  for(let i=0,j=0;i<raw.length;i+=12,j+=7){
    for(let k=0;k<3;k++){
      vertices[j+k]=src.getInt16(i+2*k,true)/36000+(k===1?.86:0)
      vertices[j+3+k]=src.getInt8(i+6+k)/127
    }
  }
  const original=vertices.slice(),style=[6,'da5441',1,0]
  const lower=name==='calf_l'||name==='shin_muscles_l'
  const arm=name==='forearm_muscles_l'||name==='hand_muscles_l'
  const build=arm?wristScene:lower?ankleScene:kneeScene
  const fixedY=arm ? .927 : lower ? .155 : .58
  const scene=build([],[{name,key:meshes[name].key,vertices,style}])
  const [item]=scene.items
  const v=item.vertices
  assert.equal(item.rest,vertices)
  assert.notEqual(item.rest,v)
  for(let i=0;i<=20;i++){
    const t=i/20
    scene.move(t)
    if(!arm&&(i===5||i===15))assert.equal(item.style[1]==='fa5b44',(i===5)===(name==='hamstrings_l'||name==='shin_muscles_l'))
    for(let j=0;j<v.length;j+=7){
      const y=original[j+1]
      if(y>=fixedY){
        assert.equal(v[j+1],y)
        assert.equal(v[j+2],original[j+2])
      }
      if(arm&&y<.853){
        const a=bend(t),z=original[j+2]-wrist[2]
        assert.ok(Math.abs(v[j+1]-(wrist[1]+Math.cos(a)*(y-wrist[1])+Math.sin(a)*z))<1e-6)
        assert.ok(Math.abs(v[j+2]-(wrist[2]-Math.sin(a)*(y-wrist[1])+Math.cos(a)*z))<1e-6)
      }
      if(lower&&y<.055){
        const a=tilt(t),z=original[j+2]-ankle[2]
        assert.ok(Math.abs(v[j+1]-(ankle[1]+Math.cos(a)*(y-ankle[1])+Math.sin(a)*z))<1e-6)
      }
      if(build===kneeScene&&y<.4&&i===10)assert.ok(v[j+2]<original[j+2])
      for(let k=0;k<3;k++)assert.ok(v[j+k]>=item.min[k]&&v[j+k]<=item.max[k])
      const norm=Math.hypot(v[j+3],v[j+4],v[j+5])
      const originalNorm=Math.hypot(original[j+3],original[j+4],original[j+5])
      if(originalNorm===0)assert.equal(norm,0)
      else assert.ok(Math.abs(norm-1)<.02,[name,i,j,norm])
    }
  }
  assert.deepEqual(vertices,original)
  assert.deepEqual(v,original)
  assert.equal(style[1],'da5441')
}

export function checkSwallowMesh(vertices,indices){
  // Test the actual wall faces against the moving ellipsoid up to
  // the open ring. The source tube ends in a closed cap there.
  const scene=swallowScene({vertices,indices,key:'esophagus'}, {})
  const [food,,wall]=scene.items
  const triangle=new Triangle(),zero=new Vector3(),hit=new Vector3()
  const ids=wall.indices
  const height=food.vertices[1]
  let width=0
  for(let k=0;k<food.vertices.length;k+=7)width=Math.max(width,food.vertices[k])
  const points=Array.from({length:wall.vertices.length/7},()=>new Vector3())
  for(let step=0;step<=88;step++){
    const [x,y,z]=scene.move(step/100),v=wall.vertices
    const sx=(food.vertices[0]-x)/height,sz=(food.vertices[2]-z)/height
    for(let k=0;k<points.length;k++){
      const j=k*7,dy=v[j+1]-y
      points[k].set((v[j]-x-dy*sx)/width,dy/height,(v[j+2]-z-dy*sz)/width)
    }
    for(let j=0;j<ids.length;j+=3){
      triangle.set(points[ids[j]],points[ids[j+1]],points[ids[j+2]])
      assert.ok(triangle.closestPointToPoint(zero,hit).lengthSq()>1,'Bite crosses wall at '+step+'%')
    }
  }
}

// The marker changes only inside the stomach and rewinds with the bite.
// Food stays between the teeth as the lower row rises. Scrubbing
// backwards must restore the same bite without replaying the animation.
{
  const mouth=digestion.steps[0].points
  for(const t of [.02,.06,.04,.08]){
    const [,y,z]=foodPoint(t)
    assert.ok(y>=mouth[1][1]&&z>=mouth[1][2])
  }
  assert.deepEqual(foodPoint(.08),mouth[1])
  assert.ok(foodPoint(.1)[1]<mouth[2][1])
  // Size the diagram for the open jaw, including at the end of a chew.
  for(const layout of [
    {w:320,h:194,mobile:true},{w:167,h:272,mobile:true,compactLandscape:true},
    {w:800,h:720,mobile:false}
  ]){
    const {w,h,mobile,compactLandscape}=layout
    const label=foodLabel(w/2,58,46,1,layout)
    const {x,y,scale}=chewingInset(label,46,layout)
    assert.ok(scale>1&&scale<=(mobile?1.6:2))
    assert.ok(x-17*scale>=(compactLandscape?50:0))
    assert.ok(x+17*scale<=w-(mobile&&!compactLandscape?52:0))
    assert.ok(y-8*scale>=label.ty+13)
    assert.ok(y+30*scale<=h-(compactLandscape?47:68))
    assert.equal(chewingInset({...label,ty:h-65},46,layout),null)
  }
  const paused=chewing(.02)
  assert.equal(paused.gap,5)
  assert.equal(chewing(.06).gap,5)
  assert.equal(chewing(.04).gap,16)
  assert.ok(chewing(0).spacing<chewing(0).radius)
  assert.ok(chewing(.08).spacing>2*chewing(.08).radius)
  // The second bite starts thinner. Its pieces stay put until the teeth
  // touch them again. Reopening cannot undo either crushing stroke.
  for(const start of [0,.04]){
    const open=chewing(start),closed=chewing(start+.02)
    for(let i=0;i<200;i++){
      const bite=chewing(start+i/10000)
      assert.equal(bite.spacing>open.spacing,bite.gap<2*open.height)
      assert.equal(chewing(start+.02+i/10000).spacing,closed.spacing)
    }
  }
  let previous=chewing(0)
  for(let i=1;i<100;i++){
    const bite=chewing(i/1000)
    assert.ok(bite.height*2<=bite.gap)
    assert.ok(bite.spacing>=previous.spacing&&bite.radius<=previous.radius)
    assert.ok(bite.opacity>0&&bite.opacity<=previous.opacity)
    previous=bite
  }
  for(const t of [.10,.12,.18,.34,1])assert.equal(chewing(t),null)
  assert.deepEqual(chewing(.02),paused)
}
{
  const stage=digestion.steps[3]
  const paused=absorption(stage,stage.at)
  assert.equal(paused.length,2)
  assert.ok(paused[0].inset[0]<-3&&paused[1].inset[0]>3)
  const last=new Map()
  for(let i=430;i<650;i++){
    for(const {inset:[x,y],point} of absorption(stage,i/1000)){
      assert.ok(Math.hypot(x,y)+4<=16.5)
      const key=point.join(',')
      if(last.has(key))assert.ok(x<last.get(key))
      last.set(key,x)
    }
  }
  assert.equal(last.size,4)
  assert.deepEqual(absorption(stage,stage.at),paused)
}
{
  const stage=digestion.steps[4]
  const last=new Map()
  for(let i=650;i<900;i++){
    const drops=absorption(stage,i/1000)
    for(const {inset:[x,y],point} of drops){
      const key=point.join(',')
      assert.ok(Math.hypot(x,y)+5.6<=17.4)
      if(last.has(key))assert.ok(Math.abs(x)>last.get(key))
      last.set(key,Math.abs(x))
    }
  }
  assert.equal(last.size,4)
}
for(const t of [0,.34,.649,.9,1])assert.equal(colonMix(t),null)
{
  const paused=colonMix(.74)
  let previous=colonMix(.65)
  assert.equal(previous.fill,'rgb(218,117,9)')
  assert.equal(previous.radius,1.5)
  assert.deepEqual(colonMix(.66),previous)
  assert.ok(paused.radius>0&&paused.radius<previous.radius)
  for(let i=651;i<900;i++){
    const mix=colonMix(i/1000)
    assert.ok(mix.radius<=previous.radius&&mix.offset<=previous.offset)
    previous=mix
  }
  assert.equal(previous.radius,0)
  assert.equal(previous.fill,'rgb(120,71,42)')
  assert.deepEqual(colonMix(.74),paused)
}
// A zoomed drop fades before it clips against the landscape controls.
{
  const view={w:167,h:272,compactLandscape:true}
  assert.deepEqual([45,48,51,54,70].map(x=>absorptionVisibility(x,120,view)),[0,0,.5,1,1])
  assert.deepEqual([1,10,225,228,240].map(y=>absorptionVisibility(68,y,view)),[0,1,1,.5,0])
  assert.equal(absorptionVisibility(164,120,view),0)
  assert.equal(absorptionVisibility(40,120,{...view,compactLandscape:false}),1)
}
// The camera can carry the two earlier drops behind the zoom controls.
{
  const stage=digestion.steps[4]
  const [a,b]=foodPoint(stage.at)
  const screen=([x,y])=>[83+(x-a)*1300,142+(b-y)*1300]
  const phone={w:320,h:175,mobile:true,overview:{right:120,bottom:48}}
  // Follow the first turn at high zoom. The original release passes
  // under Guides before the next regular release begins.
  const [turnX,turnY]=foodPoint(.71)
  const turn=([x,y])=>[160+(x-turnX)*756,64+(turnY-y)*756]
  const early=absorption(stage,.71,1,756)
  assert.equal(early.length,1)
  assert.equal(absorptionVisibility(...turn(early[0].point),phone),0)
  const bend=closeWaterDrop(stage,.71,turn,1,phone,early)
  const [bx,by]=turn(bend.point)
  assert.equal(bend.opacity,1)
  assert.equal(absorptionVisibility(bx+bend.dx,by+bend.dy,phone),1)
  assert.equal(closeWaterDrop(stage,.71,turn,1,{...phone,h:350},early),null)
  assert.equal(closeWaterDrop(stage,.71,turn,1,{...phone,compactLandscape:true},early),null)
  // At the last bend both earlier drops can be above the canvas.
  // Scrubbing in either direction should reveal the same release site.
  for(const progress of [.85,.86,.87,.88,.85]){
    const [cx,cy]=foodPoint(progress)
    const follow=([x,y])=>[160+(x-cx)*756,64+(cy-y)*756]
    const active=absorption(stage,progress,1,756)
    assert.ok(active.length>0&&active.length<3)
    assert.ok(active.every(p=>follow(p.point)[1]<0))
    const last=closeWaterDrop(stage,progress,follow,1,phone,active)
    assert.deepEqual(last.point,foodPoint(stage.from+.735*(stage.end-stage.from)))
    const [lx,ly]=follow(last.point)
    assert.ok(last.opacity>.9&&last.dx<0)
    assert.equal(absorptionVisibility(lx+last.dx,ly+last.dy,phone),1)
    assert.equal(closeWaterDrop(stage,progress,()=>[160,64],1,phone,active),null)
  }
  const portrait=([x,y])=>[160+(x-a)*756,64+(b-y)*756]
  const particles=absorption(stage,stage.at,1,756)
  const [px,py]=portrait(particles[1].point)
  assert.equal(absorptionVisibility(px+particles[1].dx,py+particles[1].dy,phone),0)
  const visible=closeWaterDrop(stage,stage.at,portrait,1,phone,particles)
  const [vx,vy]=portrait(visible.point)
  assert.equal(visible.opacity,1)
  assert.equal(absorptionVisibility(vx+visible.dx,vy+visible.dy,phone),1)
  assert.equal(closeWaterDrop(stage,stage.at,portrait,1,{...phone,overview:null},particles),null)
  const drop=closeWaterDrop(stage,stage.at,screen,1)
  assert.equal(drop.opacity,1)
  const [x,y]=screen(drop.point)
  assert.ok(x>54&&x+drop.dx<83&&y+drop.dy<125)
  assert.equal(closeWaterDrop(stage,stage.at,screen,-1),null)
  assert.equal(closeWaterDrop(stage,stage.at,()=>[70,140],1),null)
  for(let i=650;i<=900;i++){
    const extra=closeWaterDrop(stage,i/1000,screen,1)
    if(!extra)continue
    assert.deepEqual(extra.point,drop.point)
    assert.ok(absorption(stage,i/1000).length<3)
  }
}
// The same caption position covers the full bowel route in front and
// rear views, with room for particles between the marker and the label.
for(const [w,h] of [[320,176],[320,194],[320,212],[320,234],[320,258],[390,361],[804,724]])for(const side of [1,-1]){
  const layout={w,h,mobile:w<500,overview:{right:121,bottom:48}}
  const scale=digestion.scale(w,h)
  const project=([x,y])=>[w/2+side*x*scale,h/2+(1.188-y)*scale]
  let first,center
  for(let i=430;i<900;i++){
    const [x,y]=project(foodPoint(i/1000))
    const label=bowelLabel(project,61,layout,scale,x,y)
    assert.ok(label&&label.tx>=x+(h<230?30:54)&&label.tx+61<=w-10&&label.ty+16<=h-62)
    if(h<230)assert.ok(label.tx+61<=w-54)
    for(const particle of absorption(digestion.steps[i<650?3:4],i/1000,side,scale)){
      const [a,b]=project(particle.point)
      const [dx]=absorptionOffset(particle,a,b,layout)
      assert.ok(a+dx+7<label.tx)
    }
    first??=label
    assert.deepEqual(label,first)
    const lens=mixLens(label,61,x,y,layout,2)
    const radius=layout.mobile?22:35
    assert.ok(lens&&lens[1]+radius<label.ty-16)
    center??=lens
    assert.deepEqual(lens,center)
    for(const drop of absorption(digestion.steps[i<650?3:4],i/1000,side,scale)){
      const [a,b]=project(drop.point)
      const [dx,dy]=absorptionOffset(drop,a,b,layout)
      assert.ok(Math.hypot(lens[0]-a-dx,lens[1]-b-dy)>radius+7)
    }
  }
  assert.equal(bowelLabel(project,61,layout,scale*2,w/2,h/2),null)
}
// On narrow landscape phones both names stay above the loops even
// when the descending colon passes the lower edge of the label area.
for(const w of [166,167,177,187,250,295,347,395]){
  const layout={w,h:272,mobile:true,compactLandscape:true,overview:{right:115,bottom:43}}
  const scale=digestion.scale(layout.w,layout.h)
  const project=([x,y])=>[w/2+x*scale,136+(1.16-y)*scale]
  let first,center
  for(let i=43;i<90;i++){
    const [x,y]=project(foodPoint(i/100))
    const label=bowelLabel(project,61,layout,scale,x,y)
    assert.ok(label&&label.tx+61<=w-5&&label.ty-16>=50&&label.ty+16<y-20)
    first??=label
    assert.deepEqual(label,first)
    const lens=mixLens(label,61,x,y,layout,2)
    assert.ok(lens&&lens[0]-22>layout.overview.right&&lens[0]+22<w)
    assert.ok(lens[1]-22>0&&lens[1]+22<label.ty-16)
    center??=lens
    assert.deepEqual(lens,center)
    for(const drop of absorption(digestion.steps[i<65?3:4],i/100,1,scale)){
      const [a,b]=project(drop.point)
      const [dx,dy]=absorptionOffset(drop,a,b,layout)
      assert.ok(Math.hypot(lens[0]-a-dx,lens[1]-b-dy)>29)
    }
  }
  assert.equal(bowelLabel(project,61,layout,scale*2,94,100),null)
  assert.equal(bowelLabel(project,61,layout,scale,-1,100),null)
  assert.equal(bowelLabel(project,61,layout,scale,w+1,100),null)
  if(w===187)assert.equal(bowelLabel(project,61,{...layout,w:250},scale,94,100).tx,184)
}
// The moving bite stays connected to a stationary lens across screen sizes.
for(const [w,h] of [[167,272],[187,272],[320,194],[390,362],[396,518],[804,724]]){
  const layout={w,h,mobile:w<396,compactLandscape:w<200,overview:{right:115,bottom:43}}
  const scale=digestion.scale(w,h)
  const project=([x,y])=>[w/2+x*scale,h/2+(1.16-y)*scale]
  let center
  for(let i=29;i<43;i++){
    const [x,y]=project(foodPoint(i/100))
    const label=stomachLabel(project,60,layout,scale,x,y)
    assert.ok(label.tx+60<=w-5&&label.ty<y)
    assert.ok(w===167?label.ty+24<=y:label.tx>x)
    const lens=mixLens(label,60,x,y,layout)
    assert.ok(lens)
    center??=lens
    assert.deepEqual(lens,center)
  }
  assert.equal(stomachLabel(project,60,layout,scale,-1,100),null)
  assert.equal(stomachLabel(project,60,layout,scale*3,100,100),null)
}
// Use the actual raised camera on short portrait phones. The caption
// stays next to the stomach while the lens clears the top of the viewer.
for(const h of [175,180,193]){
  const layout={w:320,h,mobile:true,overview:{right:120,bottom:48}}
  const scale=digestion.scale(320,h)
  const cy=digestion.centerY(.437*h,scale,h-56)
  const project=([x,y])=>[160+x*scale,cy+(digestion.mid[1]-y)*scale]
  let previous
  for(let t=29;t<43;t++){
    const [x,y]=project(foodPoint(t/100))
    const label=stomachLabel(project,60,layout,scale,x,y)
    const lens=mixLens(label,60,x,y,layout)
    assert.ok(lens&&lens[1]>=23&&lens[0]<=247)
    assert.ok(label.ty+8<=h-68&&label.tx>x+20)
    previous??=lens
    assert.deepEqual(lens,previous)
  }
}
// The magnified flecks stay above the name and clear of the bite,
// Overview and zoom tools even when the reader pans to an edge.
{
  const phone={w:320,mobile:true,overview:{right:120,bottom:48}}
  const label={tx:218,ty:98,side:1}
  assert.deepEqual(mixLens(label,60,165,110,phone),[247,64])
  assert.equal(mixLens(label,60,230,78,phone),null)
  assert.equal(mixLens({...label,tx:154,side:-1},60,186,75,phone),null)
  assert.equal(mixLens({...label,ty:50},60,165,70,phone),null)
  const desktop={...phone,mobile:false}
  assert.deepEqual(mixLens(label,60,165,110,desktop),[248,50])
  assert.equal(mixLens({...label,ty:75},60,165,110,desktop),null)
  assert.equal(mixLens({...label,tx:110},60,165,110,desktop),null)
  assert.equal(mixLens(label,60,226,64,desktop),null)
  const narrow={...phone,w:187,compactLandscape:true}
  assert.deepEqual(mixLens({...label,tx:120},60,104,120,narrow),[150,64])
  assert.equal(mixLens({tx:95,ty:142,side:-1},60,130,150,narrow),null)
}
for(const t of [0,.18,.28,.43,.51,1])assert.equal(stomachMix(t),null)
{
  const phone=digestion.scale(320,194)
  const bite=stomachMix(.355,phone)
  assert.equal(bite.size,12)
  assert.equal(stomachMix(.355,phone*3).size,22)
  assert.equal(bite.angle,stomachMix(.355).angle)
  for(const t of [.28001,.42999])assert.ok(Math.abs(stomachMix(t,phone).size-16)<.001)
  const paused=stomachMix(.34)
  assert.ok(paused.offset>paused.radius)
  let previous=stomachMix(.281)
  for(let i=29;i<=42;i++){
    const mix=stomachMix(i/100)
    assert.ok(mix.angle>previous.angle&&mix.radius<previous.radius)
    assert.ok(mix.offset>previous.offset&&mix.size<=22&&mix.size>16)
    previous=mix
  }
  assert.deepEqual(stomachMix(.34),paused)
}
// The final bite used to slip under Guides on a 320 by 480 screen.
for(const height of [194,203,234,267,362]){
  const scale=digestion.scale(320,height)
  const barTop=height-57
  const y=digestion.centerY(.437*height,scale,barTop)
  if(height>=234)assert.equal(y,.437*height)
  for(let i=0;i<=100;i++){
    const point=foodPoint(i/100)
    const radius=Math.hypot(...point.map((v,j)=>v-digestion.mid[j]))*scale
    assert.ok(y-radius>=12)
    if(point[1]<=digestion.mid[1])assert.ok(y+radius+14<=barTop+1e-8)
  }
}
// The entire bite, including its halo, clears Overview and Guides in
// landscape even when rotating from the front to either profile.
for(const [w,h] of [[250,272],[295,272],[340,327],[410,380]]){
  const barTop=h-41,homeBottom=43
  const initial=digestion.scale(w,h)
  const {y,scale}=digestion.fitLandscape(digestion.centerY(.437*h,initial,barTop),initial,barTop,homeBottom)
  assert.ok(scale>=initial*.9&&scale<=initial)
  for(let i=0;i<=100;i++){
    for(const zoom of [.5,1,2,6]){
      const pan=digestion.landscapePanMin(w/2,scale,zoom)
      const point=foodPoint(i/100)
      const center=digestion.target(point,zoom)
      const reach=scale*zoom*Math.hypot(point[0]-center[0],point[2]-center[2])
      assert.ok(pan<0&&w/2+pan-reach>=73)
    }
    const radius=Math.hypot(...foodPoint(i/100).map((v,j)=>v-digestion.mid[j]))*scale
    assert.ok(y-radius>=homeBottom+12)
    if(foodPoint(i/100)[1]<=digestion.mid[1])assert.ok(y+radius<=barTop-12)
  }
}
// Follow the same esophagus as the detailed swallowing lesson, then
// visit the digestive organs in order without jumping at stage joins.
assert.deepEqual(digestion.steps.map(s=>s.organ),[
  'Mouth','Esophagus','Stomach','Small intestine','Large intestine','Rectum'
])
// Keep the cutaway still throughout a swallow, scaling down near the top.
{
  const layout={w:396,h:518,mobile:false,overview:{right:151,bottom:74}}
  const detail=throatDetail([198,94],78,198,156,layout)
  assert.equal(detail.scale,2)
  assert.deepEqual(throatDetail([198,94],78,201,218,layout),detail)
  assert.equal(throatDetail([198,76],78,198,156,layout).scale,1.5)
  assert.equal(throatDetail([198,20],78,198,156,layout),null)
  assert.equal(throatDetail([198,94],78,270,156,layout),null)
  assert.equal(throatDetail([198,94],78,198,156,{...layout,mobile:true}).scale,1)
}
// The cutaway needs room above the label even during the first squeeze.
for(const h of [175,193]){
  const layout={w:320,h,mobile:true,overview:{right:121,bottom:49}}
  const scale=digestion.scale(320,h)
  const cy=digestion.centerY(.437*h,scale,h-56)
  const project=([x,y])=>[160+x*scale,cy+(digestion.mid[1]-y)*scale]
  const origin=project(foodPoint(.12))
  let previous
  for(let i=13;i<=27;i++){
    const [x,y]=project(foodPoint(i/100))
    const detail=throatDetail(origin,77,x,y,layout)
    const label=detail.label??foodLabel(x,y,77,1,layout,true)
    assert.ok(detail.center[1]+30<=label.ty&&label.ty+8<=h-68)
    previous??=detail.center
    assert.deepEqual(detail.center,previous)
  }
}
// Follow the last bend without dropping the label or moving the section.
for(const w of [167,177,187]){
  const layout={w,h:272,mobile:true,compactLandscape:true,overview:{right:115,bottom:43}}
  const origin=[w/2,75]
  for(const [x,y] of [origin,[w/2,100],[w/2+10,141]]){
    const detail=throatDetail(origin,74,x,y,layout)
    assert.deepEqual(detail.center,[w-32,66])
    assert.ok(detail.below&&detail.label.ty>=y+22&&detail.label.tx+74<=w-5)
  }
  assert.equal(throatDetail(origin,74,-5,100,layout),null)
}
// The wall widens around the bite and contracts just behind it.
for(const t of [.12,.28])assert.equal(swallowInset(t),null)
for(const t of [.14,.18,.22,.26,.18]){
  const {wall,y,pinchY,opacity}=swallowInset(t)
  const radius=row=>wall[Math.round(row)+18][0]
  assert.ok(pinchY<y-8)
  assert.ok(radius(y)>8&&radius(pinchY)<2)
  assert.ok(Math.abs(y)+6<18)
  assert.equal(opacity,1)
}
// Even on a short phone the arrow tips clear the 10px marker
// radius and leave room for their own stroke on both sides.
for(const size of [140,180,258,640]){
  const p=foodPoint(digestion.steps[1].at)
  const project=([u,v])=>[u*size,-v*size]
  const [a,b]=project(p)
  const {x,y,gap}=foodSqueeze(p,project,size)
  assert.ok(Math.hypot(x-a,y-b,gap)>=12-1e-8)
  if(size===640)assert.equal(gap,size*.008+3)
}
// A long esophagus label still clears the bite on a 360px landscape phone.
{
  const layout={w:187,h:272,mobile:true,compactLandscape:true,overview:{right:115,bottom:43}}
  for(const x of [90,94,97]){
    const {tx,ty,side}=foodLabel(x,108,78,1,layout,true)
    assert.equal(side,1)
    assert.ok(tx+78<=layout.w-5&&ty>=130)
  }
  const stomach=foodLabel(106,143,62,1,layout)
  assert.ok(stomach.ty<=121&&stomach.tx+62<=layout.w-5)
  assert.equal(foodLabel(106,57,62,1,layout),null)
  assert.equal(foodLabel(94,210,78,1,layout,true),null)
}
for(const [w,h,mobile,compactLandscape] of [
  [320,267,true,false],[390,362,true,false],[295,272,true,true],[760,740,false,false]
]){
  const layout={w,h,mobile,compactLandscape}
  const scale=digestion.scale(w,h)
  for(const {at,organ} of digestion.steps){
    const p=foodPoint(at)
    const x=w/2+p[0]*scale,y=h*(mobile?.437:.46)+(digestion.mid[1]-p[1])*scale
    const lines=organ.split(' ').length,width=organ==='Esophagus'?78:64
    const {tx,ty,side}=foodLabel(x,y,width,lines,layout,organ==='Esophagus'||organ==='Large intestine')
    if(organ==='Esophagus'){
      const project=([u,v])=>[w/2+u*scale,y+(p[1]-v)*scale]
      const pinch=foodSqueeze(p,project,scale)
      assert.ok(pinch.y<y&&ty>y)
      assert.ok(pinch.opacity===1&&pinch.gap>=7&&Math.abs(pinch.angle)<10)
      assert.equal(foodSqueeze(p,()=>[x,y],scale),null)
      for(const t of [.12,.27])assert.equal(foodSqueeze(foodPoint(t),project,scale),null)
      assert.deepEqual(foodSqueeze(foodPoint(at),project,scale),pinch)
    }
    assert.ok((tx-x)*side>=21)
    assert.ok(ty>=lines*8&&ty+lines*8<h-40)
    assert.ok(tx+side*width>0&&tx+side*width<w)
    if(mobile&&!compactLandscape&&ty-lines*8<137&&side>0)assert.ok(tx+width<=w-56)
  }
  assert.equal(foodLabel(-1,100,60,1,layout),null)
  assert.equal(foodLabel(w-8,150,60,1,layout).side,-1)
  // Pan the bite beside the zoom tools and below the upper edge.
  for(const [width,lines] of [[78,1],[64,2]]){
    const x=w-48
    const {tx,ty,side}=foodLabel(x,27,width,lines,layout,true)
    assert.equal(side,-1)
    assert.ok(ty-lines*8>=55&&tx-width>=10)
    assert.ok(x-tx>=21&&x-tx<=Math.ceil(Math.min(w*.23,145)))
    const overview=mobile?{right:121,bottom:48}:{right:170,bottom:74}
    for(const x of [12,w-48]){
      const label=foodLabel(x,33,width,lines,{...layout,overview})
      assert.ok(label.ty-lines*8>=overview.bottom+7)
      assert.equal(label.side,x===12?1:-1)
    }
    const other=foodLabel(30,100,width,lines,layout)
    assert.ok(other.tx-30<=Math.ceil(Math.min(w*.23,145)))
  }
}
{
  const organs=['esophagus','stomach','small_intestine','colon'].map(name=>({
    key:meshes[name].key,style:meshes[name].styles.organs
  }))
  const original=organs.map(d=>d.style)
  const skin={group:'skin',style:[2,'ffeecc',.1,1]}
  const focus=foodFocus([...organs,skin])
  // A guided start and a rewind both emphasize the bite alone.
  assert.ok(focus(0,true))
  assert.equal(focus(.119,true),false)
  const chewingStyles=organs.map(d=>d.style)
  for(const [i,style] of chewingStyles.entries()){
    assert.equal(style[1],'63758a')
    assert.deepEqual(style.slice(2),original[i].slice(2))
  }
  assert.equal(skin.style[1],'ffeecc')
  assert.ok(focus(0,false))
  assert.deepEqual(organs.map(d=>d.style),original)
  for(const t of [.18,.34,.51,.74,.51]){
    assert.ok(focus(t,true))
    assert.equal(focus(t+.01,true),false)
    for(const [i,item] of organs.entries()){
      assert.equal(item.style===original[i],i===stepIndex(digestion.steps,t)-1)
      assert.deepEqual(item.style.slice(2),original[i].slice(2))
    }
    assert.equal(skin.style[1],'ffeecc')
  }
  assert.ok(focus(.51,false))
  assert.deepEqual(organs.map(d=>d.style),original)
  assert.ok(focus(.74,true))
  const large=organs.map(d=>d.style)
  // The last stop stays on the same mesh, including a direct seek.
  assert.equal(focus(.90,true),false)
  assert.equal(focus(1,true),false)
  assert.deepEqual(organs.map(d=>d.style),large)
  assert.ok(focus(0,true))
  assert.deepEqual(organs.map(d=>d.style),chewingStyles)
  assert.ok(focus(1,true))
  assert.deepEqual(organs.map(d=>d.style),large)
  assert.ok(focus(1,false))
  assert.deepEqual(organs.map(d=>d.style),original)
}
// Water drops clear the bottom bar without losing their direction cue.
for(const compactLandscape of [true,false]){
  const layout={mobile:true,w:320,h:194,compactLandscape}
  const bottom=layout.h-(compactLandscape?47:68)
  const [dx,dy]=absorptionOffset({dx:-29,dy:-6},74,85,layout)
  assert.equal(dx,compactLandscape?-20:-29)
  assert.ok(dy<0&&Math.abs(Math.hypot(dx,dy)-Math.hypot(29,6))<1e-8)
  for(const dx of [-.01,0,.01])assert.deepEqual(absorptionOffset({dx,dy:20},160,bottom-5,layout),[2*dx,5])
  for(const dx of [-16,16]){
    const [u,v]=absorptionOffset({dx,dy:12},160,bottom-5,layout)
    assert.equal(v,5)
    // A nutrient near the upper edge bends in the same lateral direction.
    assert.deepEqual(absorptionOffset({dx,dy:-12},160,15,layout),[u,-5])
    assert.equal(Math.sign(u),Math.sign(dx))
    assert.ok(Math.abs(Math.hypot(u,v)-20)<1e-8)
    assert.deepEqual(absorptionOffset({dx,dy:-12},160,bottom-5,layout),[dx,-12])
    assert.deepEqual(absorptionOffset({dx,dy:12},160,bottom-20,layout),[dx,12])
  }
}
// Pan either release point close to the edge. Keep the travel distance
// until a second edge also limits the available space.
for(const mobile of [true,false]){
  const layout={mobile,w:320,h:240}
  for(const sign of [-1,1]){
    const x=sign<0?15:305
    const particle={dx:sign*18,dy:-7}
    const [u,v]=absorptionOffset(particle,x,80,layout)
    assert.equal(u,sign*5)
    assert.ok(v<0&&Math.abs(Math.hypot(u,v)-Math.hypot(18,7))<1e-8)
    assert.deepEqual(absorptionOffset(particle,x,13,layout),[sign*5,-3])
    assert.deepEqual(absorptionOffset(particle,160,80,layout),[sign*18,-7])
  }
}
for(const stage of digestion.steps){
  const {from,end,at,key}=stage
  const active=key==='small'||key==='colon'
  assert.deepEqual(absorption(stage,from),[])
  assert.deepEqual(absorption(stage,end),[])
  const paused=absorption(stage,at)
  if(active){
    // In Step mode both symbols must clear the bite and each other
    // in the initial front view, even on a short landscape screen.
    const [x,y]=foodPoint(at)
    const profile=absorption(stage,at,0),back=absorption(stage,at,-1)
    paused.forEach(({dx,dy},i)=>{
      assert.equal(back[i].dx,-dx)
      assert.ok(Math.abs(Math.abs(profile[i].dy)-Math.hypot(dx,dy))<1e-6)
    })
    for(const [w,h] of [[320,194],[295,272],[320,260],[390,362],[860,740]]){
      const scale=digestion.scale(w,h)
      const dots=absorption(stage,at,1,scale)
      // Both arrows must finish fading in before the reading stop.
      assert.ok(dots.filter(p=>p.opacity>=.9&&Math.hypot(p.dx,p.dy)>=14).length>=2)
      if(h===194)assert.ok(dots.every(p=>Math.hypot(p.dx,p.dy)<=22.01))
      if(h===740)assert.deepEqual(dots,paused)
      const visible=dots.filter(p=>p.opacity>=.9).map(({point,dx,dy})=>
        [(point[0]-x)*scale+dx,(y-point[1])*scale+dy])
      assert.ok(visible.length>=2)
      for(const [i,[u,v]] of visible.entries()){
        assert.ok(Math.hypot(u,v)>=16)
        assert.ok(Math.abs(x+u/scale)<.14)
        for(const [a,b] of visible.slice(i+1))assert.ok(Math.hypot(u-a,v-b)>=13)
      }
    }
    assert.match(motionCaption(stage,true,true),key==='small'?/Gold dots/:/Blue drops/)
    assert.doesNotMatch(motionCaption(stage,false,true),/dots|drops/)
  }else assert.deepEqual(paused,[])
  for(let i=0;i<=100;i++){
    const particles=absorption(stage,from+(end-from)*i/100)
    assert.ok(particles.length<=3)
    for(const {opacity,dx,dy,point} of particles){
      assert.ok(opacity>0&&opacity<=1&&Number.isFinite(dx)&&Math.abs(dy)>0)
      assert.ok(point.every(Number.isFinite))
    }
  }
  assert.deepEqual(absorption(stage,at),paused)
}
// A sudden reversal in a schematic bend also jerks the tracking camera.
// Check the turn between successive 3D segments, including the straight joins.
for(const stage of digestion.steps.filter(s=>['stomach','small','colon'].includes(s.key))){
  const {points,from,end}=stage
  let previous
  for(let i=1;i<points.length;i++){
    const delta=points[i].map((v,k)=>v-points[i-1][k])
    const length=Math.hypot(...delta)
    assert.ok(length>0)
    const direction=delta.map(v=>v/length)
    if(previous)assert.ok(direction.reduce((sum,v,k)=>sum+v*previous[k],0)>Math.cos(Math.PI/10))
    previous=direction
  }
  assert.deepEqual(foodPoint(from),points[0])
  assert.deepEqual(foodPoint(end),points.at(-1))
}
// Scrub backwards through every stored bend. A seek exactly onto a
// sample must keep its original coordinates, including at organ joins.
for(const {from,end,points,times} of digestion.steps){
  const lengths=[0]
  for(let i=1;i<points.length;i++)lengths.push(lengths.at(-1)+distance(points[i],points[i-1]))
  for(let i=points.length-2;i>=0;i--){
    const t=times?.[i]??from+(end-from)*lengths[i]/lengths.at(-1)
    assert.deepEqual(foodPoint(t),points[i])
  }
}
const stops=['head','esophagus','stomach','small_intestine','colon','colon']
for(const [i,{from,at,points}] of digestion.steps.entries()){
  const p=foodPoint(at),{min,max}=meshes[stops[i]]
  assert.ok(p.every((v,k)=>v>=min[k]&&v<=max[k]),stops[i])
  assert.equal(stepIndex(digestion.steps,at),i)
  assert.deepEqual(foodPoint(from),points[0])
  if(i)assert.deepEqual(points[0],digestion.steps[i-1].points.at(-1))
}
for(let i=1;i<=1000;i++){
  const t=i/1000,p=foodPoint(t)
  assert.ok(distance(p,foodPoint(t-.001))<.004)
  if(t>=.12&&t<=.28)assert.ok(distance(p,centre(p[1]))<.002)
  assert.deepEqual(digestion.target(p,1),digestion.mid)
  assert.ok(distance(digestion.target(p,4),p)<.025)
}

// Open at the storage step so the reader sees where the liver's bile waits.
{
  const links=lessonLinks([{...bileMotion,articles:['gallbladder']}])
  const link=links.get('liver')
  assert.equal(link.step,1)
  assert.equal(link.total,4)
  assert.equal(sharedMotion(link.href,'gallbladder',bileMotion).percent,0)
}

// Count signed crossings because the sac and ducts overlap at their joins.
// A nonzero winding keeps the marker inside at least one of the three shells.
export function checkBileMesh(vertices,indices){
  // The intestine is outside the mesh. The marker stops at the outlet
  // while the diagram shows how bile disperses fat in the intestine.
  const end=bileMotion.steps.at(-1).from
  assert.notDeepEqual(bilePoint(end-.01),bilePoint(1))
  assert.deepEqual(bilePoint(end),bilePoint(1))
  assert.deepEqual(bilePoint(.93),bilePoint(1))
  const ray=new Ray(new Vector3(),new Vector3(.7,.38,.1).normalize())
  const points=Array.from({length:vertices.length/7},(_,i)=>new Vector3().fromArray(vertices,i*7))
  const hit=new Vector3()
  for(let i=0;i<=500;i++){
    ray.origin.fromArray(bilePoint(i/500*end))
    let winding=0
    for(let j=0;j<indices.length;j+=3){
      const a=points[indices[j]],b=points[indices[j+1]],c=points[indices[j+2]]
      if(ray.intersectTriangle(a,b,c,false,hit))winding+=ray.intersectTriangle(a,b,c,true,hit)?1:-1
    }
    assert.notEqual(winding,0,'Bile marker outside the duct at '+i/5*end+'%')
  }
}
