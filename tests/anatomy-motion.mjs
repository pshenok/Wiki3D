import {circulation,cellVisible,chamberFocus,chamberLabel,chamberKey,chamberPulse,chamberCell,valveTip,bloodRoute,bloodPoint,oxygenated,oxygenOffset,oxygenArrow,oxygenDirection,carbonExchange,carbonLabelOffset,flowArrows} from '../docs/circulation.js'
import {Triangle,Vector3} from '../docs/lib/three.module.min.js'
import assert from 'node:assert/strict'
import {project,transform} from '../docs/renderer.js'
import {meshes} from '../docs/model.js'
import {bend,palmAt,wristMotion,wristScene} from '../docs/wrist.js'
import {knee as kneePivot,kneeAngleX,kneePull,kneePullLabel,kneeMotion,kneeScene} from '../docs/knee-motion.js'
import {digestion,foodPoint,foodLabel,foodFocus} from '../docs/digestion.js'
import {hip,heel as hipHeel,swing,socketView,hipMotion,hipScene} from '../docs/hip.js'
import {tipArc,tipTrail,landscapeLabel,gaugeOffset} from '../docs/hinge.js'
import {tilt,heelTrail,ankle,ankleScene,ankleMotion} from '../docs/ankle.js'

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
for(let i=0;i<=100;i++){
  assert.equal(motionPercent(i/100),i)
  assert.equal(sharedPosition('#hands@'+i,'hands'),i)
  for(const [key,motion] of [['hands',wristMotion],['thigh',kneeMotion],['feet',ankleMotion],['shin',ankleMotion],['calf',ankleMotion]]){
    for(const guided of [true,false])for(const muscles of [true,false]){
      const {percent,suffix}=motionPosition(i,guided,muscles)
      const hash='#'+key+'@'+percent+suffix
      assert.deepEqual(sharedMotion(hash,key,motion),{percent:i,guided,muscles})
    }
  }
}
assert.equal(sharedMotion('#hands@50-plain','hands',{}),null)
assert.equal(sharedMotion('#femur@50-bones','femur',hipMotion),null)
for(const suffix of ['-plain-bones','-bones-bones','-bones-plain-plain','-bones-']){
  assert.equal(sharedMotion('#hands@50'+suffix,'hands',wristMotion),null)
}
for(const hash of ['#hands','#feet@25','#hands@','#hands@-1','#hands@101','#hands@2.5','#hands@25@0','#hands@05','#hands@2x']){
  assert.equal(sharedPosition(hash,'hands'),null)
}
assert.equal(motionPercent(1-Number.EPSILON),99)
const {centre,wave,squeezeAt,swallowScene,swallowMotion,ringSection,ringProfile}=await import('../docs/swallow.js')
assert.deepEqual([0,.11,.4,.8,.93,1].map(p=>stepTarget(swallowMotion.steps,p,1)),[.4,.4,.8,.93,1,0])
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

const {elbowMotion,elbowScene,elbow,wrist,wristAt,wristTrail,visibleWristTrail,bendArc,musclePair,muscleLayout}=await import('../docs/elbow.js')
assert.deepEqual([0,.25,.5,.75,1].map(p=>stepTarget(elbowMotion.steps,p,1)),[.25,.5,.75,1,0])
assert.deepEqual(elbowMotion.steps.map(({at})=>elbowMotion.measure(at)),['0°','52°','104°','52°','0°'])
const point=(key,position)=>({key,vertices:new Float32Array([...position,0,1,0,1])})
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

const {jawMotion,jawScene,jawMask,jawPose,chinAt,jointDetail,glideArrow}=await import('../docs/jaw.js')
assert.deepEqual([0,.25,.5,.75,1].map(p=>stepTarget(jawMotion.steps,p,1)),[.25,.5,.75,1,0])
// A point on the joint axis translates without swinging around it.
const restPose=jawPose(0),widePose=jawPose(.5)
assert.deepEqual(jawPose(1),restPose)
// Both the fixed and sliding rings must clear the mobile guide bar
// and zoom controls when examining the joint from either side.
assert.equal(jawMotion.target(null,1),jawMotion.mid)
for(const [w,h] of [[320,267],[390,361]]){
  for(const zoom of [1,2,4,6]){
    const center=jawMotion.target(null,zoom)
    const scale=jawMotion.scale(w,h,true)*zoom
    const radius=Math.max(9,.012*scale)+2
    for(const sign of [1,-1]){
      const rot=transform(sign*jawMotion.yaw,0)
      for(const pose of [restPose,widePose]){
        const [x,y]=project([sign*.045,pose.y,pose.z],{rot,center},scale,w/2,h*.437)
        assert.ok(x-radius>0&&x+radius<w-50)
        assert.ok(y-radius>50&&y+radius<h-56)
      }
    }
  }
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
  for(const [w,h] of [[320,234],[360,249],[320,267],[390,361]]){
    const scale=motion.scale(w,h,true)
    for(let i=0;i<=100;i++){
      for(const p of tipTrail(joint,tip,rotation,i/100,15/scale)){
        const y=.437*h+(motion.mid[1]-p[1])*scale
        assert.ok(y+6<=h-56,motion.name)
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
for(const {steps} of [circulation,eggMotion,jawMotion,elbowMotion,swallowMotion,ankleMotion,wristMotion,hipMotion,kneeMotion]){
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

export function checkJawMesh(name,raw,indices){
  const n=raw.byteLength/12,m=indices.byteLength/2
  const source=new DataView(raw.buffer),vertices=new Float32Array(n*7)
  for(let k=0;k<n;k++)for(let axis=0;axis<3;axis++){
    vertices[k*7+axis]=source.getInt16(k*12+axis*2,true)/36000+(axis===1?.86:0)
    vertices[k*7+3+axis]=source.getInt8(k*12+6+axis)/127
  }
  const original=vertices.slice(),part={name,vertices,indices:new Uint16Array(indices.buffer)}
  const mask=jawMask(part),scene=jawScene([part]),moved=scene.items[0].vertices
  const rest=moved.slice()
  assert.deepEqual(scene.items[0].rest,rest)
  assert.notEqual(scene.items[0].rest,moved)
  assert.deepEqual(rest.subarray(0,original.length),original)
  assert.ok(mask.includes(0)&&mask.includes(1))
  if(name==='mandible'){
    const faces=scene.items[0].indices
    assert.equal(faces.length,part.indices.filter(i=>mask[i]).length*16)
    assert.ok(faces.every(i=>i>=n||mask[i]))
    assert.ok(rest.length>original.length)
    let tip=0
    for(let k=7;k<vertices.length;k+=7)if(vertices[k+2]>vertices[tip+2])tip=k
    for(let frame=0;frame<=40;frame++){
      const t=frame/40
      scene.move(t)
      const [,y,z]=chinAt(t)
      assert.ok(Math.hypot(y-moved[tip+1],z-moved[tip+2])<.001)
    }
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


// The same knee angle needs a different cue on the way back.
assert.deepEqual(kneeMotion.steps.map(({at})=>kneePull(at)?.name),
  [undefined,'Hamstrings',undefined,'Quadriceps',undefined])
for(const [t,key] of [[.25,'hamstrings_l'],[.75,'quadriceps_l']]){
  const {anchor}=kneePull(t)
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

// Follow the same esophagus as the detailed swallowing lesson, then
// visit the digestive organs in order without jumping at stage joins.
assert.deepEqual(digestion.steps.map(s=>s.organ),[
  'Mouth','Esophagus','Stomach','Small intestine','Large intestine','Rectum'
])
for(const [w,h,mobile,compactLandscape] of [
  [320,267,true,false],[390,362,true,false],[295,272,true,true],[760,740,false,false]
]){
  const layout={w,h,mobile,compactLandscape}
  const scale=digestion.scale(w,h)
  for(const {at,organ} of digestion.steps){
    const p=foodPoint(at)
    const x=w/2+p[0]*scale,y=h*(mobile?.437:.46)+(digestion.mid[1]-p[1])*scale
    const lines=organ.split(' ').length,width=organ==='Esophagus'?78:64
    const {tx,ty,side}=foodLabel(x,y,width,lines,layout)
    assert.ok((tx-x)*side>=21)
    assert.ok(ty>=lines*8&&ty+lines*8<h-40)
    assert.ok(tx+side*width>0&&tx+side*width<w)
    if(mobile&&!compactLandscape&&ty-lines*8<137&&side>0)assert.ok(tx+width<=w-56)
  }
  assert.equal(foodLabel(-1,100,60,1,layout),null)
  assert.equal(foodLabel(w-8,150,60,1,layout).side,-1)
}
{
  const organs=['esophagus','stomach','small_intestine','colon'].map(name=>({
    key:meshes[name].key,style:meshes[name].styles.organs
  }))
  const original=organs.map(d=>d.style)
  const skin={group:'skin',style:[2,'ffeecc',.1,1]}
  const focus=foodFocus([...organs,skin])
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
  assert.ok(focus(1,true))
  assert.deepEqual(organs.map(d=>d.style),original)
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
