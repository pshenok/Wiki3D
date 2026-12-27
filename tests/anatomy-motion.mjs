import assert from 'node:assert/strict'
import {meshes} from '../docs/model.js'
import {bend,palmAt,wristMotion,wristScene} from '../docs/wrist.js'
import {knee as kneePivot,kneeMotion,kneeScene} from '../docs/knee-motion.js'
import {hip,heel as hipHeel,swing,socketView,hipMotion,hipScene} from '../docs/hip.js'
import {tipArc,tipTrail} from '../docs/hinge.js'
import {tilt,ankle,ankleScene,ankleMotion} from '../docs/ankle.js'

const {stepTarget,stepIndex,advanceMotion,cycleFrame,motionPercent,sharedPosition}=await import('../docs/anatomy-motion.js')
for(let i=0;i<=100;i++){
  assert.equal(motionPercent(i/100),i)
  assert.equal(sharedPosition('#hands@'+i,'hands'),i)
}
for(const hash of ['#hands','#feet@25','#hands@','#hands@-1','#hands@101','#hands@2.5','#hands@25@0','#hands@05','#hands@2x']){
  assert.equal(sharedPosition(hash,'hands'),null)
}
assert.equal(motionPercent(1-Number.EPSILON),99)
const {centre,wave,squeezeAt,swallowScene,swallowMotion,ringSection}=await import('../docs/swallow.js')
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
  assert.ok(opening>=0&&opening<=1&&slice>=0&&slice<=opening)
}
assert.deepEqual(swallowMotion.steps.map(({at})=>squeezeAt(at).opacity),[0,1,0,0,0])
assert.deepEqual(centre(1.18),[.055,1.18,.035])
assert.deepEqual(centre(1.34),[.001,1.34,-.029])
for(let k=1;k<=274;k++){
  const point=centre(1.454-k*.001),previous=centre(1.454-(k-1)*.001)
  assert.ok(Math.hypot(...point.map((n,i)=>n-previous[i]))<.003)
}
assert.ok(wave(1.32,1.32)>1)
assert.ok(wave(1.349,1.32)<.5)
assert.ok(Math.abs(wave(1.25,1.32)-1)<.001)
const wallPoint=new Float32Array([.008,1.32,-.028,1,0,0,1])
const originalWall=wallPoint.slice()
const demo=swallowScene({vertices:wallPoint},{})
const [bite,,wall]=demo.items
assert.ok(bite.indices.every(i=>i<bite.vertices.length/7))
for(let step=0;step<=100;step++){
  const t=step/100
  demo.move(t)
  assert.ok(wall.vertices.every(Number.isFinite)&&bite.vertices.every(Number.isFinite))
  const point=centre(1.454-.274*t)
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

const {elbowMotion,elbowScene,elbow,wrist,wristAt,wristTrail,bendArc,musclePair}=await import('../docs/elbow.js')
assert.deepEqual([0,.25,.5,.75,1].map(p=>stepTarget(elbowMotion.steps,p,1)),[.25,.5,.75,1,0])
assert.deepEqual(elbowMotion.steps.map(({at})=>elbowMotion.measure(at)),['0°','52°','104°','52°','0°'])
const point=(key,position)=>({key,vertices:new Float32Array([...position,0,1,0,1])})
const upper=point('humerus',elbow),lower=point('forearm',wrist),hand=point('hands',[.28,.74,.08])
const arm=elbowScene([upper,lower,hand])
const distance=(a,b)=>Math.hypot(...[0,1,2].map(i=>a[i]-b[i]))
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
assert.ok(distance(wristTrail(.25).at(-1),wristTrail(.75).at(-1))<1e-6)
assert.ok(distance(wristTrail(.25)[0],wristTrail(.75)[0])>.3)
assert.deepEqual(arm.items[1].vertices,lower.vertices)
assert.deepEqual(arm.items[2].vertices,hand.vertices)

const {jawMotion,jawScene,jawMask,jawPose,chinAt,jointDetail}=await import('../docs/jaw.js')
assert.deepEqual([0,.25,.5,.75,1].map(p=>stepTarget(jawMotion.steps,p,1)),[.25,.5,.75,1,0])
// A point on the joint axis translates without swinging around it.
const restPose=jawPose(0),widePose=jawPose(.5)
assert.deepEqual(jawPose(1),restPose)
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
const socketAt=(progress,side)=>socketView([402+side*120,107],550,
  {...profile,progress,rot:[0,0,0,0,0,0,side]})
assert.equal(socketAt(.25,0),null)
assert.equal(socketView([60,100],550,profile),null)
assert.equal(socketView([-50,100],550,profile),null)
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
for(const {steps} of [eggMotion,jawMotion,elbowMotion,swallowMotion,ankleMotion,wristMotion,hipMotion,kneeMotion]){
  let progress=0
  for(let i=0;i<=1000;i++){
    const t=i/1000
    assert.equal(stepIndex(steps,motionPercent(t)/100),stepIndex(steps,t))
  }
  const visible=steps.map(()=>0)
  for(let frame=0;frame<200&&progress<1;frame++){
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
  }
  const original=vertices.slice(),part={name,vertices,indices:new Uint16Array(indices.buffer)}
  const mask=jawMask(part),scene=jawScene([part]),moved=scene.items[0].vertices
  assert.ok(mask.includes(0)&&mask.includes(1))
  if(name==='mandible'){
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
  scene.move(1)
  assert.deepEqual(moved,original)
  assert.deepEqual(vertices,original)
}

const toe=point('feet',[.1,.02,.13]),heel=point('feet',[.08,.02,-.07])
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
