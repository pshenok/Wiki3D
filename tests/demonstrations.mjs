// Check visible quantities against the physical and algorithmic relationships
// described in the articles. These checks use generated scene data directly.
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from '../docs/lib/three.module.min.js'
import {create as eclipse} from '../docs/eclipse/index.js'
import {create as orbit} from '../docs/kepler/index.js'
import {create as disk} from '../docs/transit/index.js'
import {create as oscillator} from '../docs/spring/index.js'
import {create as automaton} from '../docs/rule90/index.js'
import {create as binary} from '../docs/bisect/index.js'

// The same line of sight should pass through the empty vertebral canal
// and then meet the cord when its layer is revealed.
{
  const {create}=await import('../docs/spine/index.js')
  const w=create(),{vertebrae,cord,discs,nerves}=w.targets
  w.update(4,'vertebrae')
  w.root.updateMatrixWorld(true)
  const down=(x,z)=>new Raycaster(new Vector3(x,5,z),new Vector3(0,-1,0))
  const canal=w.view('vertebrae')
  assert.ok(vertebrae.visible&&!cord.visible&&!discs.visible&&!nerves.visible)
  assert.equal(down(0,-.489).intersectObject(vertebrae).length,0)
  w.update(8,'vertebrae')
  assert.deepEqual(w.view('vertebrae'),canal)
  assert.ok(vertebrae.visible&&cord.visible&&!nerves.visible)
  const color=(x,z)=>down(x,z).intersectObject(cord)[0].object.material.color.getHex()
  assert.equal(color(0,-.489),0x432c38)
  for(const side of [-1,1]){
    assert.ok(down(side*.79,-.4).intersectObject(vertebrae).length>0)
    assert.equal(color(side*.14,-.68),0x96523b)
    assert.equal(color(side*.145,-.34),0x96523b)
    assert.equal(color(side*.32,-.49),0xffdc94)
  }
  w.update(12,'vertebrae')
  assert.ok(Object.values(w.targets).every(part=>part.visible))
  w.update(16,'vertebrae')
  assert.ok(vertebrae.visible&&!cord.visible&&!discs.visible&&!nerves.visible)
  w.update(0,'cord')
  assert.ok(cord.visible&&nerves.visible&&!vertebrae.visible&&!discs.visible)
  w.update(0)
  assert.ok(Object.values(w.targets).every(part=>part.visible))
}

function near(value,expected,label,tolerance=1e-6){
  assert.ok(Math.abs(value-expected)<=tolerance,label+' '+value+' vs '+expected)
}
{
  const {Raycaster,Vector3}=await import('../docs/lib/three.module.min.js')
  const w=orbit(),sun=w.targets.focus.children[0].position
  const planet=w.targets.ellipse.getObjectByName('planet')
  const slice=w.targets.areas.getObjectByName('lastArea')
  const ring=w.targets.ellipse.getObjectByName('previousPosition')
  const trail=ring.parent.children.filter(o=>o!==ring)
  const fan=w.targets.ellipse.getObjectByName('fanMarks')
  const rest=w.targets.ellipse.getObjectByName('otherMarks')
  const marks=Array.from({length:36},(_,i)=>{
    w.update(i*w.interval,'ellipse')
    const p=planet.position.clone()
    // Probe just off the pole of each sphere to avoid a shared triangle vertex.
    const ray=new Raycaster(p.clone().add(new Vector3(.005,1,.005)),new Vector3(0,-1,0))
    const boundary=i<=2||i>=34||(i>=16&&i<=20)
    assert.equal(ray.intersectObject(fan).length>0,boundary)
    assert.equal(ray.intersectObject(rest).length>0,!boundary)
    return p
  })
  const left=w.targets.focus.getObjectByName('sunDistance')
  const right=w.targets.focus.getObjectByName('otherDistance')
  const other=sun.clone().negate()
  assert.equal(fan.children.length+rest.children.length,2)
  for(let step=0;step<=marks.length;step++){
    w.update(step*w.interval,'ellipse')
    assert.ok(ring.parent.visible&&!slice.visible&&fan.visible&&rest.visible)
    const prior=marks[(step+marks.length-1)%marks.length]
    near(ring.position.distanceTo(prior),0,'Ring at previous time mark')
    let edge=prior
    for(const segment of trail){
      const half=edge.clone().set(0,segment.scale.y/2,0).applyQuaternion(segment.quaternion)
      near(segment.position.clone().sub(half).distanceTo(edge),0,'Continuous trail')
      edge=segment.position.clone().add(half)
      near(edge.distanceTo(sun)+edge.distanceTo(other),8,'Trail follows ellipse')
    }
    near(edge.distanceTo(planet.position),0,'Trail reaches planet')
    w.update(step*w.interval,'focus')
    assert.ok(!ring.parent.visible&&!fan.visible&&!rest.visible)
    assert.ok(left.parent.visible&&!slice.visible)
    near(left.scale.x,planet.position.distanceTo(sun),'Distance to Sun')
    near(right.scale.x,planet.position.distanceTo(other),'Distance to empty focus')
    near(left.position.x-left.scale.x/2,-4,'Left tick')
    near(left.position.x+left.scale.x/2,right.position.x-right.scale.x/2,'Joined lengths')
    near(right.position.x+right.scale.x/2,4,'Right tick')
    near(planet.position.distanceTo(marks[step%marks.length]),0,'Same planet position in focus view')
  }
  assert.ok(marks[0].distanceTo(marks[1])>marks[18].distanceTo(marks[19]))
  w.update(0,'areas')
  assert.ok(!left.parent.visible)
  const area=[]
  let previous
  for(let i=0;i<=2880;i++){
    w.update(i/2880*2*Math.PI/.54)
    const p=planet.position.clone().sub(sun)
    // Sum of distances to the foci equals the major axis length.
    near(p.length()+Math.hypot(p.x+2*sun.x,p.z),8,'Ellipse')
    if(i){
      const bin=Math.floor((i-1)/80)
      area[bin]=(area[bin]||0)+previous.cross(p).length()/2
    }
    previous=p
  }
  const total=Math.PI*16*Math.sqrt(1-.58**2)
  // Measure the displayed triangles, including the step across the orbit seam.
  const {index,attributes:{position}}=slice.geometry
  const vertex=i=>sun.clone().fromBufferAttribute(position,i)
  for(let step=0;step<=36;step++){
    w.update(step*w.interval,'areas')
    assert.ok(slice.visible&&fan.visible&&!rest.visible)
    const prior=marks[(step+35)%36]
    near(vertex(position.count/2).distanceTo(prior),0,'Slice starts at previous dot')
    near(vertex(position.count-1).distanceTo(planet.position),0,'Slice ends at planet')
    let shown=0
    for(let i=0;i<index.count;i+=3){
      const origin=vertex(index.getX(i))
      const u=vertex(index.getX(i+1)).sub(origin)
      const v=vertex(index.getX(i+2)).sub(origin)
      shown+=u.cross(v).length()/2
    }
    near(shown,total/36,'Gold slice area',.0001)
  }
  for(const wedge of area)near(wedge,total/36,'Area swept in one step',.00004)
  for(const start of [34,16]){
    const fanArea=[0,1,2,3].reduce((sum,i)=>sum+area[(start+i)%36],0)
    near(fanArea,total/9,'Area swept across a colored fan',.00004)
  }
}
{
  const w=disk(),dot=w.targets.curve.children.at(-1)
  for(let i=0;i<400;i++){
    w.update(i/50)
    const x=w.targets.crossing.children[0].position.x
    near(dot.position.x,x,'Transit timing')
    const d=Math.abs(x)
    if(d>=2.03)near(dot.position.y,-1.44,'Unobscured')
    else if(d<=1.27)near(dot.position.y,-2.47,'Maximum coverage')
    else assert.ok(dot.position.y>=-2.47&&dot.position.y<=-1.44)
  }
}
{
  const w=oscillator(),[gold,blue]=w.targets.energy.children.filter((_,i)=>i%2)
  for(let i=0;i<360;i++){
    w.update(i*.025)
    const x=w.targets.mass.position.x
    near(gold.scale.x+blue.scale.x,7.31,'Mechanical energy',.00011)
    near(gold.scale.x,7.31*(x/2.18)**2,'Elastic energy',.00011)
  }
}
{
  const w=automaton()
  // Build binomial coefficients independently, then check every tile.
  let row=[1]
  for(let i=0;i<16;i++){
    w.update(w.interval*(i+.1))
    const cells=Object.values(w.targets).flatMap(g=>g.children).filter(c=>Math.abs(c.position.y-(7.5-i)*.27)<.001)
    assert.equal(cells.length,2*i+1)
    cells.forEach((c,j)=>assert.equal(c.scale.z>1,j%2===0&&row[j/2]%2===1))
    row=[1,...row.slice(1).map((n,j)=>n+row[j]),1]
  }
}
{
  const {create,ureterStages}=await import('../docs/kidney/index.js')
  const w=create(),flow=w.targets.vessels.getObjectByName('blood flow')
  assert.ok(!flow.visible)
  const markers=['inflow','outflow','inflow branch','outflow branch'].map(name=>flow.getObjectByName(name))
  let start,previous
  for(let step=0;step<=8;step++){
    w.update(w.interval*step,'vessels')
    assert.ok(flow.visible)
    assert.ok(Math.cos(markers[0].rotation.z)<0 && Math.cos(markers[1].rotation.z)>0)
    const x=markers.map(m=>m.position.x)
    if(!step)start=x
    else if(step===8)x.forEach((v,i)=>near(v,start[i],'Renal flow cycle'))
    else x.forEach((v,i)=>assert.ok(i%2?v>previous[i]:v<previous[i]))
    previous=x
  }
  const {cortex,medulla,pelvis}=w.targets
  const columns=cortex.getObjectByName('cortical columns')
  const dots=medulla.getObjectByName('pyramid flow')
  const route=pelvis.getObjectByName('collecting route')
  const pointer=route.getObjectByName('to ureter')
  w.update(0,'cortex')
  assert.ok(columns.visible && medulla.visible && !dots.visible && !pelvis.visible)
  assert.equal(dots.children.length,8)
  const distances=dots.children.map(()=>Infinity)
  for(let step=0;step<8;step++){
    w.update(step*w.interval,'medulla')
    assert.ok(!columns.visible && dots.visible && pelvis.visible && !route.visible)
    dots.children.forEach(({position:{x,y}},i)=>{
      const d=Math.hypot(x+.54,y)
      assert.ok(d<distances[i])
      distances[i]=d
    })
  }
  let height=Infinity
  for(let step=0;step<12;step++){
    w.update(step*w.interval,'pelvis')
    assert.ok(route.visible && !medulla.visible && !w.targets.ureter.visible)
    assert.ok(pointer.position.y<height)
    height=pointer.position.y
    if(!step)assert.ok(pointer.position.x<-.9 && height>.7)
  }
  assert.ok(pointer.position.x>1 && height<-.85)
  const section=w.targets.ureter.getObjectByName('ureter section')
  const surface=name=>section.getObjectByName(name).geometry.attributes.position
  const inside=surface('lining'),outside=surface('outside'),fluid=surface('urine')
  const slice=section.getObjectByName('fixed slice')
  const radius=(name,j=1)=>slice.getObjectByName(name).geometry.attributes.position.getX(j)/1.35
  const rows=inside.count/27
  const center=(rows-1)/2
  near(inside.getY(center*27),slice.position.y,'Fixed slice height')
  for(let step=0;step<=12;step+=.5){
    w.update(step*w.interval,'ureter')
    assert.ok(section.visible && !flow.visible)
    near(radius('wall'),outside.getX(center*27),'Slice follows outer wall')
    near(radius('opening'),-inside.getX(center*27),'Slice follows the lumen')
    near(radius('fluid'),fluid.getX(center),'Slice follows the urine')
    near(radius('wall',0),radius('rim'),'Wall meets lining')
    near(radius('rim',0),radius('opening'),'Lining meets opening')
    near(radius('opening',0),radius('fluid'),'Fluid fits inside opening')
    let narrow=Infinity,peak=0,pinchY,liquidY
    for(let i=0;i<rows;i++){
      const r=-inside.getX(i*27),s=outside.getX(i*27),f=fluid.getX(i)
      near(s*s-r*r,.26,'Ureter wall area divided by pi')
      assert.ok(f>=0 && f<r)
      if(r<narrow){narrow=r;pinchY=inside.getY(i*27)}
      if(f>peak){peak=f;liquidY=fluid.getY(i)}
    }
    near(narrow,.03,'Narrowest opening')
    near(Math.cos((pinchY-1.2+.4*step)*Math.PI/2.4),1,'Moving contraction')
    assert.ok(peak>.47)
    near((pinchY-liquidY+4.8)%4.8,1.07,'Urine stays ahead of contraction',.03)
  }
  const snapshots=ureterStages.map(([,step])=>{
    w.update(step*w.interval,'ureter')
    return [radius('opening'),radius('fluid')]
  })
  const [fill,squeeze,relax]=snapshots
  assert.ok(fill[1]>.47&&fill[0]>relax[0])
  near(squeeze[0],.03,'Squeeze at the dotted line')
  assert.ok(relax[0]>.3&&relax[0]<.33)
  assert.equal(squeeze[1]+relax[1],0)
  w.update(1)
  assert.ok(!columns.visible && !dots.visible && !route.visible)
  assert.ok(!section.visible && w.targets.ureter.visible)
  assert.ok(!flow.visible && w.targets.vessels.visible)
}
{
  const w=binary()
  for(const [i,n] of [5,7,8,9].entries()){
    w.update((i+.05)*w.interval)
    near(w.targets.middle.position.x,n-5,'Binary search probe')
  }
}
console.log('Kepler areas, transit timing, spring energy, Rule 90 and binary search OK')

{
  const {update,interval,targets:{sun,moon,earth,umbra,penumbra}}=eclipse()
  const distance=moon.position.distanceTo(sun.position)
  const sunRadius=sun.children[0].geometry.parameters.radius
  const moonRadius=moon.children[0].geometry.parameters.radius
  // Both lunar meshes must preserve the tangent sphere and face the Sun
  // throughout the sweep, regardless of the viewing direction.
  const globe=moon.children[0],overview=globe.geometry
  update(0,'moon')
  const detail=globe.geometry
  assert.ok(detail.attributes.position.count>overview.attributes.position.count)
  for(const id of ['umbra','moon','']){
    update(interval*2,id)
    assert.equal(globe.geometry,id==='moon'?detail:overview)
    const {position,color}=globe.geometry.attributes
    const towardSun=sun.position.clone().sub(moon.position).normalize()
    const v=new Vector3()
    for(let i=0;i<position.count;i++){
      v.fromBufferAttribute(position,i)
      near(v.length(),moonRadius,'Lunar silhouette')
      const incidence=v.normalize().applyQuaternion(moon.quaternion).dot(towardSun)
      const brightness=color.getX(i)
      assert.ok(Number.isFinite(brightness)&&brightness>=0)
      if(incidence<-.1)assert.ok(brightness<.03)
      if(incidence>.8)assert.ok(brightness>.15)
    }
  }
  update(0)
  // The glow must not enlarge the selectable light source beyond the ray tangents.
  sun.updateMatrixWorld(true)
  const hitAt=y=>new Raycaster(new Vector3(sun.position.x,y,4),new Vector3(0,0,-1)).intersectObject(sun)
  assert.ok(hitAt(sunRadius-.02).length)
  assert.equal(hitAt(sunRadius+.02).length,0)
  for(const shadow of [umbra,penumbra]){
    // Extend the drawn cone edge back to each sphere. A tangent must pass
    // exactly one radius from the center, on opposite sides for the penumbra.
    const cone=shadow.children[0]
    const {radiusTop,radiusBottom,height}=cone.geometry.parameters
    const slope=(radiusTop-radiusBottom)/height
    const intercept=radiusBottom-slope*(cone.position.x-height/2)
    const normal=Math.hypot(1,slope)
    near(intercept/normal,moonRadius,'Moon tangency')
    near((intercept-distance*slope)/normal,shadow===umbra?sunRadius:-sunRadius,'Sun tangency')
    const [x,y]=shadow.userData.anchor
    near(Math.abs(y),intercept+slope*x,'Shadow label on cone')
  }
  // Track the dark patch on the sunward face, including the return sweep.
  const {position,color}=earth.children[0].geometry.attributes
  const track=earth.getObjectByName('track')
  assert.equal(track.visible,false)
  assert.equal(track.children.length,5)
  // Check the inner edge of the line against the rendered cone, even
  // between Step positions. Undo the small lift above the land layer.
  const ring=earth.getObjectByName('totality').geometry
  const edge=ring.attributes.position
  // Changing the viewing angle or article while paused reuses the shadow.
  const revisions=()=>[edge.version,...earth.children.filter(o=>o.geometry?.attributes.color)
    .map(o=>o.geometry.attributes.color.version)]
  update(0,'umbra')
  const initial=revisions()
  for(const id of ['','penumbra','earth']){
    update(0,id)
    assert.deepEqual(revisions(),initial)
  }
  assert.ok(track.visible&&!track.children[2].visible)
  // Time advances with Earth hidden. The outline and all layers must catch up.
  update(2*interval,'moon')
  assert.deepEqual(revisions(),initial)
  update(2*interval,'penumbra')
  const advanced=revisions()
  assert.ok(advanced.every((v,i)=>v>initial[i]))
  update(2*interval,'earth')
  assert.deepEqual(revisions(),advanced)
  assert.ok(track.visible&&track.children[2].visible&&!track.children[4].visible)
  const radius=earth.children[0].geometry.parameters.radius
  const cone=umbra.children[0]
  const {height,radiusBottom}=cone.geometry.parameters
  const tip=cone.position.x+height/2
  const point=earth.position.clone()
  for(let i=0;i<=32;i++){
    update(i*interval/4,'earth')
    umbra.updateMatrixWorld(true)
    for(let j=0;j<=ring.parameters.thetaSegments;j++){
      point.fromBufferAttribute(edge,j)
      near(point.length(),radius+.007,'Outline on globe')
      assert.ok(point.x<0,'Outline stays on the sunlit face')
      point.setLength(radius).add(earth.position)
      umbra.worldToLocal(point)
      near(Math.hypot(point.y,point.z),radiusBottom*(tip-point.x)/height,'Outline on umbra')
    }
  }
  const heights=[]
  for(let i=0;i<=8;i++){
    update(i*interval,'earth')
    assert.ok(track.visible)
    const covered=[2,3,4,3,2,1,0,1,2][i]
    const marker=track.children[covered]
    assert.deepEqual(track.children.filter(dot=>!dot.visible),[marker])
    near(marker.position.length(),earth.children[0].geometry.parameters.radius,'Marker on globe')
    const ray=moon.position.clone().sub(sun.position)
    const point=marker.position.clone().add(earth.position).sub(sun.position)
    near(ray.cross(point).length(),0,'Covered marker on shadow axis')
    let y=0,count=0
    for(let j=0;j<position.count;j++){
      if(position.getX(j)<-1&&color.getX(j)<.01){
        y+=position.getY(j)
        count++
      }
    }
    assert.ok(count>0,'Umbra reaches Earth')
    heights.push(y/count)
  }
  near(heights[0],0,'Central shadow')
  near(heights[4],0,'Return through center')
  near(heights[8],0,'Complete sweep')
  for(const i of [1,2,3]){
    assert.ok(heights[i]>0)
    near(heights[i],-heights[i+4],'Opposite shadow positions')
  }
  assert.ok(heights[2]>heights[1]&&heights[2]>heights[3])
}
console.log('Solar eclipse shadow tangents and stepped sweep OK')

// Myelin insulates the axon. Only the four exposed gaps regenerate
// the signal, with an arrow over the insulated stretch between them.
{
  const {create}=await import('../docs/neuron/index.js')
  const w=create(),{axon,myelin,terminals}=w.targets
  const nodes=axon.getObjectsByProperty('name','node')
  const ring=axon.getObjectByName('active node')
  const arrow=axon.getObjectByName('current direction')
  assert.equal(nodes.length,4)
  let t=0
  for(let i=0;i<7;i++){
    w.update(t,'myelin')
    assert.ok(myelin.visible&&axon.visible)
    assert.equal(ring.visible,i%2===0)
    assert.equal(arrow.visible,!ring.visible)
    for(const m of myelin.children)assert.equal(m.material.emissive.getHex(),0)
    if(ring.visible){
      const node=nodes[i/2]
      near(ring.position.x,node.position.x,'Gap x')
      near(ring.position.y,node.position.y,'Gap y')
      assert.deepEqual(nodes.filter(n=>n.material.emissiveIntensity>1),[node])
    }else{
      const from=nodes[(i-1)/2].position,to=nodes[(i+1)/2].position
      const direction=new Vector3(0,1,0).applyQuaternion(arrow.quaternion)
      assert.ok(direction.dot(to.clone().sub(from).normalize())>.95)
      assert.ok(arrow.position.x>from.x&&arrow.position.x<to.x)
    }
    t=w.nextStep(t,'myelin')
  }
  assert.equal(t,0)
  for(let i=0;i<8;i++)t=w.nextStep(t,'')
  w.update(t)
  assert.ok(!ring.visible&&!arrow.visible)
  assert.ok(terminals.children.some(m=>m.material.emissiveIntensity>1))
  w.update(0,'axon')
  assert.ok(ring.visible&&axon.visible&&!myelin.visible)
}
