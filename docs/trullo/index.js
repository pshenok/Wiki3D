import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,box,cyl,bead,dark,brass,teal} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),walls=group(root,[-1.47,-0.827,1.924]),roof=group(root,[-0.043,0.636,1.086]),rooms=group(root,[1.717,-0.713,1.048])
  const stone=paint(0xdfb178,.112,.65),sand=paint(0xffda9f,.14,.641),brick=paint(0xb15d37,.117,.643),grass=paint(0x748c4a,.062,.841),cream=paint(0xffefcd,.091,.642)

  const slate=paint(0x4e5d70,.134,.654),gray=paint(0x7a8390,.127,.61),pale=paint(0xf9f6e8,.079,.662)
  const caps=[],X=-.641,Z=.518
  box(walls,stone,5.837,.163,5.191,0,-1.819,0)
  box(walls,sand,5.795,.067,5.154,0,-1.731,0)
  const build=(x,z,r,y,main)=>{
    const g=main?walls:rooms,body=group(g,null,x,y,z),at=group(main?roof:rooms,null,x,y,z)
    const height=1.719+y
    box(body,pale,2*r,height,2*r,0,-height/2,0)
    box(body,cream,2*r+.046,.112,2*r+.046,0,-.021,0)
    box(body,gray,2*r+.027,.128,2*r+.027,0,-height+.077,0)
    const n=main?15:11,h=1.353*r/n
    for(let i=0;i<n;i++){
      const a=r*(1-.9*i/n),b=a-r*.9/n
      const course=group(at,null,0,i*h,0)
      const outline=[[Math.max(.024,a-.182),0],[a+.027,0],[b,h],[Math.max(.021,b-.173),h],[Math.max(.024,a-.182),0]]
      const form=new T.LatheGeometry(outline.map(v=>new T.Vector2(...v)),32)
      mesh(course,i%3?slate:gray,form)
      if(main)caps.push({course,base:i*h,i})
    }
    const top=group(at,null,0,h*n,0)
    cyl(top,pale,.166,.122,0,.051,0,24,'y',.104)
    bead(top,pale,.109,0,.184,0,16)
    if(main)caps.push({course:top,base:h*n,i:n})
    if(!main){
      for(let j=0;j<2;j++){
        const side=group(body)
        side.rotation.y=j*Math.PI/2
        box(side,stone,.597,.636,.082,0,-.722,r)
        box(side,dark,.454,.491,.091,0,-.722,r+.021)
        for(const s of [-1,1])box(side,teal,.211,.511,.064,s*.323,-.722,r+.063)
      }
    }
  }
  build(X,Z,1.349,-.036,true)
  build(1.69,.071,.981,-.249,false)
  build(-.506,-1.631,.805,-.302,false)
  box(walls,stone,.882,1.262,.134,X,-1.094,1.898)
  box(walls,teal,.686,1.163,.162,X,-1.142,1.937)
  box(walls,dark,.038,1.164,.176,X,-1.142,1.943)
  for(const s of [-1,1])bead(walls,brass,.049,X+s*.09,-1.176,2.055)
  box(walls,gray,1.041,.127,.202,X,-.455,1.956)
  box(walls,pale,1.024,.116,.494,X,-1.654,2.056)
  for(const x of [-1.611,.347]){
    cyl(walls,brick,.134,.331,x,-1.523,2.074,18,'y',.206)
    for(let i=0;i<5;i++)bead(walls,grass,.138,x+.093*Math.sin(i*3.761),-1.343+i*.052,2.074+.074*Math.cos(i*2.816),10)
  }
  function update(t=0){
    const lift=.046*(1-Math.cos(1.072*t))
    for(const {course,base,i} of caps)course.position.y=base+lift*i
    roof.userData.anchor=[-.043,.636+5*lift,1.086]
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[0,0.267,0,8.773,0.665,0.337,1.234],
      walls:[-0.54,-0.902,1.569,4.447,0.342,0.241,1.258],
      roof:[-0.64,1.358,0.517,5.006,0.544,0.263],
      rooms:[0.395,-0.104,-0.353,7.325,0.989,0.653,1.169]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{walls,roof,rooms},update,view}
}
