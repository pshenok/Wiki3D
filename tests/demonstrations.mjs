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
  const w=orbit(),sun=w.targets.focus.children[0].position
  const planet=w.targets.ellipse.children.at(-1)
  const area=[]
  let previous
  for(let i=0;i<=2880;i++){
    w.update(i/2880*2*Math.PI/.54)
    const p=planet.position.clone().sub(sun)
    // Sum of distances to the foci equals the major axis length.
    near(p.length()+Math.hypot(p.x+2*sun.x,p.z),8,'Ellipse')
    if(i){
      const bin=Math.floor((i-1)/320)
      area[bin]=(area[bin]||0)+previous.cross(p).length()/2
    }
    previous=p
  }
  for(const wedge of area)near(wedge,Math.PI*16*Math.sqrt(1-.58**2)/9,'Area swept in 1/9 period',.00004)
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
  const {create}=await import('../docs/kidney/index.js')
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
  const rows=inside.count/27
  for(let step=0;step<=12;step+=.5){
    w.update(step*w.interval,'ureter')
    assert.ok(section.visible && !flow.visible)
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
