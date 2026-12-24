import {T,model,mesh,bar,box,bead,path,ink,metal} from '../lib/forms.js'
const {PI,sin,cos,tan,asin,min,max}=Math
export function create(){
  const {root,part,targets}=model()
  const air=part('incident',[-1.73,1.418,0]),refract=part('transmitted',[1.13,-1.67,0])
  const reflect=part('reflected',[1.84,1.54,0]),normal=part('normal',[0,1.9,0])
  const incoming=50*PI/180,n=1.333
  const bent=asin(sin(incoming)/n)
  const start=[-3.309*sin(incoming),3.309*cos(incoming),0]
  const end=[2.77*tan(bent),-2.77,0]
  const bounce=[-start[0],start[1],0]
  const base=metal(0x285b71)
  box(root,base,6.44,.123,2.32,0,-2.849,0)
  box(root,ink(0x208fcc,.21),6.44,2.78,2.32,0,-1.39,0)
  box(root,ink(0x54c7f5,.31),6.44,.026,2.32,0,0,0)
  for(const z of [-1.16,1.16])bar(root,ink(0x89e8ff),.014,[-3.22,0,z],[3.22,0,z])
  for(let j=-12;j<=12;j++)bar(normal,ink(0xbaf5ff,.9),.016,[0,j*.213,0],[0,j*.213+.106,0],7)
  const guided=[],speedLength=n*2.77/cos(bent)
  for(const [target,arrival,color] of [[air,start,0xffdc64],[reflect,bounce,0xee7c57],[refract,end,0x5effca]]){
    bar(target,ink(color),.026,[0,0,0],arrival)
    bar(target,ink(color,.22),.074,[0,0,0],arrival)
    const angle=target===refract?bent:incoming
    const x=target===air?-1:1,y=target===refract?-1:1
    path(target,ink(color),u=>[x*.778*sin(u*angle),y*.778*cos(u*angle),0],.019,28)
    for(let j=0;j<5;j++){
      const dot=bead(target,ink(0xfff9dc),.052,0,0,0,10)
      guided.push(t=>{
        const d=(j*.748+t*.93)%(target===refract?speedLength:3.309)
        const u=target===air?1-d/3.309:target===refract?d/(speedLength):d/3.309
        dot.position.set(arrival[0]*u,arrival[1]*u,0)
      })
    }
  }
  const tip=new T.Vector3(...start)
  const cool=metal(0x44627f)
  for(const [i,length] of [.052,.058,.46,.058].entries()){
    const f=1+([0,.055,.318,.592][i])/3.309,h=length/6.618
    bar(air,i===1?ink(0xffce37):cool,i===0?.096:.163,tip.clone().multiplyScalar(f-h).toArray(),tip.clone().multiplyScalar(f+h).toArray())
  }
  function update(t=0){for(const fn of guided)fn(t)}
  function view(id,aspect=1){
    const [x,y,w]=({incident:[-1.39,1.16,4.88],reflected:[1.199,1,4.54],transmitted:[.824,-1.1,4.63],normal:[0,0,6.84]})[id]||[0,-.17,8.05/min(1.14,max(1,aspect))]
    return {center:[x,y,0],span:w,yaw:id?.01:.196,pitch:id?.047:.223}
  }
  update()
  return {root,targets,update,view}
}
