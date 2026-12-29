import {group,box,bead,frosted,sky,coral} from '../lib/forms.js'
import {steel,brass,dark,cyl,trim,bar} from '../gears/parts.js'
import {blue,red,ivory,arrow} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

// One traversal starts immediately downstream of the lower restriction.
const cold=[[0,-1.76],[-2.66,-1.76],[-2.66,-1.06],[-1.29,-1.06],
  [-1.29,-.36],[-2.66,-.36],[-2.66,.36],[-1.29,.36],
  [-1.29,1.06],[-2.66,1.06],[-2.66,1.76],[0,1.76]]
const hot=cold.map(([x,y])=>[-x,y]).reverse()
const lengths=[0]
for(let i=1;i<cold.length;i++)lengths.push(lengths[i-1]+Math.hypot(cold[i][0]-cold[i-1][0],cold[i][1]-cold[i-1][1]))
const span=lengths.at(-1)
const at=(q,side)=>{
  const d=span*(side?1-q:q)
  const i=Math.min(cold.length-2,lengths.findLastIndex(l=>l<=d))
  const f=(d-lengths[i])/(lengths[i+1]-lengths[i])
  const [x,y]=cold[i].map((v,j)=>v+(cold[i+1][j]-v)*f)
  return [side?-x:x,y,.172]
}
export function state(t,i=0){
  const phase=(t/12)%2,high=phase>=1,q=phase%1
  // Some liquid flashes at the restriction. The rest boils in the cold coil.
  const vapor=high?q<.55+.13*Math.cos(i*2.4):i%4===1||q>=.47+.15*Math.sin(i*2.4)
  return {high,vapor,position:at(q,high),cooling:3,work:1,heating:4}
}

export function create(){
  const w=exhibit([0,.06,0,8.84,5.09,.09,.135])
  w.interval=3
  const left=w.detail('evaporator',[-2.65,-1.68,.07],[-1.46,-.1,0,5.74,4.82,.1,.115])
  const drive=w.detail('compressor',[0,2.18,.3],[0,.42,0,7.79,4.68,.045,.09])
  const right=w.detail('condenser',[2.63,-1.68,.07],[0,.01,0,8.79,5.1,.05,.147])
  for(const [k,p] of [left,right].entries()){
    const line=k?hot:cold,x=k?1.965:-1.965
    const tube=frosted(k?coral:sky,.47)
    box(p,frosted(k?coral:sky,.09),1.95,4.047,.39,x,0,-.27)
    for(let j=1;j<line.length;j++){
      bar(p,tube,.139,[...line[j-1],0],[...line[j],0],16)
      if(j!==line.length-1)bead(p,tube,.143,...line[j],0,12)
    }
  }
  const amounts=state(0)
  for(const [p,n,x] of [[left,amounts.cooling,-4.053],[drive,amounts.work,0],[right,amounts.heating,3.112]]){
    const packets=group(p)
    packets.name='energy'
    for(let j=0;j<n;j++){
      const a=arrow(packets,ivory,.903,.065)
      a.position.set(x,x===0?-.041:(j-(n-1)*.5)*.61,0)
      a.rotation.z=x===0?0:-Math.PI/2
    }
  }
  cyl(drive,dark,.605,.517,0,1.76,0)
  trim(drive,steel,.565,.057,0,1.76,.288)
  const rotor=group(drive,null,0,1.76,.351)
  for(let j=0;j<3;j++){
    const blade=group(rotor)
    blade.rotation.z=j*2*Math.PI/3
    box(blade,brass,.147,.363,.074,0,.285,0)
  }
  cyl(rotor,steel,.167,.134,0,0,0)
  for(const d of [-1,1]){
    cyl(left,brass,d<0?.29:.089,.416,d*.208,-1.76,.061,20,'x',d<0?.089:.29)
  }
  const particles=Array.from({length:47},(_,i)=>{
    const ring=trim(w.root,blue,.102,.034,0,0,0,15)
    const drop=bead(w.root,blue,.091,0,0,0,12)
    return t=>{
      const s=state(t+24*i/47,i)
      ring.visible=s.vapor
      drop.visible=!s.vapor
      for(const m of [ring,drop]){
        m.material=s.high?red:blue
        m.position.set(...s.position)
      }
    }
  })
  w.motion.push(t=>{
    rotor.rotation.z=-3.6*t
    particles.forEach(move=>move(t))
  })
  w.update()
  return w
}
