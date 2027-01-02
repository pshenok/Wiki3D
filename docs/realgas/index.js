import {group,bar,bead,box,frosted} from '../lib/forms.js'
import {brass,steel,dark,cyl,trim} from '../gears/parts.js'
import {ivory,red,blue,cyan} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

function dial(p,x,y,r,divisions){
  const face=group(p,null,x,y,.3)
  face.scale.setScalar(r)
  cyl(face,dark,1,.2)
  trim(face,steel,.97,.07,0,0,.12)
  const angle=f=>Math.PI*(.67-1.34*f)
  for(let j=0;j<=divisions;j++){
    const a=angle(j/divisions)
    bar(face,ivory,.044,[-.64*Math.sin(a),.64*Math.cos(a),.14],[-.82*Math.sin(a),.82*Math.cos(a),.14],8)
  }
  bar(face,ivory,.078,[0,.5,.142],[0,.857,.142],12)
  const hand=group(face)
  hand.name='needle'
  bar(hand,red,.064,[0,-.11,.18],[0,.69,.18],8)
  bead(face,brass,.13,0,0,.2)
  return f=>hand.rotation.z=angle(f)
}

function jar(p,x,fraction,divisions){
  const g=group(p,null,x,-.37,0)
  box(g,dark,1.89,.16,1.45,0,-1.29,0)
  box(g,steel,1.89,.104,1.45,0,1.26,0)
  box(g,frosted(0x91cfff,.12),1.78,2.42,1.38,0,0,0)
  for(const dx of [-.89,.89])for(const z of [-.69,.69])
    bar(g,steel,.026,[dx,-1.21,z],[dx,1.21,z],8)
  cyl(g,brass,.1,.29,0,1.435,0,16,'y')
  dial(g,0,2.05,.53,divisions)(fraction)
  return g
}

// CO2, OpenStax Chemistry 9.6. Molar volume in L/mol, pressure in atm.
export function state(k){
  const v=[20,.25,.06][k],rt=.082057*360
  const ideal=rt/v,excluded=rt/(v-.0427),pull=3.59/v**2
  const pressure=excluded-pull
  return {ideal,excluded,pull,pressure,z:pressure/ideal}
}

export function create(){
  const w=exhibit([0,.23,0,6.85,4.57,.06,.11])
  const ids=['ideal','attraction','crowded']
  ids.forEach((id,k)=>{
    const x=(k-1)*2.31
    const p=w.detail(id,[x,k===1?-1.64:2.15,.3],[x,.22,0,2.9,4.58,.12,.09])
    const g=jar(p,x,state(k).z/2,6)
    if(k===1){
      for(let j=0;j<5;j++){
        const pair=group(g,null,.1*(j%2?1:-1),(j-2)*.44,0)
        const links=[-.28,0,.28].map(x=>bar(pair,brass,.027,[x-.078,0,0],[x+.078,0,0]))
        const dots=[-1,1].map(()=>bead(pair,cyan,.144,0,0,0,14))
        w.motion.push(t=>{
          const d=.43+.2*Math.sin(2*t+1.88*j)
          pair.rotation.y=.48*Math.cos(t+j)
          pair.rotation.z=.135*Math.sin(t*1.4+j)
          links.forEach((link,k)=>{
            link.position.x=(k-1)*d*.56
            link.scale.y=2*d
            link.visible=d<.55
          })
          dots[0].position.x=-d
          dots[1].position.x=d
        })
      }
    }else if(k===2){
      for(let i=0;i<48;i++){
        const x=(i%4-1.5)*.414,y=(Math.floor(i/4)%6-2.5)*.395,z=i<24?-.298:.298
        const m=bead(g,cyan,.164,0,0,0,12)
        w.motion.push(t=>m.position.set(x+.038*Math.sin(3*t+i*1.72),
          y+.03*Math.cos(4*t+i*3.5),z+.08*Math.sin(2.6*t+i)))
      }
    }else for(let i=0;i<4;i++){
      const m=bead(g,cyan,.125,0,0,0,14)
      w.motion.push(t=>m.position.set(.69*Math.sin(1.5*t+i*1.8),
        .52*(i-1.5)+.128*Math.cos(2*t+i),.4*Math.sin(t+2*i)))
    }
  })
  w.update()
  return w
}
