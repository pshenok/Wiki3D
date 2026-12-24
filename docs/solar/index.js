import * as T from '../lib/three.module.min.js'
import {materials,rings,corona} from './materials.js'

// Sidereal periods in Julian years, from https://ssd.jpl.nasa.gov/planets/phys_par.html
// Circular, coplanar orbits. Radii, starting phases and spins are illustrative.
//            object     size  orbit  phase  period       tilt   flattening
const catalog=[
  [ 'sun',     1.12, 0,    0,    1,            7,  1 ],
  [ 'mercury', .196, 1.94, 3.33, .2408467,     0,  1 ],
  [ 'venus',   .329, 2.76, .27,  .61519726,  177,  1 ],
  [ 'earth',   .363, 3.59, 2.03, 1.0000174,   23.4,1 ],
  [ 'mars',    .247, 4.33, 4.97, 1.8808476,   25,  1 ],
  [ 'jupiter', .802, 5.88, 3.93, 11.862615,    3, .94 ],
  [ 'saturn',  .654, 7.65, .54,  29.447498,  26.73,.91 ],
  [ 'uranus',  .481, 9.49, 2.74, 84.016846,   97.77,.98 ],
  [ 'neptune', .463,10.87, 5.36,164.79132,    28,.99 ]
]
const TAU=2*Math.PI
const yearSeconds=96

function belt(){
  const positions=[]
  let seed=534
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296
  for(let i=0;i<1680;i++){
    const a=TAU*rand(),r=4.91+.32*(rand()+rand()-1)
    positions.push(Math.cos(a)*r,(rand()-.5)*.23,Math.sin(a)*r)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  return new T.Points(geometry,new T.PointsMaterial({size:1.35,color:0xcfbfa8,opacity:.48,transparent:true,depthWrite:false,sizeAttenuation:false}))
}

export function create(){
  const root=new T.Group(),targets=Object.create(null),surface=materials(),dust=belt(),glow=corona(catalog[0][1])
  root.add(dust,glow)
  const sphere=new T.SphereGeometry(1,112,72)
  const orbits=new T.Group()
  root.add(orbits)
  const entries=catalog.map(([id,size,d,phase,period,tilt,flatten],i)=>{
    const sun=new T.Vector3(0,0,1)
    const body=new T.Mesh(sphere,surface(i,sun))
    body.scale.y=flatten
    const system=targets[id]=new T.Group()
    system.add(body)
    system.rotation.z=tilt*Math.PI/180
    system.scale.setScalar(size)
    if(i===6||i===7)system.add(rings(i===7,sun))
    root.add(system)
    if(i){
      const path=[]
      for(let k=0;k<384;k++)path.push(new T.Vector3(d*Math.cos(k*TAU/384),0,d*Math.sin(k*TAU/384)))
      orbits.add(new T.LineLoop(new T.BufferGeometry().setFromPoints(path),new T.LineBasicMaterial({
        color:0x9fb7d6,transparent:true,opacity:i>4?.29:.36,depthWrite:false
      })))
    }
    return {id,size,d,phase,period,system,body,sun}
  })

  function update(t,id){
    const focus=!!targets[id]
    dust.visible=orbits.visible=!focus
    dust.rotation.y=TAU*t/(yearSeconds*4)
    glow.visible=!focus||id==='sun'
    entries.forEach(({id:key,d,phase,period,body,system,sun},i)=>{
      const angle=phase-TAU*t/(period*yearSeconds)
      system.position.set(Math.cos(angle)*d,0,Math.sin(angle)*d)
      if(d)sun.copy(system.position).normalize().negate()
      system.visible=!focus||id===key
      body.rotation.y=(i===5?.78:i===3?2.95:0)+t*(i===0?.023:i===5?.027:.069)
    })
  }
  function view(id,aspect=1){
    if(!targets[id]) {
      const pitch=Math.asin(T.MathUtils.clamp(.87/aspect,.45,.8))
      const span=24.6/Math.max(1,Math.min(aspect,1.9))
      return {center:[0,0,0],span,yaw:0,pitch}
    }
    const {system,size,sun}=entries.find(o=>o.id===id)
    const yaw=Math.atan2(sun.x,sun.z)+.77
    return {center:system.position.toArray(),span:size*(id==='saturn'?5.45:id==='uranus'?4.88:3.18),
      yaw,pitch:id==='saturn'?.41:.18}
  }

  update(0,'')
  return {root,targets,view,update,light:false}
}
