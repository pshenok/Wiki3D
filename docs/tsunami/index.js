import {exhibit} from '../lib/exhibit.js'
import {T,box,group,metal,mesh,ink,bar} from '../lib/forms.js'
import {brass,plate} from '../gears/parts.js'
import {arrow} from '../lib/kinetics.js'
const {sqrt,exp,max,min,cos,PI}=Math
const start=-4.68,fault=-2.72,slope=-.81,shelf=3.41,coast=3.93
// Shallow-water speed varies as the square root of the water depth.
export function depth(x){return 2.25-2.05*min(1,max(0,(x-slope)/(shelf-slope)))}

// Integrate 1/sqrt(depth) over the flat bottom, linear slope and shelf.
// Every section samples the same arrival time at its shared boundary.
export function arrival(x){
  const end=min(shelf,max(slope,x))
  return (min(x,slope)-start)/1.5+2*(end-slope)/(1.5+sqrt(depth(end)))+max(0,x-shelf)/sqrt(depth(shelf))
}

function waterSection(parent,left,right,count,material,moving=false){
  const geometry=new T.BoxGeometry(right-left,1,2.31,count,2,1)
  const water=mesh(parent,material,geometry,(left+right)/2,0,0)
  water.name='water'
  const {position,normal}=geometry.attributes
  const colors=new T.BufferAttribute(new Float32Array(position.count*3),3)
  const samples=Array.from({length:count+1},(_,i)=>{
    // Match both kinks in the seabed profile exactly.
    const step=(right-left)/count
    let x=left+step*i
    for(const corner of [slope,shelf])if(Math.abs(x-corner)<step/2)x=corner
    const h=depth(x)
    return {x,h,lag:arrival(x),height:.224*(2.25/h)**.25,top:[],edge:[],bottom:[]}
  })
  // The middle ring sits just below the surface to keep a narrow bright
  // waterline. Shared vertices remove the stair steps between columns.
  for(let i=0;i<position.count;i++){
    const sample=samples[Math.round((position.getX(i)/(right-left)+.5)*count)]
    position.setX(i,sample.x-water.position.x)
    const y=position.getY(i)
    if(y>0){
      sample.top.push(i)
      if(normal.getY(i)>0)colors.setXYZ(i,.012,.52,.78)
      else colors.setXYZ(i,.15,.94,1)
    }else if(y===0){
      sample.edge.push(i)
      colors.setXYZ(i,.012,.29,.6)
    }else{
      sample.bottom.push(i)
      // Color by depth so the shallow shelf stays lighter than deep water.
      const f=sample.h/2.25
      colors.setXYZ(i,.012-.007*f,.29-.235*f,.6-.41*f)
    }
  }
  geometry.setAttribute('color',colors)
  geometry.boundingSphere=new T.Sphere(new T.Vector3(),Math.hypot((right-left)/2,2.25,1.16))
  return (time,lift,envelope)=>{
    for(const s of samples){
      const top=envelope*s.height*exp(-2.14*(time-s.lag)**2)
      for(const i of s.top)position.setY(i,top)
      for(const i of s.edge)position.setY(i,top-.055)
      for(const i of s.bottom)position.setY(i,-s.h+(moving?lift:0))
    }
    position.needsUpdate=true
    geometry.computeVertexNormals()
    geometry.boundingBox=null
  }
}

export function create(){
  const w=exhibit([0,-.65,0,10.38,6.62,.26,.25])
  w.interval=.75
  const source=w.detail('source',[-3.7,-2.12,1.2],[-2.65,-1,0,5.3,4.53,.16,.15])
  const deep=w.detail('ocean',[-.72,.14,.71],[0,-.86,0,10.38,4.45,0,.07])
  const shore=w.detail('shoal',[3.33,.29,.68],[2.42,-.58,0,5.1,4.38,-.12,.12])
  const bed=metal(0xbd7941),sand=metal(0xeba958)
  const water=new T.MeshStandardMaterial({vertexColors:true,roughness:.42})
  water.userData.literalRGB=true
  box(source,metal(0x73504a),9.64,.42,2.49,.05,-2.568,0)
  const patch=group(source)
  patch.name='uplift'
  box(patch,bed,fault-start,.442,2.466,(fault+start)/2,-2.471,0)
  const uplift=arrow(patch,brass,.86,.094)
  uplift.position.set(-3.7,-2.52,1.34)
  const bedShape=new T.Shape()
  bedShape.moveTo(fault,-2.47)
  for(const x of [fault,slope,shelf,coast])bedShape.lineTo(x,-depth(x))
  bedShape.lineTo(coast,-2.47)
  bedShape.closePath()
  plate(deep,sand,bedShape,2.45,0,0,0,0)
  box(shore,sand,.94,2.97,2.47,4.4,-.985,0)
  box(shore,metal(0x73ae49),.87,.101,2.44,4.43,.543,0)
  const sections=[
    waterSection(deep,start,fault,32,water,true),
    waterSection(deep,fault,1,64,water),
    waterSection(shore,1,coast,72,water)
  ]
  const rest=bar(w.root,ink(0xffffff),.012,[start,0,1.17],[coast,0,1.17],6)
  rest.name='stillWater'
  let last
  w.motion.push((t,id)=>{
    const stage=t%9
    rest.visible=!!id
    uplift.visible=(!id||id==='source')&&stage<=w.interval+1e-6
    if(stage===last)return
    last=stage
    const lift=.125*(1-cos(PI*min(2,stage/w.interval)))
    patch.position.y=lift
    const envelope=min(1,stage*1.72,(9-stage)*2)
    for(const update of sections)update(stage,lift,envelope)
  })
  w.update()
  return w
}
