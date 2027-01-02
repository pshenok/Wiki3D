import {group,bar,box,bead,frosted,sky} from '../lib/forms.js'
import {steel,dark,copper,brass,cyl,trim} from '../gears/parts.js'
import {red,blue,ivory,arrow} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

// One half-cycle transfers a charge of 1930 C in the example. Equal molar
// volumes and two electrons per metal atom make the width changes equal.
const half=5,F=96485
export function state(t){
  const u=t%(2*half)/half,f=1-Math.abs(1-u)
  const direction=u<1?1:-1,charge=1930*f,amount=charge/(2*F)
  return {f,direction,charge,amount,widths:[.814-.528*f,.286+.528*f]}
}
const wireX=2.611,wireY=2.186,lead=.532
function position(q,x,y,start,end){
  const rise=y-start,width=end+x,n=q*(rise+width)
  return n<rise?[-x,start+n]:[-x+n-rise,y]
}
function symbol(p,sign){
  const m=group(p)
  m.name=sign>0?'positive':'negative'
  cyl(m,sign>0?blue:red,.138,.093,0,0,0,18)
  box(m,ivory,.193,.043,.044,0,0,.064)
  if(sign>0)box(m,ivory,.043,.193,.044,0,0,.064)
  return m
}

export function create(){
  const w=exhibit([0,.025,0,7.724,5.985,.069,.119])
  w.interval=half/2
  const wire=w.detail('wire',[-2.586,2.198,.019],[0,1.181,0,6.931,4.263,.079,.132])
  const bridge=w.detail('bridge',[1.173,.769,.1],[0,.485,0,5.326,4.638,.022,.1])
  const plates=w.detail('plates',[2.613,-2.16,.34],[0,.054,0,7.272,5.653,.025,.119])
  const bulb=group(wire),supply=group(wire)
  bulb.name='lamp'
  supply.name='source'
  cyl(bulb,brass,.472,.376,0,wireY,0,40)
  trim(bulb,ivory,.478,.067,0,wireY,.193)
  for(let j=0;j<8;j++){
    const a=(j+.5)*Math.PI/4
    const point=r=>[r*Math.cos(a),wireY+r*Math.sin(a),.193]
    bar(bulb,ivory,.026,point(.58),point(.72))
  }
  for(const d of [-1,1])bar(bulb,ivory,.041,[d*.234,wireY-.222,.205],[-d*.234,wireY+.222,.205])
  box(supply,dark,1.279,.879,.425,0,wireY,0)
  for(const d of [-1,1])box(supply,d<0?blue:red,.361,.079,.092,d*.322,wireY,.249)
  box(supply,red,.079,.361,.095,.322,wireY,.249)
  const legs=[],strips=[]
  for(const d of [-1,1]){
    const x=d*2.092
    const jar=group(plates,null,x,-1.34,0)
    box(jar,dark,2.829,.192,1.682,0,-1.121,0)
    box(jar,frosted(sky,.275),2.667,1.766,1.462,0,-.142,0)
    for(const dx of [-1.355,1.355]){
      for(const z of [-.778,.778])bar(jar,steel,.037,[dx,-1.038,z],[dx,1.131,z])
      bar(jar,steel,.037,[dx,1.131,-.778],[dx,1.131,.778])
    }
    bar(jar,steel,.053,[-1.37,1.135,-.778],[1.37,1.135,-.778])
    const contact=d*wireX
    const strip=box(plates,d<0?steel:copper,1,1.592,.691,contact,-1.41,0)
    strip.name=d<0?'left':'right'
    strips.push(strip)
    box(plates,d<0?steel:copper,.245,1.165,.54,contact,-.081,0)
    bar(wire,dark,.096,[contact,.431,0],[contact,wireY,0])
    bar(wire,dark,.096,[contact,wireY,0],[d*.422,wireY,0])
    const dots=Array.from({length:7},()=>{
      const m=bead(wire,brass,.084,0,0,0,12)
      m.name='electron'
      return m
    })
    legs.push(dots)
  }
  const shell=frosted(0x91cfff,.168),top=.781,start=-1.715,radius=1.265
  for(const d of [-1,1])bar(bridge,shell,.333,[d*radius,start,0],[d*radius,top,0],22)
  bar(bridge,shell,.333,[-radius-.167,top,0],[radius+.167,top,0],22)
  const lanes=[1,-1].map(sign=>Array.from({length:9},()=>symbol(bridge,sign)))
  const flow=arrow(wire,brass,1.104,.054)
  flow.name='direction'
  w.motion.push(t=>{
    const s=state(t)
    bulb.visible=s.direction===1
    supply.visible=!bulb.visible
    flow.rotation.z=-s.direction*Math.PI/2
    flow.position.set(-.552*s.direction,1.455,.19)
    strips.forEach((m,i)=>m.scale.x=s.widths[i])
    legs.forEach((dots,i)=>dots.forEach((m,j)=>{
      let q=(2*s.f+j/dots.length)%1
      if(i)q=1-q
      const [x,y]=position(q,wireX,wireY,lead,-.639)
      m.position.set(i?-x:x,y,.118)
    }))
    lanes.forEach((icons,i)=>icons.forEach((m,j)=>{
      const offset=i?-.168:.168
      const a=radius+offset,b=top+offset
      const u=(s.f*1.5+j/icons.length)%1,q=i?1-u:u
      const [x,y]=position(2*Math.min(q,1-q),a,b,start,0)
      m.position.set(q>.5?-x:x,y,.047)
    }))
  })
  w.update()
  return w
}
