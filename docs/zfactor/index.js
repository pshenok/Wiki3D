import {box,bead,group,frosted,sky} from '../lib/forms.js'
import {brass,steel,dark,cyl,trim} from '../gears/parts.js'
import {cyan,ivory,blue} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

const interval=2.51
export function state(t){
  const q=t/interval%3,j=Math.floor(q),sample=[10,8,12,10]
  const f=Math.max(0,Math.min(1,(q-j-.15)/.68))
  const volume=sample[j]+(sample[j+1]-sample[j])*(.5-.5*Math.cos(f*Math.PI))
  return {ideal:10,volume,z:volume/10}
}
// The readout is made of raised segments so it turns with the instrument.
function digit(p,x){
  const shapes=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg']
  const lamps=[]
  for(const [key,dx,dy] of [['a',0,2],['b',1,1],['c',1,-1],['d',0,-2],['e',-1,-1],['f',-1,1],['g',0,0]]){
    const side=dx!==0
    const lamp=box(p,ivory,side?.052:.243,side?.223:.052,.066,x+dx*.129,-2.366+dy*.129,.318)
    lamp.name=(x<0?'whole':'tenth')+key
    lamps.push({lamp,key})
  }
  return n=>lamps.forEach(({lamp,key})=>lamp.visible=shapes[n].includes(key))
}
export function create(){
  const w=exhibit([0,-.082,0,5.604,5.945,.068,.115])
  w.interval=interval
  const ideal=w.detail('ideal',[-1.59,2.491,0],[-.978,.283,0,3.592,4.888,.09,.088])
  const reading=w.detail('reading',[1.59,2.491,0],[.978,.283,0,3.592,4.888,-.09,.088])
  const ratio=w.detail('ratio',[.613,-2.547,.299],[0,-.133,0,5.448,5.962,0,.028])
  const base=-1.522,unit=.279
  box(ratio,dark,.427,3.769,.206,0,.15,-.156)
  for(let i=0;i<=12;i++)box(ratio,i===10?brass:ivory,i%2?.324:i===10?.995:.594,.044,.105,0,base+unit*i,.018)
  box(ratio,dark,1.688,.875,.503,0,-2.367,.025)
  const left=digit(ratio,-.353),right=digit(ratio,.353)
  bead(ratio,ivory,.058,0,-2.628,.322,12)
  const glass=frosted(sky,.129)
  for(const [p,sign,mat] of [[ideal,-1,steel],[reading,1,brass]]){
    const x=1.593*sign
    cyl(p,glass,.844,3.835,x,base+1.917,0,32,'y')
    trim(p,steel,.844,.051,x,base+3.835,0).rotation.x=Math.PI/2
    cyl(p,dark,.979,.202,x,base-.101,0,32,'y')
    const head=group(p,null,x,base,0)
    head.name='piston'
    cyl(head,mat,.81,.14,0,.07,0,36,'y')
    cyl(head,steel,.103,.428,0,.336,0,18,'y')
    cyl(head,mat,.344,.086,0,.582,0,24,'y')
    box(head,mat,.794,.037,.042,-sign*1.151,0,0)
    const dots=Array.from({length:17},()=>bead(p,sign<0?blue:cyan,.083,0,0,0,12))
    w.motion.push((t,id)=>{
      p.visible=!id||id==='ratio'||p===w.targets[id]
      const s=state(t),h=unit*(sign<0?s.ideal:s.volume)
      head.position.y=base+h
      dots.forEach((b,i)=>{
        const a=2.4*i+t*.876,r=.288+.099*(i%5)
        const f=.5+.486*Math.cos(a+.84*i)
        b.position.set(x+r*Math.cos(a),base+.12+(h-.24)*f,r*Math.sin(a))
      })
    })
  }
  w.motion.push((t,id)=>{
    const value=Math.round(state(t).z*10)
    left(Math.floor(value/10))
    right(value%10)
  })
  w.update()
  return w
}
