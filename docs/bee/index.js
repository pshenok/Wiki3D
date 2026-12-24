import {scene,curve,points,TAU,V} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,paint,add,oval,tube,rim,sheet,batch,show,camera}=scene()
  const wings=part('wings',[1.41,1.92,.078]),head=part('head',[-1.75,.48,.77])
  const thorax=part('thorax',[-.315,.145,.72]),legs=part('legs',[.951,-1.27,.694])
  const abdomen=part('abdomen',[1.752,-.228,.74])
  const dark=0x372021,black=0x1b1420,umber=0x754021,honey=0xf49c21,gold=0xffc337
  const glass=paint(0xa4e9fa,{transparent:true,opacity:.48,depthWrite:false,roughness:.18})
  const wingPairs=[]
  for(const s of [-1,1]){
    const base=group(wings,[-.326,.754,.296*s])
    wingPairs.push({base,s})
    for(let side=0;side<2;side++){
      const len=side?2.345:3.17
      const skin=(t,v)=>{
        const w=sin(t*PI)**.561*(.267+.33*t)
        return [len*t+w*v*.327,.996*t+.124*sin(PI*t)-.267*t*side,s*(1.892*t+w*v-1.198*t*side)]
      }
      sheet(base,49,11,(t,v)=>skin(t,v*2-1),glass)
      for(const v of [-1,0,1])tube(base,points(32,t=>skin(t,v)),v===1?.025:.012,0x6698a4,36,5)
      for(let j=0;j<4;j++)tube(base,points(12,t=>skin(.2+.176*j+.092*t,2*t-1)),.01,0x75a4ad,12,5)
    }
    batch(base)
    const face=group(head,[-1.839,.064,s*.435])
    face.rotation.y=-s*.421
    oval(face,[0,0,0],[.321,.483,.241],0x35273e,28)
    for(let i=-4;i<=4;i++)for(let j=-3;j<=3;j++){
      const x=(j+.42*(i%2))*.079,y=i*.09,r=1-(x/.321)**2-(y/.483)**2
      if(r>.18)oval(face,[x,y,s*.241*Math.sqrt(r)],.034,i>1?0x786969:0x59423b,6)
    }
    batch(face)
    const ant=[[-2,.385,.214*s],[-2.469,.699,.278*s],[-2.788,.953,.448*s],[-3.213,1.076,.621*s]]
    tube(head,ant,t=>.052-.022*t,dark,21,7)
    oval(head,ant[3],.067,0xaf7833,9)
    for(let i=0;i<3;i++){
      const x=-1.01+i*.59,k=i-1
      const path=[[x,-.211,.327*s],[x+.69*k,-.514,s*.813],[x+.848*k,-1.233,s*1.022],[x+1.106*k,-1.769,s*1.252],[x+1.431*k-.178,-1.809,s*1.359]]
      for(let n=0;n<4;n++){
        tube(legs,path.slice(n,n+2),u=>(n===1?.17:.104)*(1-.39*u),n%2?dark:umber,8,8)
        oval(legs,path[n],.101,black,9)
      }
      if(i===2){
        oval(legs,[x+.806,-.973,1.065*s],[.268,.357,.218],honey,17)
        for(let j=0;j<32;j++){
          const a=j*2.39,b=Math.acos(j/32)
          oval(legs,[x+.805+.229*sin(b)*cos(a),-.973+.317*sin(b)*sin(a),s*(1.063+.202*cos(b))],.065,j%2?gold:honey,8)
        }
      }
    }
  }
  oval(head,[-1.74,.038,0],[.61,.667,.602],dark,28)
  oval(thorax,[-.428,.11,0],[.921,.907,.811],umber,32)
  for(let j=0;j<481;j++){
    const a=j*2.4,b=Math.acos(2*j/481-1)
    const d=[cos(a)*sin(b),cos(b),sin(a)*sin(b)]
    const at=r=>[-.428+.921*d[0]*r,.11+.907*d[1]*r,.811*d[2]*r]
    tube(thorax,[at(.92),at(1.039+.087*sin(j*72))],t=>.046-.044*t,[honey,gold,umber][j%3],4,5)
  }
  function shape(a,v){
    const r=(sin(v*PI)**.683)*(.664+.189*(1-v))
    return [.152+2.942*v,-.147+.112*sin(v*PI)+r*sin(a)-.267*v*v,r*cos(a)]
  }
  for(let j=0;j<11;j++){
    sheet(abdomen,39,14,(u,t)=>shape(u*TAU,(t+j)/11),j%2?j<8?honey:umber:black,true)
  }
  for(const g of [head,legs,thorax,abdomen])batch(g)
  function update(t=0,id=''){
    show(id)
    for(const {base,s}of wingPairs)base.rotation.x=-s*(.162+.316*sin(t*4.57))
    root.rotation.z=.049*sin(t*1.1)
  }
  const frames={head:[-2.092,.166,0,2.79,-.761,.209],thorax:[-.428,.11,0,2.66,.6,.156],legs:[-.266,-.996,0,5.337,.176,.284],wings:[1.105,1.22,0,6.91,-.723,1.289],abdomen:[1.646,-.11,0,3.944,.299,.278]}
  const view=(id,aspect=1)=>camera(frames[id]||[-.073,.283,0,8.21/Math.min(1.342,Math.max(1,aspect)),-.393,.214])
  update()
  return {root,targets,update,view}
}
