import {scene,points,TAU,curve} from '../lib/organics.js'
const {PI,sin,cos}=Math

// A composite bony fish. Two openings on the near side expose the gills
// and swim bladder. The far side retains the intact contour.
export function create(){
  const {root,targets,part,group,paint,sheet,oval,tube,batch,show,camera}=scene()
  const gills=part('gills',[-2.31,-.037,.70])
  const fins=part('fins',[-.485,1.691,.06])
  const tail=part('tail',[3.45,.433,.038])
  const bladder=part('bladder',[.25,.37,.729])
  const body=group()
  const section=curve([[-4.42,-.168,.042],[-3.66,.037,.636],[-2.49,.055,1.132],[-1.18,.087,1.386],[.017,.045,1.219],[1.32,-.027,.813],[2.773,.009,.288]])
  const flank=(t,a)=>{
    const {x,y,z}=section.getPoint(t)
    return [x,y+z*cos(a),.615*z*sin(a)]
  }
  const band=(lo,hi,from,to,c)=>sheet(body,25,12,(u,v)=>flank(lo+(hi-lo)*u,from+(to-from)*v),c)
  const turquoise=paint(0x2ac0b9,{roughness:.28,metalness:.32})
  const blue=0x186a97,bone=0xe8d788
  for(const sign of [-1,1]){
    band(0,1,0,sign*.781,blue)
    band(0,1,sign*2.292,sign*PI,bone)
    if(sign===-1)band(0,1,-.781,-2.292,turquoise)
  }
  band(0,.278,.781,2.292,turquoise)
  band(.408,.454,.781,2.292,turquoise)
  band(.454,.825,1.71,2.292,turquoise)
  band(.825,1,.781,2.292,turquoise)
  for(const [start,end,max] of [[.278,.408,2.292],[.454,.825,1.71]]){
    for(const t of [start,end])tube(body,points(19,u=>flank(t,.78+(max-.78)*u)),.034,0xf3df85,20)
    for(const a of [.78,max])tube(body,points(26,u=>flank(start+(end-start)*u,a)),.031,0xffffc1,25)
    sheet(body,20,8,(u,v)=>{const [x,y,z]=flank(start+(end-start)*u,.78+(max-.78)*v);return [x,y,z*.144]},0x5f3945)
  }
  for(let i=0;i<60;i++){
    const p=flank(.137+.0141*i,.38+.192*sin(i*1.477))
    oval(body,p,.036+.028*cos(i*2)**2,i%2?0x81dfea:0xffc038,7)
  }
  for(const s of [-1,1]){
    const p=flank(.184,s*1.239)
    oval(body,p,[.222,.229,.086],0xffbf49,18)
    oval(body,[p[0],p[1],p[2]+s*.067],[.148,.161,.086],0x0a1432,18)
    oval(body,[p[0]-.047,p[1]+.077,p[2]+s*.132],.048,0xe1fffe,10)
    tube(body,points(16,u=>flank(.139*u,s*(1.67+.29*u))),.026,0x2c3652,18)
  }
  // Four arches with fine filaments.
  for(let j=0;j<4;j++){
    const t=.301+.029*j
    const arch=u=>{
      const [x,y,z]=flank(t+.017*sin(PI*u),.888+1.30*u)
      return [x,y,z*.827]
    }
    tube(gills,points(22,arch),.058,0xff6650)
    for(let k=1;k<20;k++){
      const [x,y,z]=arch(k/20)
      tube(gills,[[x,y,z],[x-.066,y-.046,z+.04],[x-.119,y-.112,z+.086]],u=>.026-.015*u,k%2?0xfa3f52:0xff8a73,5,5)
    }
  }
  oval(bladder,[-.172,.393,.292],[1.289,.421,.299],paint(0xc2e9f1,{roughness:.222}),29).rotation.z=-.078
  tube(bladder,[[-1.338,.365,.451],[-.15,.364,.598],[.93,.288,.453]],.021,0x91bbed,28)
  const sail=(g,rootLine,tips,c=0xe97818)=>{
    const a=curve(rootLine),b=curve(tips)
    const blade=(u,v)=>a.getPoint(u).lerp(b.getPoint(u),v).toArray()
    sheet(g,29,4,blade,c)
    for(let j=0;j<=14;j++)tube(g,[blade(j/14,0),blade(j/14,1)],u=>.029-.015*u,0xffbe47,3,5)
    tube(g,points(30,u=>blade(u,1)),.024,0xffdc64,32,6)
  }
  sail(fins,[[-1.956,1.31,0],[-.689,1.23,0],[1.286,.775,0]],[[-1.956,1.31,0],[-.874,2.14,0],[.146,1.459,0],[1.286,.775,0]])
  sail(fins,[[.209,-1.02,0],[1.23,-.783,0]],[[.411,-1.459,0],[2.017,-1.012,0]])
  for(const sign of [-1,1]){
    sail(fins,[[-1.95,-.401,.62*sign],[-1.8,-.722,.53*sign]],[[-.837,-.71,1.19*sign],[-.613,-1.08,1.18*sign],[-.938,-1.11,1.19*sign]])
    sail(fins,[[-1.319,-1.109,.274*sign],[-.622,-1.03,.165*sign]],[[-1.136,-1.55,.417*sign],[-.38,-1.70,.45*sign]])
  }
  const caudal=group(tail,[2.637,.001,0])
  sail(caudal,[[0,.273,0],[0,-.286,0]],[[1.602,1.371,0],[1.442,.812,0],[1.131,0,0],[1.434,-.902,0],[1.623,-1.298,0]])
  for(const g of [body,fins,caudal,bladder,gills])batch(g)
  function update(t=0,id=''){
    show(id,id==='fins'?['tail']:[])
    body.visible=!id||id==='fins'
    if(id==='fins')gills.visible=bladder.visible=true
    caudal.rotation.y=.36*sin(3.327*t)
    tail.userData.anchor=[2.64+cos(caudal.rotation.y),.4,-sin(caudal.rotation.y)]
    root.rotation.y=.08*sin(1.66*t)
  }
  const frames={tail:[3.48,0,.018,3.8,.289,.14],bladder:[-.17,.409,.298,3.73,.178,.24],gills:[-2.359,-.02,.459,2.654,.428,.061]}
  function view(id,aspect=1){return camera(frames[id]||[-.074,.169,.05,10.66/Math.min(1.765,Math.max(1,aspect)),-.149,.097])}
  update()
  return {root,targets,view,update}
}
