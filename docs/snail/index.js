import {scene,curve,points,TAU,V} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,paint,add,oval,tube,rim,sheet,batch,show,camera}=scene()
  const shell=part('shell',[-.93,1.44,.983]),head=part('tentacles',[2.893,.872,.591])
  const foot=part('foot',[.444,-1.42,.556]),opening=part('aperture',[-.21,-.94,1.07])
  const amber=0xba5319,brown=0x60251a,honey=0xee9935,gold=0xffd388,skin=0x42908b,sea=0x80bea2
  // A widening coil with a flared final lip.
  function spiral(t,a,offset=0){
    const u=(t-1)*TAU*2.905,v=u-1.272
    const r=1.449*Math.exp(u*.166),w=r*.56*(1+.193*t**47)+offset
    return [-.683+(r+w*cos(a))*cos(v),.485+(r+w*cos(a))*sin(v),.978-.978*t*t+w*sin(a)*1.132]
  }
  for(let j=0;j<19;j++){
    const c=[honey,gold,amber,brown,honey,honey,gold,brown,honey,amber,brown,gold,honey,honey,honey,brown,amber,amber,honey][j]
    sheet(shell,169,5,(u,v)=>spiral(u,TAU*(j+v)/19),c)
  }
  for(let i=0;i<69;i++){
    const u=.648+i*.005
    tube(shell,points(36,t=>spiral(u,t*TAU,.003)),.0065,0xd78948,32,5)
  }
  rim(opening,a=>spiral(1,a),.072,gold)
  oval(foot,[-.275,-1.435,0],[3.313,.375,.818],sea,48)
  oval(foot,[.281,-1.133,0],[2.448,.532,.743],skin,36)
  tube(foot,[[-.638,-1.024,0],[.819,-.986,0],[1.736,-.844,0],[2.333,-.497,0]],t=>.82-.348*t,skin,43,24)
  oval(foot,[2.327,-.536,0],[.598,.474,.483],sea,31)
  for(const s of [-1,1]){
    for(let j=0;j<16;j++){
      const t=j/15
      oval(foot,[2.305-1.522*t,-.509-.342*t,.432*s+.189*t*s],.067+.019*cos(3*j),sea,7)
    }
    const line=[[2.33,-.353,.207*s],[2.472,.223,.412*s],[2.827,.781,.606*s],[3.11,1.065,.716*s]]
    tube(head,line,t=>.147-.089*t,skin,25,12)
    oval(head,line[3],.122,sea,14)
    oval(head,[3.173,1.138,.757*s],.072,0x183339,12)
    const low=[[2.672,-.685,.232*s],[3.019,-.632,.421*s],[3.413,-.581,.472*s]]
    tube(head,low,t=>.098-.063*t,sea,19,9)
    oval(head,low[2],.072,skin)
  }
  for(const g of [head,shell,foot])batch(g)
  const wave=[]
  for(let i=0;i<29;i++){
    const x=-3.30+i*.212,w=Math.sqrt(1-((x+.275)/3.313)**2)
    wave.push(oval(foot,[x,-1.445-.323*w,0],[.076,.075,.43*w],0xd7dd99,10))
  }
  function update(t=0,id=''){
    show(id,id==='tentacles'?['foot']:id==='aperture'?['shell','foot']:[])
    head.rotation.x=.124*sin(1.81*t)
    wave.forEach((g,j)=>g.scale.y=.08+.037*sin(t*4.33-.855*j))
    root.rotation.y=.129*sin(.494*t)
  }
  const frames={shell:[-.733,.637,.01,5.311,.18,.316],tentacles:[2.755,.183,.171,3.314,1.09,.124],
    aperture:[.05,-.659,.11,4.021,1.009,.563],foot:[-.105,-1.343,0,7.743,.089,-.607]}
  const view=(id,aspect=1)=>camera(frames[id]||[-.018,.218,.11,8.549/Math.min(1.393,Math.max(1,aspect)),-.305,.201])
  update()
  return {root,targets,update,view}
}
