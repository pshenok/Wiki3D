import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,box,cyl,bead,plate,circle,steel,light,dark,teal} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),navy=paint(0x164778,.462,.262),white=paint(0xf3f6f9,.224,.33)
  const fuselage=group(root,[-2.314,.231,.572]),wings=group(root,[1.179,.12,-3.224])
  const engines=group(root,[-.955,-.637,1.958]),tail=group(root,[3.822,1.017,0]),fans=[]
  const body=new T.Shape()
  const profile=[[.01,-4.68],[.152,-4.57],[.309,-4.363],[.49,-4.085],[.613,-3.67],[.653,-3.26],[.657,2.142],[.591,2.722],[.391,3.559],[.197,4.231],[.036,4.721]]
  const g=new T.LatheGeometry(profile.map(([r,x])=>new T.Vector2(r,x)),52).rotateZ(-Math.PI/2)
  mesh(fuselage,white,g)
  const belly=bead(fuselage,navy,1,-.278,-.332,0,44)
  belly.scale.set(3.896,.458,.566)
  bead(fuselage,dark,1,-3.887,.326,0,32).scale.set(.362,.147,.543)
  for(const s of [-1,1]){
    for(let i=0;i<26;i++){
      const x=-3.236+i*.211
      if([1,13,24].includes(i)){
        box(fuselage,teal,.132,.472,.058,x,.128,s*.61)
      }else bead(fuselage,navy,1,x,.174,s*.621,12).scale.set(.053,.087,.035)
    }
    const wing=group(wings)
    wing.rotation.x=s*(Math.PI/2-.068)
    const shape=new T.Shape()
    shape.moveTo(-1.294,.376);shape.lineTo(1.568,4.456);shape.lineTo(2.15,4.456)
    shape.lineTo(1.09,1.693);shape.lineTo(.968,.376);shape.closePath()
    plate(wing,light,shape,.128,0,0,s*.219)
    const tip=group(wing,null,1.861,4.446,s*.219)
    tip.rotation.x=-s*1.122
    box(tip,teal,.489,.567,.084,.132,.24,0)
    const engine=group(engines,null,-.439,-.695,s*1.958)
    box(engine,steel,.89,.328,.16,.365,.438,0).rotation.z=.168
    cyl(engine,teal,.419,1.271,0,0,0,38,'x',.321)
    cyl(engine,steel,.441,.106,-.616,0,0,38,'x')
    cyl(engine,dark,.387,.109,-.627,0,0,38,'x')
    cyl(engine,dark,.263,.316,.686,0,0,38,'x',.149)
    const fan=group(engine,null,-.696,0,0)
    circle(14,.213,(y,z,a)=>{
      const blade=group(fan,null,0,y,z)
      blade.rotation.x=a
      box(blade,steel,.035,.279,.048,0,0,0).rotation.x=.185
    })
    cyl(fan,light,.109,.168,0,0,0,28,'x')
    fans.push(fan)
    const rear=group(tail,null,0,.179,0)
    rear.rotation.x=s*Math.PI/2
    const stabilizer=new T.Shape()
    stabilizer.moveTo(2.821,0);stabilizer.lineTo(4.002,1.673);stabilizer.lineTo(4.448,1.673);stabilizer.lineTo(4.019,0)
    stabilizer.closePath()
    plate(rear,teal,stabilizer,.093)
  }
  body.moveTo(2.628,.291);body.lineTo(4.031,1.981);body.lineTo(4.629,1.981);body.lineTo(4.256,.027);body.closePath()
  plate(tail,navy,body,.152)
  for(const s of [-1,1])cyl(tail,teal,.291,.076,4.016,1.342,s*.068)
  function update(t=0){for(const fan of fans)fan.rotation.x=3.071*t}
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[0,.238,0,12.198,-.69,.587,1.423],
      fuselage:[-1.345,0,0,7.956,-.574,.298,1.474],
      wings:[.497,0,0,10.238,-1.551,1.265,1.31],
      engines:[-.439,-.695,1.958,2.838,-1.222,-.281],
      tail:[3.811,.766,0,4.479,-.616,.581]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{fuselage,wings,engines,tail},update,view}
}
