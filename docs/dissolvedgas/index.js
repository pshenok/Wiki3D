import {box,bead,bar,frosted,sky} from '../lib/forms.js'
import {steel,brass,dark} from '../gears/parts.js'
import {ivory,cyan,arrow} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

const interval=2.85
export function state(t){
  const q=t/interval%3,j=Math.floor(q),f=q-j
  const levels=[2,4,1,2]
  const old=levels[j],next=levels[j+1]
  const amount=old+(next-old)*(.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,(f-.18)/.33))))
  const a=Math.min(1,Math.max(0,(f-.43)/.52))
  const dissolved=2*(old+(next-old)*a*a*(3-2*a))
  return {fraction:amount/8,dissolved,excess:dissolved-2*amount}
}
export function create(){
  const w=exhibit([.274,.048,0,6.501,4.97,.113,.198])
  w.interval=interval
  const mix=w.detail('mix',[-2.473,2.01,.256],[0,1.307,0,5.696,2.49,.061,.172])
  const solution=w.detail('solution',[-2.493,-2.016,.28],[.028,-.916,0,5.66,2.62,.13,.31])
  const exchange=w.detail('exchange',[2.595,1.85,.69],[.36,.073,0,6.61,4.771,.03,.081])
  const tank=frosted(sky,.078)
  const liquid=frosted(0x26bcd9,.264)
  box(mix,tank,5.2,1.952,1.659,0,1.013,0)
  box(solution,liquid,5.2,1.95,1.659,0,-.945,0)
  for(const sign of [-1,1]){
    const p=sign>0?mix:solution
    box(p,dark,5.429,.211,1.829,0,sign*2.039,0)
    for(const x of [-2.647,2.647])bar(p,steel,.048,[x,0,.733],[x,sign*2,.733])
  }
  box(exchange,cyan,5.31,.059,1.734,0,.046,0)
  const up=arrow(exchange,ivory,1.151,.058)
  const down=arrow(exchange,cyan,1.151,.058)
  down.rotation.z=Math.PI
  up.name='up'
  down.name='down'
  const gas=[],inside=[]
  for(let j=0;j<8;j++){
    gas.push(bead(mix,steel,.186,0,0,0,16))
    const dot=bead(solution,brass,.181,0,0,0,16)
    dot.name='dissolved'
    inside.push(dot)
  }
  w.motion.push((t,id)=>{
    const s=state(t)
    mix.visible=id!=='solution'
    solution.visible=id!=='mix'
    exchange.visible=!id||id==='exchange'
    gas.forEach((p,j)=>{
      const a=t*.946+j*1.655
      p.position.set((j-3.5)*.537-.189,1.009+.218*Math.sin(a),.472*Math.cos(a))
      p.material=j<Math.round(s.fraction*8)?brass:steel
    })
    inside.forEach((p,j)=>{
      const a=t*.765+.833*j,f=Math.min(1,Math.max(0,s.dissolved-j))
      p.visible=f>1e-6
      p.scale.setScalar(Math.cbrt(Math.max(f,1e-6)))
      const k=j*3%8
      p.position.set((k%4-1.5)*1.118+.139*Math.cos(a),-.191+f*(-.359-.84*Math.floor(k/4)+.114*Math.sin(a)),.37*Math.cos(a*2))
    })
    up.scale.y=1+.083*Math.max(0,s.excess)
    down.scale.y=1+.083*Math.max(0,-s.excess)
    up.position.set(2.976,-.544,.094)
    down.position.set(3.388,.606,.094)
  })
  w.update()
  return w
}
