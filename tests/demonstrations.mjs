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
