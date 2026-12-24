import {exhibit} from '../lib/exhibit.js'
import {box,metal,bead,sky,aqua,gold,coral,cyl,casework,brass,nickel,smooth} from '../lib/digital.js'
import {annulus} from '../gears/parts.js'

// One record per legal move, with a complete starting pose for scrubbing.
export function solution(n){
  const stacks=[Array.from({length:n},(_,i)=>n-1-i),[],[]],moves=[]
  function shift(count,from,to,via){
    if(!count)return
    shift(count-1,from,via,to)
    const pose=stacks.map(s=>s.slice()),disk=stacks[from].pop()
    moves.push({pose,disk,from,to,height:stacks[to].length})
    stacks[to].push(disk)
    shift(count-1,via,to,from)
  }
  shift(n,0,2,1)
  return moves
}
export function create(){
  const w=exhibit([0,1.52,0,9.51,5.69,.28,.4])
  w.interval=1.52
  const rods=w.detail('posts',[0,2.3,0],[0,1,0,8.9,4.96,.38,.46])
  const rings=w.detail('disks',[-2.98,.52,0],[0,1.24,0,8.64,5,.45,.42])
  const small=w.detail('recursion',[0,0,0],[0,1.6,0,8.3,4.9,.36,.29])
  const x=i=>3*(i-1),y=i=>.24+i*.47
  box(rods,casework,9.26,.36,3,-.01,-.18,0)
  for(let i=0;i<3;i++){
    cyl(rods,nickel,.107,2.4,x(i),1.2,0,32,'y')
    bead(rods,brass,.117,x(i),2.4,0,20)
    cyl(rods,brass,1.39,.045,x(i),0,0,48,'y')
  }
  const disks=[gold,coral,aqua,sky].map((color,i)=>{
    const disk=annulus(i?rings:small,metal(color),.161,.562+i*.247,.406)
    disk.rotation.x=-Math.PI/2
    return disk
  })
  const plan=solution(4)
  w.motion.push(t=>{
    const tick=t/w.interval%(plan.length+1),k=Math.min(14,Math.floor(tick))
    const {pose,disk,from,to,height}=plan[k]
    pose.forEach((s,i)=>s.forEach((n,h)=>disks[n].position.set(x(i),y(h),0)))
    const p=disks[disk].position
    const phase=start=>smooth(Math.min(1,Math.max(0,(tick-k-start)/.29)))
    p.x=x(from)+(x(to)-x(from))*phase(.315)
    p.y+=(3.11-p.y)*phase(.02)+(y(height)-3.11)*phase(.61)
    small.userData.anchor=disks[0].position.toArray()
    rings.userData.anchor=disks[3].position.toArray()
  })
  return w
}
