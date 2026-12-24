import {scene,} from '../lib/organics.js'
const {sin,cos,PI,sqrt,abs}=Math
export function create(){
  const {root,targets,part,camera,batch,oval,tube,sheet}=scene()
  const armor=part('bands',[.137,1.623,.553]),nose=part('snout',[-2.263,.552,0])
  const feet=part('claws',[-1.246,.158,.416]),tail=part('tail',[2.574,.236,.119])
  const brown=0x875637,light=0xbb9062,dark=0x563d38
  oval(root,[.03,.875,0],[1.477,.801,.847],brown,27)
  function shell(x,a,k=1){
    const radius=sqrt(Math.max(0,1-(x/1.664)**2))*k
    return [x,.868+1.009*radius*cos(a),.946*radius*sin(a)]
  }
  for(let side of [-1,1]){
    sheet(root,24,42,(u,v)=>shell(side*(.707+.953*u),(2*v-1)*1.851),dark)
    for(let i=0;i<7;i++)for(let j=-8;j<=8;j++){
      const x=side*(.796+.127*i),a=.21*j+.077*(i%2)
      sheet(root,5,6,(u,v)=>shell(x+u*.112*side,(v-.5)*.183+a,1.03+.02*sin(u*PI)),j%2?0x986649:0xac7b58)
    }
  }
  for(let i=0;i<9;i++){
    const x=(i-4)*.159
    sheet(armor,9,49,(u,v)=>shell(x+.157*(u-.5),3.64*v-1.82,1.008+.037*sin(PI*u)),i%2?light:0xb47c51)
    for(let j=-12;j<=12;j++)sheet(armor,5,4,(u,v)=>shell(x+.117*(u-.5),.143*j+.123*(v-.5),1.046+.008*sin(PI*u)),j%2?0x6d4631:brown)
  }
  tube(tail,[[1.284,.941,0],[1.909,.436,0],[2.675,.192,.104],[3.699,.083,.457]],t=>.234*(1-t*.898),brown,31,19)
  for(let i=0;i<16;i++){
    const t=i/16
    oval(tail,[1.625+1.929*t,.144+.434*(1-t)**3.33,.379*t*t],[.055,.192-.153*t,.191-.152*t],light,11).rotation.z=-.583*(1-t)
  }
  oval(nose,[-1.634,.843,0],[.699,.436,.456],brown,21).rotation.z=.452
  tube(nose,[[-1.78,.821,0],[-2.21,.531,0],[-2.595,.357,0]],t=>.386-.271*t,light)
  oval(nose,[-2.592,.352,0],[.104,.127,.133],0x302329)
  for(let s of [-1,1]){
    oval(nose,[-1.933,.918,.351*s],.089,0x13151e,15)
    oval(nose,[-1.979,.944,.419*s],.024,0xffffff,8)
    oval(nose,[-1.536,1.265,.264*s],[.146,.347,.129],brown,18).rotation.z=-.267
    oval(nose,[-1.581,1.317,.344*s],[.094,.232,.07],0xc18469,17).rotation.z=-.262
    for(let k of [-1,1]){
      const x=.943*k,z=.497*s
      tube(root,[[x,.943,z],[x+.122,.462,z],[x,.179,z]],t=>.232-.123*t,brown,13,12)
      oval(feet,[x-.081,.153,z],[.243,.129,.174],dark,13)
      for(let j=-1;j<=1;j++)tube(feet,[[x-.191,.147,z+j*.103],[x-.344,.146,z+.109*j],[x-.492+.074*abs(j),.035,z+.143*j]],t=>.061*(1-.946*t),0xf6da9e,9,7)
    }
  }
  batch(root)
  const frames={bands:[0,1.31,0,2.725,.451,.613],snout:[-1.964,.898,0,2.067,-.57,.18],claws:[-1.106,.24,.458,1.383,-.61,.21],tail:[2.526,.396,.19,2.978,.329,.457]}
  function move(t){nose.rotation.x=.069*sin(2.54*t)}
  for(const node of Object.values(targets))batch(node)
  function update(t=0,id=''){
    root.rotation.y=id?0:.14*sin(.48*t)
    move(t,id)
  }
  function view(id,aspect=1){
    return camera(frames[id]||[0.457,0.898,0,Math.max(7.086/aspect,3.962)*Math.min(1,aspect),-0.421,0.231])
  }
  update()
  return {root,targets,view,update}
}
