import {T,model,group,mesh,bar,bead,box,path,ink,metal,tau} from '../lib/forms.js'
const {PI,sin,cos,min,max}=Math
const point=t=>[t-PI-sin(t),1-cos(t),.19]
export function create(){
  const {root,targets,part}=model()
  const ground=part('track',[-2.5,-.137,.078]),curve=part('arch',[0,2,.19])
  const disk=part('wheel',[0,0,.014]),tip=part('point')
  const dark=metal(0x2c4867),gold=ink(0xffcd53),blue=metal(0x199dd8),accent=ink(0x83f8f9)
  box(ground,dark,8.71,.16,.44,0,-.081,0)
  for(let i=-12;i<=12;i++){
    const x=i*PI/12
    box(ground,i%3?dark:accent,.032,i%3?.067:.147,.031,x,-.116,.231)
  }
  for(const x of [-PI,PI]){
    bead(ground,gold,.065,x,.004,.211)
    mesh(ground,ink(0x81acdb,.334),new T.TorusGeometry(1,.011,6,82),x,1,-.083)
  }
  mesh(disk,blue,new T.TorusGeometry(.949,.05,9,91))
  mesh(disk,accent,new T.TorusGeometry(.871,.014,8,75))
  mesh(disk,ink(0x47adff,.088),new T.CircleGeometry(.939,72))
  for(let j=1;j<8;j++){
    const a=j*tau/8
    bar(disk,blue,.026,[0,0,0],[.94*sin(a),-.94*cos(a),0])
    bead(disk,accent,.031,.949*sin(a),-.949*cos(a),.045,8)
  }
  bead(disk,metal(0xcff4eb),.105,0,0,0)
  bar(tip,gold,.029,[0,0,.083],[0,-1,.168])
  const gem=bead(tip,ink(0xff7352),.098,0,-1,.193,18)
  tip.userData.anchor=gem.position.toArray()
  path(curve,ink(0xffa65e,.378),u=>point(u*tau),.024,123)
  const trace=Array.from({length:107},(_,i)=>{
    const a=point(tau*i/107),b=point(tau*(i+1)/107)
    return bar(curve,gold,.029,a,b,8)
  })
  function update(time=0,id=''){
    const t=min(tau,(.849*time+2.139)%(tau+.73))
    for(const part of [disk,tip]){
      part.position.set(t-PI,1,0)
      part.rotation.z=-t
    }
    trace.forEach((bar,i)=>bar.visible=(i+1)*tau/107<=t)
    disk.visible=id!=='arch'
  }
  function view(id,aspect=1){
    return {center:[0,.947,0],span:9.78/min(2.67,max(1,aspect)),yaw:id?0:-.078,pitch:id?0:.214}
  }
  update()
  return {root,targets,update,view}
}
