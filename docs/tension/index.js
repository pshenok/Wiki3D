import {box,bar,group,frosted} from '../lib/forms.js'
import {steel,brass,dark,cyl} from '../gears/parts.js'
import {arrow,ivory,cyan,red} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

const interval=2.9
export function state(t,width){
  const tension=.025,drop=.02*(1-Math.cos(Math.PI*t/interval))
  const height=.04+drop,area=2*width*height
  return {drop,height,area,force:2*tension*width,work:2*tension*width*drop}
}

export function create(){
  const w=exhibit([0,-.17,0,6.14,5.36,.13,.147])
  w.interval=interval
  const film=w.detail('film',[-2.44,1.1,.04],[-1.92,.31,0,2.87,3.73,.48,.13])
  const width=w.detail('width',[2.67,.33,.02],[0,-.19,0,6.09,4.65,.025,.065])
  const force=w.detail('force',[1.26,-1.15,0],[0,-.25,0,6.18,4.86,-.22,.2])
  const top=1.9
  for(const [p,x,length] of [[film,-1.92,.04],[width,1.16,.08]]){
    const size=length*36,rack=group(p,null,x,0,0)
    for(const side of [-1,1]){
      const dx=side*size/2
      bar(rack,steel,.047,[dx,-1.27,0],[dx,top,0])
      cyl(rack,dark,.1,.14,dx,-1.3,0,16,'y')
      for(let i=0;i<9;i++)box(rack,ivory,.128,.026,.06,dx+.065*side,top-i*.36,0)
    }
    bar(rack,steel,.075,[-size/2-.1,top,0],[size/2+.1,top,0])
    const sheet=box(rack,frosted(0x43bcf8,.45),size,1,.022)
    const sheen=group(rack)
    for(let i=0;i<3;i++){
      const s=1-i*.16
      box(sheen,[cyan,ivory,cyan][i],.022,.22*s,.012,-size*.26+i*.1,.22,.03).rotation.z=-.34
    }
    const wire=group(rack)
    bar(wire,brass,.081,[-size/2-.082,0,0],[size/2+.082,0,0])
    for(const dx of [-size/2,size/2])cyl(wire,brass,.107,.24,dx,0,0,18,'y')
    const pull=arrow(force,red,1,.055)
    pull.rotation.z=Math.PI
    wire.name='wire'
    sheet.name='film'
    pull.name=length===.04?'short':'long'
    w.motion.push(t=>{
      const s=state(t,length),h=36*s.height
      wire.position.y=top-h
      sheet.scale.y=sheen.scale.y=h
      sheen.position.y=sheet.position.y=top-h/2
      pull.position.set(x,top-h-.132,0)
      pull.scale.y=310*s.force
      if(p===width)width.userData.anchor=[x+size/2,wire.position.y,0]
      else film.userData.anchor=[x-size*.31,top-.22*h,0]
      if(p===width)force.userData.anchor=[x,pull.position.y-pull.scale.y,0]
    })
  }
  w.motion.push((t,id)=>{
    width.visible=force.visible=id!=='film'
  })
  w.update()
  return w
}
