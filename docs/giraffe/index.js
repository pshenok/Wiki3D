import {scene,curve,points,TAU,V} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,paint,add,oval,tube,rim,sheet,batch,show,camera}=scene()
  const neck=part('neck',[.29,1.667,1.267]),coat=part('coat',[.577,.104,.041])
  const horns=part('ossicones',[.174,3.185,1.776]),legs=part('legs',[.313,-1.319,.794])
  const gold=0xffc662,cream=0xffe3a8,rust=0xba5029,amber=0xcf692b,chestnut=0x86361e,brown=0x572733,black=0x231d29
  // Patches conform to the neck and barrel, leaving pale channels between.
  function spotted(g,at,cols,rows,start,end){
    sheet(g,62,34,(u,v)=>at(u,v,1),cream,true)
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const n=cols*j+i
      const patch=(a,r)=>{
        const u=(i+.47*(j%2)+.459*r*cos(a))/cols
        const v=start+(end-start)*(j+.502+.502*r*sin(a))/rows
        return at(u+.013*sin(v*12),v+.014*sin(u*TAU*3),1.018)
      }
      sheet(g,12,4,(u,v)=>{
        const a=u*TAU,r=v*(.998+.058*sin(a*4+n))
        return patch(a,r)
      },[rust,amber,0xab4525][n%3],true)
    }
  }
  spotted(coat,(u,v,r)=>[.606*r*cos(TAU*u)*sin(PI*v),.084+.725*r*sin(TAU*u)*sin(PI*v)+.198*cos(PI*v),1.472*r*cos(PI*v)-.223],9,8,.045,.945)
  const at=(u,t,r)=>{
    const w=(.512-.388*t+.114*t*t)*r
    return [w*cos(TAU*u),.316+2.45*t-w*.346*sin(TAU*u),.617+1.157*t+.083*sin(6*t)+w*sin(TAU*u)]
  }
  spotted(neck,at,7,8,.06,.971)
  for(let i=0;i<32;i++){
    const q=at(.75,i/34,1)
    tube(neck,[q,[0,q[1]+.149,q[2]-.193]],t=>.083*(1-t),i%2?brown:chestnut,6,7)
  }
  const head=group()
  oval(head,[0,2.737,1.846],[.361,.328,.447],gold,25)
  oval(head,[0,2.548,2.139],[.266,.264,.436],gold,26).rotation.x=.427
  oval(head,[0,2.381,2.452],[.242,.206,.208],0xc77b4d,23)
  tube(head,[[-.189,2.339,2.559],[0,2.318,2.655],[.189,2.339,2.559]],.016,brown,11,5)
  for(const s of [-1,1]){
    oval(head,[s*.124,2.451,2.609],[.05,.036,.034],brown,10)
    oval(head,[s*.296,2.778,2.021],[.082,.089,.086],black,17)
    oval(head,[s*.356,2.814,2.065],.021,0xffffff,9)
    const ear=oval(head,[s*.393,2.921,1.655],[.162,.086,.262],gold,17)
    ear.rotation.set(.29,-s*.931,s*.497)
    const inside=oval(head,[s*.394,2.969,1.68],[.125,.058,.211],0xb06b4c,15)
    inside.rotation.copy(ear.rotation)
    tube(horns,[[s*.124,2.915,1.824],[s*.173,3.237,1.763]],t=>.083-.032*t,gold,8,12)
    oval(horns,[s*.173,3.247,1.753],[.093,.104,.099],brown,14)
    for(const back of [true,false]){
      const x=s*.327,z=back?-1.027:.637,a=back?-.246:.058
      const path=[[x,.207,z],[x,-.536,z+.126],[x,-1.44,z+a],[x,-2.537,z+a+.034],[x,-2.739,z+a+.127]]
      const limb=curve(path)
      tube(legs,limb,t=>.078+.189*(1-t)**3+.031*cos(PI*t)**4,cream,47,14)
      oval(legs,path[2],[.136,.173,.138],gold,14)
      for(let i=1;i<6;i++){
        const p=limb.getPointAt(.041+i*.071)
        const w=.088+.193*(1-.041-i*.071)**3
        for(const q of [-1,1])oval(legs,[p.x+q*.857*w,p.y,p.z],[.037,.087,w*.598],i%2?rust:amber,9)
      }
      for(const q of [-1,1])oval(legs,[x+.057*q,-2.83,z+a+.168],[.082,.109,.164],brown,12)
    }
  }
  tube(coat,[[0,.184,-1.607],[.048,-.367,-1.819],[.119,-1.203,-1.911]],t=>.059-.028*t,gold,16)
  oval(coat,[.116,-1.288,-1.928],[.11,.257,.089],brown,15)
  for(const g of [neck,coat,legs,head,horns])batch(g)
  function update(t=0,id=''){
    root.rotation.y=id?0:.141*sin(t*.573)
  }
  const frames={neck:[0,1.681,1.249,3.542,1.186,.048],coat:[0,.201,-.213,3.887,1.31,.111],
    ossicones:[0,2.89,1.956,1.894,.561,.239],legs:[0,-1.607,-.173,3.872,.993,-.047]}
  const view=id=>camera(frames[id]||[0,.159,.244,7.151,1.133,.074])
  update()
  return {root,targets,update,view}
}
