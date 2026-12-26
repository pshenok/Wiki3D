import {exhibit} from '../lib/exhibit.js'
import {T,box,group,mesh,bar,bead,path,ink,tau} from '../lib/forms.js'
import {scene} from '../lib/organics.js'
import {brass} from '../gears/parts.js'
import {arrow,red,blue,cyan} from '../lib/kinetics.js'
const {sin,cos,exp}=Math
const speeds=[4.2,2.51,2.19]
const modes=['compress','shear','surface']
export function motion(mode,x,z,t){
  const a=x*1.85-speeds[mode]*t
  if(mode===0)return [.254*cos(a),0]
  if(mode===1)return [0,.318*sin(a)]
  const f=exp(-z*1.16)
  return [.248*sin(a)*f,.342*cos(a)*f]
}

// A whole P or S column translates together. Surface motion varies with
// depth, so each horizontal row of three blocks moves independently.
function blocks(levels){
  const g=new T.Group()
  for(let depth=0;depth<levels;depth++)for(let k=-1;k<=1;k++)
    box(g,brass,.212,.249,.284,0,-.43*depth,.453*k)
  scene().batch(g)
  return g.children[0].geometry
}

export function create(){
  const w=exhibit([0,0,0,9.86,7.68,.34,.25])
  const column=blocks(3),row=blocks(1)
  const white=ink(0xffffff),outline=ink(0x142335)
  const interval=i=>tau/(8*speeds[i])
  w.interval=interval(0)
  w.motion.push((t,id)=>{w.interval=interval(Math.max(0,modes.indexOf(id)))})
  for(const [i,key] of modes.entries()){
    const y=2.38*(1-i),x0=.463/2
    const g=w.detail(key,[x0,y+.43,.595],[0,y+.24,0,9.05,3.54,0,0])
    const tint=[cyan,blue,red][i],parts=[]
    let tracked
    for(let j=0;j<18;j++)for(let depth=0;depth<(i===2?3:1);depth++){
      const x=.463*(j-8.5),d=.43*depth
      const block=mesh(g,j===9?brass:tint,i===2?row:column,x,y+.43-d,0)
      parts.push({block,x,d})
      if(j===9&&depth===0)tracked=block
    }
    const guides=group(g)
    guides.name='guides'
    const direction=arrow(guides,white,1.8,.05)
    direction.rotation.z=-Math.PI/2
    direction.position.set(x0-.9,y+1.4,.63)
    // Draw the exact path of the front block on the highest layer.
    const track=group(guides,null,x0,y+.43,.63)
    if(i===2)path(track,white,u=>[.248*sin(tau*u),.342*cos(tau*u),0],.017,32,true)
    else{
      const x=i===0?.254:0,h=i===1?.318:0
      bar(track,white,.018,[-x,-h,0],[x,h,0],8)
    }
    const dot=group(track)
    dot.name='sample'
    bead(dot,outline,.092,0,0,.04,12)
    bead(dot,white,.064,0,0,.114,12)
    let last
    w.motion.push((t,id)=>{
      g.visible=!id||id===key
      guides.visible=id===key
      if(!g.visible||last===t)return
      last=t
      for(const {block,x,d} of parts){
        const [dx,dy]=motion(i,x,d,t)
        block.position.set(x+dx,y+.43-d+dy,0)
      }
      dot.position.set(tracked.position.x-x0,tracked.position.y-y-.43,0)
      g.userData.anchor[0]=tracked.position.x
      g.userData.anchor[1]=tracked.position.y
    })
  }
  return w
}
