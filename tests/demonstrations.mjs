// Check visible quantities against the physical and algorithmic relationships
// described in the articles. These checks use generated scene data directly.
import assert from 'node:assert/strict'
import {create as orbit} from '../docs/kepler/index.js'
import {create as disk} from '../docs/transit/index.js'
import {create as oscillator} from '../docs/spring/index.js'
import {create as automaton} from '../docs/rule90/index.js'
import {create as binary} from '../docs/bisect/index.js'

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
  const w=binary()
  for(const [i,n] of [5,7,8,9].entries()){
    w.update((i+.05)*w.interval)
    near(w.targets.middle.position.x,n-5,'Binary search probe')
  }
}
console.log('Kepler areas, transit timing, spring energy, Rule 90 and binary search OK')
