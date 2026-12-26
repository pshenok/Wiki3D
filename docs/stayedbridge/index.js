import {exhibit} from '../lib/exhibit.js'
import {scene} from '../lib/organics.js'
import {arrow} from '../lib/kinetics.js'
import {metal,ink,V} from '../lib/forms.js'
import {group,box,bar,light,dark,copper,steel} from '../gears/parts.js'
const red=metal(0xd6492b),blue=metal(0x1475ba),glass=metal(0x153854),ochre=metal(0xec9c27)

export function create(){
  const w=exhibit([0,0.744,0,11.151,6.52,0.452,0.257])
  const a=w.detail('towers',[2.31,1.327,0],[2.434,1.05,0,5.8,5.7,Math.PI/2,.07])
  const b=w.detail('stays',[-2.98,1.43,0.536],[-2.53,1.65,0,5.57,4.87,0,.075])
  const c=w.detail('road',[0,0.005,0.451],[0,.52,0,10.56,5.64,0,1.56])

  const {batch}=scene()
  const gold=ink(0xffcd32),coral=ink(0xff5343),muted=metal(0x66798e)
  const background=group(c),farTower=group(a)
  const crossbars=group(a),farBar=group(farTower)
  const pull=group(b),compression=group(a),traffic=group(c)
  pull.name='pull'
  compression.name='compression'
  function direction(parent,from,to){
    const delta=V(to).sub(V(from))
    const pointer=arrow(parent,coral,delta.length(),.068)
    pointer.position.set(...from)
    pointer.quaternion.setFromUnitVectors(V([0,1,0]),delta.normalize())
  }
  box(c,blue,10.376,.136,3.711,0,-1.441,0)
  const center=box(c,dark,4.868,.226,1.676,0,0,0)
  center.name='main span'
  const main=metal(0x087572)
  for(const side of [-1,1])box(c,dark,2.59,.226,1.676,side*3.729,0,0)
  for(let i=-12;i<=12;i++)box(c,light,.239,.024,.051,i*.407,.123,0)
  for(const z of [-.838,.838])box(c,steel,10.082,.171,.064,0,.054,z)
  for(const s of [-1,1]){
    const x=s*2.434
    const tower=s===1?a:farTower
    box(background,steel,.427,1.358,1.816,s*4.792,-.781,0)
    box(tower,steel,.739,.62,2.417,x,-1.162,0)
    box(tower,light,.367,.302,1.993,x,-.278,0)
    for(const k of [-1,1]){
      bar(tower,light,.128,[x,-1.236,k*1.111],[x,3.557,k*.669],8)
      if(s===1)direction(compression,[x,2.42,k*1.31],[x,.67,k*1.47])
      for(const side of [-1,1])for(let i=0;i<7;i++){
        const start=x+side*(.426+.301*i)
        const y=1.835+i*.259
        const foot=[start,.165,k*.809],top=[x,y,k*(1.111-.442*(y+1.236)/4.793)]
        bar(b,ochre,.029,foot,top)
        if(s===-1&&side===-1&&k===1&&i===6){
          bar(pull,gold,.057,foot,top)
          const point=u=>[start+(x-start)*u,y*u+.165*(1-u),1.035]
          direction(pull,point(.045),point(.39))
          direction(pull,point(.955),point(.61))
        }
        box(b,copper,.114,.164,.104,start,.162,k*.806)
      }
    }
    bar(s===1?crossbars:farBar,light,.092,[x,2.971,-.722],[x,2.971,.722])
  }
  batch(farTower)
  batch(a)
  batch(b)
  const cables=b.children.find(obj=>obj.material===ochre)
  w.interval=.72
  for(const s of [-1,1]){
    const vehicle=group(traffic,null,0,.214,s*.368)
    vehicle.name=s===1?'yellow car':'red car'
    box(vehicle,s<0?red:gold,.55,.157,.29,0,0,0)
    box(vehicle,glass,.244,.105,.205,-s*.044,.116,0)
    // Two steps per half of the main span, easing in from the shorter approaches.
    w.motion.push(t=>{
      const step=(t/w.interval+.5)%9-4.5
      const excess=Math.max(0,Math.abs(step)-2)
      vehicle.position.x=s*(1.217*step-.119*Math.sign(step)*excess**2)
    })
  }
  w.motion.push((t,id)=>{
    crossbars.visible=farBar.visible=id!=='road'
    pull.visible=id==='stays'
    compression.visible=id==='towers'
    background.visible=farTower.visible=b.visible=!compression.visible
    traffic.visible=!pull.visible&&!compression.visible
    center.material=id==='road'?main:dark
    cables.material=id?muted:ochre
  })
  w.update()
  return w
}
