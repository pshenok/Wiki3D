import {interval,crossing,makeFerry} from '../lib/bridge-crossing.js'
import {cyl,brass} from '../gears/parts.js'
import {metal,bar,box,group,path,stone,ivory,tile,slate,round,poly,exhibit} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,1.52,0,11.72,6.32,.34,.245])
  const towers=w.detail('towers',[1.54,1.83,0.514],[0,1.45,0,6.15,5.62,.21,.8])
  const bascules=w.detail('bascules',[0,.652,0],[0,1.12,0,4.64,3.48,.2,.13])
  const chains=w.detail('chains',[3.16,1.376,0.435],[2.87,1.55,0,5.08,3.68,.32,.21])
  const blue=metal(0x2980ba)
  const river=metal(0x107fa7),red=metal(0xe54a34)
  box(w.root,river,10.324,.131,4.64,0,-.206,0)
  const channel=group(w.root,null,0,-.1405,0)
  channel.scale.setScalar(.55)
  const ferry=makeFerry(channel,0,red,1.96)
  const front=group(towers),leaves=[]
  w.interval=interval
  w.motion.push((t,id)=>{
    const angle=1.237*crossing(t,ferry)
    for(const wing of leaves)wing.rotation.z=-Math.sign(wing.position.x)*angle
    front.visible=id!=='bascules'
    bascules.userData.anchor=[1.08-1.02*Math.cos(angle),.652+1.02*Math.sin(angle),.42]
  })
  for(const s of [-1,1]){
    const x=1.57*s
    // Leave room beneath the fixed approach for the short arm to swing down.
    box(towers,slate,1.166,.292,1.561,x,-.021,0)
    box(towers,slate,.59,.328,1.561,1.858*s,.289,0)
    for(const d of [-1,1])box(d>0?front:towers,slate,.576,.328,.384,s*1.275,.289,d*.588)
    box(chains,slate,3.94,.137,.788,3.068*s,.652,0)
    const wing=group(bascules,null,s*1.08,.652,0)
    wing.name='leaf'
    leaves.push(wing)
    box(wing,slate,1.07,.138,.782,-s*.535,0,0)
    box(wing,red,.043,.15,.793,-s*1.049,0,0)
    bar(wing,blue,.049,[0,0,0],[.29*s,-.214,0])
    box(wing,brass,.232,.19,.66,.29*s,-.214,0).name='balance'
    cyl(towers,blue,.097,1.11,s*1.08,.652,0,20)
    cyl(towers,brass,.055,1.13,s*1.08,.652,0,16)
    box(towers,stone,.861,1.46,1.2,x,2.121,0)
    poly(towers,slate,[[-.517,0],[0,.801],[.517,0]],1.241,x,2.79,0)
    for(const d of [-1,1]){
      box(wing,blue,1.04,.084,.056,-s*.52,.061,.416*d)
      const wall=d>0?front:towers
      box(wall,ivory,.891,.446,.197,x,.63,.553*d)
      box(towers,ivory,.891,1.864,.197,x,1.785,.553*d)
      for(const a of [-1,1]){
        const u=x+a*.346,z=.542*d
        round(wall,stone,.138,.414,u,.6465,z,.138,8)
        round(towers,stone,.138,2.299,u,2.003,z,.138,8)
        round(towers,slate,.165,.489,u,3.375,z,.014,8)
        for(let i=0;i<3;i++)box(towers,tile,.111,.235,.033,x+(i-1)*.185,1.715+a*.387,.668*d)
      }
      const z=.445*d
      box(chains,blue,3.01,.094,.114,s*3.533,.69,z)
      const p=t=>[s*(1.64+3.361*t),.791+1.793*(1-t)**2,z]
      path(chains,blue,p,.052,24)
      for(let j=2;j<12;j++){
        const v=p(j/12)
        bar(chains,blue,.018,[v[0],.68,z],v)
      }
    }
  }
  for(const d of [-1,1]){
    box(towers,blue,3.18,.188,.236,0,2.431,d*.414)
    for(let i=-5;i<=5;i++)box(towers,ivory,.026,.126,.25,i*.201,2.434,d*.414).rotation.z=.628
  }
  w.update()
  return w
}
