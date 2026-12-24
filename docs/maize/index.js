import {scene,points} from '../lib/organics.js'
const {sin,cos,PI}=Math
const bone=0xf2d3a0,light=0xffe8ba,tan=0xc69056,ivory=0xffffdf,gold=0xffb62c
export function create(){
  const {root,targets,part,oval,tube,sheet,batch}=scene()
  const coat=part('coat',[-2.004,1.031,-0.503])
  const starch=part('starch',[0.717,1.358,0.042])
  const germ=part('germ',[-0.787,-1.196,0.218])
  const tip=part('tip',[0,-2.853,0.076])
  // A dent kernel in lengthwise section. The narrow tip faces the cob.
  const wall=(u,a)=>{
    const width=(.795+1.71*u+.385*sin(PI*u))*(1-.251*u**14)
    return [width*cos(a),5.255*u-2.592+.097*sin(PI*u*2)*cos(a)+u**13*.327*cos(a)**2,-(1.31+.099*sin(PI*u))*(.57+.43*u)*sin(a)]
  }
  for(let i=0;i<9;i++)sheet(coat,42,7,(u,v)=>wall(u,PI*(i+v)/9),i%3?gold:0xff9e1b)
  for(const u of [0,1])sheet(coat,39,12,(a,v)=>{
    const [x,y,z]=wall(u,PI*a)
    return [x*v,u?2.584+.373*v*v*cos(a)**2:-2.592,z*v]
  },gold)
  const inside=(u,v)=>{
    const [x,y]=wall(u,0),[X,Y]=wall(u,PI)
    return [(X+(x-X)*v)*.953,.968*(Y+v*(y-Y))-.354*(1-(2*v-1)**2)*u**12,.018]
  }
  sheet(starch,56,36,inside,light)
  for(const v of [0,1]){
    tube(coat,points(48,u=>inside(u,v)),u=>.066+.043*u,0xfd9517,48,9)
    tube(coat,points(46,u=>inside(v,u)),.108,0xffb01b,51,9)
  }
  for(let i=0;i<149;i++){
    const u=.18+.77*(i*.61803399%1),v=.05+.90*(i*.41421356%1)
    if(u<.501&&v<.515)continue
    const p=inside(u,v)
    oval(starch,p,[.092,.066,.025],i%2?0xffcd6b:0xffdda2,8)
  }
  oval(germ,[-.627,-.961,.077],[.69,1.536,.163],0xc66515,31).rotation.z=.189
  oval(germ,[-.701,-.942,.184],[.536,1.388,.144],gold,29).rotation.z=.161
  tube(germ,[[-.476,-2.23,.268],[-.543,-1.627,.319],[-.876,-1.078,.341],[-.927,-.141,.32]],u=>.057+.124*sin(PI*u),ivory,26,12)
  for(let i=0;i<3;i++){
    tube(germ,[[-.78,-1.129,.391],[-.864-.153*i,-.656,.387],[-.65-.241*i,-.066,.296]],u=>.03+.053*sin(PI*u),i%2?0x768b31:0xbeca47,19)
  }
  oval(tip,[0,-2.69,-.244],[.871,.298,.611],tan,24)
  for(let i=0;i<8;i++)oval(tip,[(i-3.5)*.18,-2.774,.147],[.094,.231,.132],i%2?bone:light)
  for(const g of Object.values(targets))batch(g)
  function update(t=0){

    phase=t
  }
  let phase=0
  const frames={
    coat:[-0.766,0.024,-0.227,4.673,5.812,-1.012,0.187],
    starch:[0,1.193,0.026,5.628,4.56,0.189,0.211],
    germ:[-0.766,-1.006,0.12,3.616,4.148,-0.301,0.283],
    tip:[0,-2.123,0.053,2.811,2.746,0.326,-0.014]
  }
  function view(id,aspect=1){
    const [x,y,z,w,h,yaw,pitch]=frames[id]||[0,0.012,0,5.87,7.004,-0.612,0.138]
    return {center:[x,y,z],span:Math.max(w/aspect,h)*Math.min(1,aspect),yaw:yaw+(id?0:.104*Math.sin(phase*.354)),pitch}
  }
  update()
  return {root,targets,update,view}
}
