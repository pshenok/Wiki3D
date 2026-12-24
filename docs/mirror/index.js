import {T,model,mesh,box,bead,bar,path,metal,ink,tau} from '../lib/forms.js'
const {sin,cos,min,max}=Math
export function create(){
  const {root,part,targets}=model()
  const lamp=part('object',[-1.842,.735,-.886]),glass=part('mirror',[0,1.45,.31])
  const returnPath=part('reflection',[-1.1,.47,1.13]),image=part('image',[1.842,.735,-.886])
  const dark=metal(0x375472),gold=metal(0xd28531)
  const height=.754
  for(const [g,side] of [[lamp,-1],[image,1]]){
    const solid=c=>side<0?c:ink(0x78b9da,.43)
    const x=1.842*side,z=-.886
    bar(g,solid(dark),.563,[x,-1.392,z],[x,-1.286,z],38)
    bar(g,solid(gold),.108,[x,-1.286,z],[x,.421,z])
    bar(g,solid(dark),.246,[x,.149,z],[x,.418,z])
    for(let j=0;j<3;j++)bar(g,solid(gold),.259,[x,.14+j*.083,z],[x,.18+j*.083,z],23)
    bead(g,solid(ink(0xffdc77)),.403,x,height,z,32)
    if(side<0)bead(g,ink(0xffbf66,.29),.51,x,height,z,30)
  }
  box(glass,ink(0x72e5ff,.147),.023,3.06,3.68,0,.029,0)
  for(const s of [-1,1]){
    bar(glass,dark,.066,[0,-1.491,s*1.84],[0,1.559,s*1.84])
    bar(glass,dark,.066,[0,s*1.525+.03,-1.84],[0,s*1.525+.03,1.84])
  }
  const distances=ink(0xbad5fe,.85)
  bar(root,distances,.012,[-1.842,-1.39,-.883],[1.842,-1.39,-.883])
  for(let j=-5;j<=5;j++){
    const x=1.842*j/5
    bar(root,distances,.014,[x,-1.39,-1.076],[x,-1.39,-.701])
  }
  const pulses=[]
  const source=new T.Vector3(-1.842,height,-.886),ghost=source.clone()
  ghost.x*=-1
  for(const [j,y] of [-.14,.281,.854].entries()){
    const contact=new T.Vector3(0,y,.137+.236*j)
    const destination=contact.clone().lerp(ghost,-1.22)
    bar(lamp,ink(0xffd34c),.017,source.toArray(),contact.toArray())
    bar(returnPath,ink(0xff944b),.021,contact.toArray(),destination.toArray())
    bead(glass,ink(0xffffdc),.052,...contact.toArray(),8)
    for(let k=0;k<12;k++)bar(image,ink(0x58eaff),.017,contact.clone().lerp(ghost,k/12).toArray(),contact.clone().lerp(ghost,(k+.59)/12).toArray())
    for(let k=0;k<3;k++){
      const dot=bead(returnPath,ink(0xfff5a3),.055,0,0,0,9)
      pulses.push(t=>{
        const u=((k/3+t*.221)%1)*2.22
        dot.position.copy(u<1?source:contact).lerp(u<1?contact:destination,u<1?u:(u-1)/1.22)
      })
    }
  }
  function update(t=0){for(const fn of pulses)fn(t)}
  function view(id,aspect=1){
    const [x,y,z,d,a]=({object:[-1.842,.126,-.886,3.72,-.407],mirror:[0,.157,.16,5.07,-1.12],reflection:[-.916,.147,.77,5.27,-.11],image:[1.246,.12,-.196,4.38,.296]})[id]||[0,.04,.16,7.44/min(1.28,max(1,aspect)),-.393]
    return {center:[x,y,z],span:d,yaw:a,pitch:id==='reflection'?.754:.324}
  }
  update()
  return {root,targets,update,view}
}
