import {box,bead,group,tau} from '../lib/forms.js'
import {brass,steel,dark,cyl,trim} from '../gears/parts.js'
import {red,blue,ivory,arrow} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

const interval=1.32
export function state(t){
  const angle=t*tau/(8*interval)
  const phases=[0,1,2].map(i=>angle-i*tau/3)
  const volts=phases.map(a=>Math.cos(a))
  const power=volts.map(v=>v*v)
  return {phases,volts,power}
}
export function create(){
  const w=exhibit([0,.01,0,7.21,5.11,.041,.096])
  w.interval=interval
  const arms=w.detail('arms',[-2.23,2.139,.04],[-1.731,.642,0,3.74,3.69,.07,.11])
  const volts=w.detail('volts',[2.48,2.22,0],[0,.63,0,7.11,3.59,0,0])
  const power=w.detail('power',[1.02,-2.03,.06],[0,-.09,0,7.01,4.76,0,.035])
  const x=-1.738,y=.624,r=1.459
  cyl(arms,dark,1.576,.165,x,y,-.144,48)
  trim(arms,steel,1.571,.052,x,y,-.02,60)
  for(let i=0;i<24;i++){
    const a=tau*i/24
    const tick=box(arms,steel,.031,i%2?.087:.138,.037,x-r*Math.sin(a),y+r*Math.cos(a),0)
    tick.rotation.z=a
  }
  box(arms,steel,3.08,.029,.033,x,y,0)
  cyl(arms,ivory,.196,.283,x,y,.109,22)
  box(volts,dark,3.043,3.255,.194,1.785,y,-.141)
  for(const k of [-2,-1,0,1,2])box(volts,k===0?ivory:steel,3.096,k===0?.067:.021,.053,1.785,y+k*r/2,-.018)
  box(power,dark,6.551,.727,.348,0,-1.839,0)
  for(const sx of [-1,1])box(power,steel,.072,.606,.09,sx*3.155,-1.839,.212)
  const parts=[red,blue,brass].map((mat,i)=>{
    const arm=group(arms,null,x,y,.123)
    arrow(arm,mat,r-.087,.074)
    bead(arm,mat,.114,0,r,0,14).name='tip'+i
    const bar=box(volts,mat,.604,1,.165,.834+.95*i,y,.084)
    const dot=bead(volts,mat,.095,bar.position.x,y,.166,14)
    const portion=box(power,mat,1,.459,.16,0,-1.839,.216)
    bar.name='bar'+i
    portion.name='watts'+i
    return {arm,bar,dot,portion}
  })
  w.motion.push((t,id)=>{
    const s=state(t)
    volts.visible=id!=='arms'
    power.visible=!id||id==='power'
    let offset=-3.096
    parts.forEach(({arm,bar,dot,portion},i)=>{
      const height=r*s.volts[i],length=4.128*s.power[i]
      arm.rotation.z=s.phases[i]
      bar.position.y=y+height/2
      bar.visible=Math.abs(height)>1e-8
      bar.scale.y=Math.max(Math.abs(height),1e-8)
      dot.position.y=y+height
      portion.position.x=offset+length/2
      portion.visible=length>1e-8
      portion.scale.x=Math.max(length,1e-8)
      offset+=length
    })
  })
  w.update()
  return w
}
