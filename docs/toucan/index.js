import {scene,curve,points,TAU,V} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,paint,add,oval,tube,rim,sheet,batch,show,camera}=scene()
  const bill=part('bill',[.401,1.147,2.246]),plumes=part('plumage',[.537,.776,.817])
  const feet=part('feet',[.413,-1.269,-.171]),tail=part('tail',[.247,-1.12,-2.109])
  const ebony=0x151c2f,blue=0x243350,indigo=0x34456a,aqua=0x23bdd6,ivory=0xfff9df
  const orange=0xff8e10,red=0xe93035,lemon=0xffd539,ink=0x0c0c12,gray=0x669ca9
  oval(plumes,[0,-.132,-.251],[.761,.874,1.394],ebony,32).rotation.x=-.609
  oval(plumes,[0,.613,.371],[.668,.749,.786],ebony,29)
  oval(plumes,[0,1.011,.713],[.685,.693,.766],ebony,34)
  oval(plumes,[0,.638,.884],[.621,.662,.554],ivory,32)
  oval(plumes,[0,.437,.708],[.582,.678,.491],ivory,26).rotation.x=-.263
  for(const s of [-1,1]){
    const face=(x,y,z,r,c)=>oval(plumes,[s*x,y,z],r,c,22)
    face(.612,1.094,.904,[.098,.248,.229],orange)
    face(.662,1.094,.924,[.081,.164,.162],aqua)
    face(.703,1.094,.935,[.065,.129,.132],ink)
    face(.759,1.129,.964,.023,0xffffff)
    oval(plumes,[s*.576,-.237,-.523],[.238,.518,1.146],blue,22).rotation.x=-.571
    for(let j=0;j<7;j++){
      const u=j/6
      const q=face(.62-.104*Math.abs(2*u-1),-.81+.659*u,-1.074-.16*u,[.119,.143,.854-.146*u],j%2?ebony:blue)
      q.rotation.x=-.512-.156*u
    }
    for(let j=0;j<4;j++){
      const q=face(.735,-.531+.181*j,-.481,[.108,.126,.513],j%2?indigo:blue)
      q.rotation.x=-.467
    }
  }
  // The deep upper bill arches above a shallower lower mandible.
  const beak=(a,t,low,r=1)=>{
    const cap=Math.sqrt(Math.max(0,1-t**5))
    const h=low?.231-.069*t:.517+.149*sin(PI*t)
    const y=.996+.053*t-.296*t**5
    const x=(.497-.211*t)*cap
    return [r*x*cos(a),y+(low?-1:1)*r*h*cap*sin(a),1.174+2.251*t]
  }
  for(const low of [false,true]){
    sheet(bill,34,56,(u,t)=>beak(PI*u,t,low),low?0xfc7019:orange)
    for(const s of [0,1])tube(bill,points(42,t=>beak(PI*s,t,low)),t=>.023*(1-t*.792),ink,38,6)
    sheet(bill,32,14,(u,v)=>beak(PI*u,.073*v,low,1.014),ink)
    sheet(bill,36,24,(u,v)=>beak(PI*u,1-v*(low?.104:.162+.034*sin(PI*u)),low,1.017),ink)
  }
  sheet(bill,21,37,(u,v)=>beak(PI*(.16+.68*u),.077+.688*v,false,1.01),0xffaa13)
  sheet(bill,12,29,(u,v)=>beak(PI*(.374+.252*u),.083+.612*v,false,1.017),lemon)
  for(let j=-3;j<=3;j++){
    const p=[j*.106,-1.308,-2.027+.061*Math.abs(j)]
    const feather=oval(tail,p,[.148,.127,1.127-.054*Math.abs(j)],j%2?blue:ebony,16)
    feather.rotation.x=-.373
    feather.rotation.y=-j*.041
  }
  oval(tail,[0,-1.043,-1.073],[.482,.258,.429],red,19).rotation.x=-.416
  oval(tail,[0,-.728,-1.42],[.431,.127,.388],ivory,16).rotation.x=-.433
  for(const s of [-1,1]){
    tube(feet,[[s*.346,-.68,-.442],[s*.407,-1.099,-.492],[s*.428,-1.376,-.263]],.094,gray,17)
    for(const d of [-1,1])for(const q of [-1,1]){
      const x=s*.428+q*.118
      const z=-.261
      tube(feet,[[s*.428,-1.376,z],[x,-1.417,z+.197*d],[x,-1.611,z+.271*d]],t=>.061-.023*t,gray,16)
      tube(feet,[[x,-1.609,z+.271*d],[x,-1.734,z+.231*d],[x,-1.784,z+.127*d]],t=>.044*(1-t),ink,13)
    }
  }
  const branch=group()
  tube(branch,[[-1.651,-1.729,-.361],[0,-1.625,-.279],[1.624,-1.591,-.237]],t=>.258-.061*t,0x80412d,21,15)
  for(const s of [-1,1])oval(branch,[s*1.62,-1.662+.07*s,-.279+s*.051],[.039,.204,.206],0xd89048,14)
  for(const g of [bill,plumes,feet,tail,branch])batch(g)
  function update(t=0,id=''){
    root.rotation.y=id?0:.173*sin(.641*t)
  }
  const frames={bill:[0,1.132,2.114,3.521,1.212,.159],plumage:[0,.398,.366,3.119,.874,.094],
    feet:[0,-1.399,-.258,2.377,.496,.14],tail:[0,-1.074,-1.851,3.283,2.297,.279]}
  const view=(id,aspect=1)=>camera(frames[id]||[0,-.206,.131,7.322/Math.max(1,Math.min(1.411,aspect)),1.058,.188])
  update()
  return {root,targets,update,view}
}
