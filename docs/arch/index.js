// A semicircular masonry barrel. The teaching cutaway draws the key forward
// along the river, keeping the rest of the arch stationary.
import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,box,cyl,plate,bar,light,dark,brass,teal} from '../gears/parts.js'

const sands=[0xe7b384,0xe5a46d,0xd79362,0xf2c18e,0xb87252].map(c=>paint(c,.035,.76))
const blocks=[0xad6551,0xb67357,0xc67d5a,0xbd664b,0xaf5f46].map(c=>paint(c,.026,.75))
const river=paint(0x197aa0,.21,.37),wake=paint(0x53c8d0,.16,.42)
const sienna=paint(0x864634,.03,.75),grout=paint(0x664035,.035,.88),key=paint(0xffbf39,.20,.45)
const red=paint(0xe24626,.19,.45),green=paint(0x649753,.08,.84),pine=paint(0x08734e,.07,.82)
const S=.734,I=3.046,O=3.753,top=S+O+.04,reach=5.488,count=17
const sides=[-1,1]
function sector(i){
  const a=i*Math.PI/count+.002,b=(i+1)*Math.PI/count-.002
  const s=new T.Shape()
  s.absarc(0,0,O,a,b,false)
  s.absarc(0,0,I,b,a,true)
  s.closePath()
  return s
}
function masonry(g){
  // Clip staggered stone courses at the extrados of the arch.
  let n=0
  const rows=10,thickness=(top-S)/rows
  for(const side of sides){
    for(let i=0;i<rows;i++){
      const lo=i*thickness,hi=(i+1)*thickness-.022
      const minX=y=>Math.sqrt(Math.max(0,(O+.024)**2-y**2))
      for(let x=reach;x>0;){
        const end=Math.max(0,x-(x===reach&&i%2?.433:.807))
        const far=x-.017
        if(minX(hi)<far-.014){
          const outline=[]
          let bottom=lo
          if(minX(lo)>far)bottom=Math.sqrt((O+.024)**2-far**2)
          outline.push([far*side,hi])
          for(let j=0;j<=5;j++){
            const y=hi+(bottom-hi)*j/5
            outline.push([Math.max(end,minX(y))*side,y])
          }
          outline.push([far*side,bottom])
          const shape=new T.Shape(outline.map(([u,v])=>new T.Vector2(u,v)))
          shape.closePath()
          plate(g,blocks[(n++*7+i)%5],shape,2.606,0,S,0,.008,-.007)
        }
        x=end
      }
    }
    // Recessed mortar behind the face stones.
    const infill=new T.Shape()
    infill.moveTo(side*reach,0);infill.lineTo(side*reach,top-S);infill.lineTo(0,top-S)
    for(let j=0;j<=36;j++){
      const a=j*Math.PI/72
      infill.lineTo(O*side*Math.sin(a),O*Math.cos(a))
    }
    infill.closePath()
    plate(g,grout,infill,2.48,0,S,0,0)
  }
}

function bank(parent){
  const g=group(parent)
  box(g,river,11.614,.445,5.556,0,-.222,0)
  box(g,wake,11.607,.066,5.554,0,-.109,0)
  let seed=23
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  for(const s of sides){
    box(g,sienna,1.935,.96,5.534,4.811*s,.433,0)
    box(g,green,1.912,.168,5.519,4.823*s,.942,0)
    for(const d of sides){
      for(let i=0;i<5;i++){
        const x=(4.168+i*.323)*s,z=(1.904+rnd()*.308)*d
        const h=.941+rnd()*1.371
        cyl(g,grout,.058,.554,x,1.284,z,7,'y')
        for(let j=0;j<3;j++)cyl(g,j%2?green:pine,.246-j*.041,.598*h,x,1.384+h*(.172+.204*j),z,8,'y',.006)
      }
      for(let i=0;i<7;i++){
        mesh(g,blocks[i%5],new T.DodecahedronGeometry(.247+.114*rnd()),(3.692+.235*rnd())*s,.155+rnd()*.44,(1.2+i*.212)*d)
      }
    }
  }
  const ripples=[]
  for(let i=0;i<100;i++){
    const mark=box(g,i%4?wake:light,.021+.026*rnd(),.012,.093+.329*rnd(),(rnd()-.5)*6.295,.005,0)
    ripples.push([mark,5.25*rnd()])
  }
  // An anchored dinghy for a sense of scale.
  const boat=group(g,null,.121,0,1.666)
  const hull=new T.Shape()
  hull.moveTo(-.858,-.08);hull.lineTo(-1.108,.342);hull.lineTo(1.024,.307)
  hull.lineTo(.815,-.068);hull.closePath()
  plate(boat,red,hull,.712,0,0,0,.044,-.042)
  box(boat,light,2.102,.067,.737,-.037,.344,0)
  box(boat,grout,1.871,.019,.587,-.034,.38,0)
  for(const s of sides)box(boat,sands[3],.187,.034,.605,.413*s,.4,0)
  bar(boat,sienna,.035,[.431,.409,0],[.467,1.664,0],10)
  const sail=new T.Shape()
  sail.moveTo(.394,.519);sail.lineTo(.412,1.64);sail.lineTo(-.84,.571);sail.closePath()
  plate(boat,light,sail,.035,0,0,0,.007)
  const pennant=new T.Shape()
  pennant.moveTo(.43,1.511);pennant.lineTo(.441,1.733);pennant.lineTo(.892,1.644);pennant.closePath()
  plate(boat,red,pennant,.022,0,0,0,.004)
  return t=>{
    boat.position.y=.037*Math.sin(2.07*t)
    boat.rotation.z=.041*Math.sin(1.71*t)
    boat.rotation.y=.19+.11*Math.sin(.844*t)
    ripples.forEach(([k,u])=>k.position.z=(u+.492*t)%5.25-2.625)
  }
}

export function create(){
  const root=new T.Group()
  const keystone=group(root,[0,3.449,1.493],0,S)
  const stones=group(root,[-2.891,1.797,1.37],0,S)
  const abutments=group(root,[3.491,.413,1.521])
  const deck=group(root,[2.46,top+.463,1.318])
  const riverMotion=bank(root)
  for(let i=0;i<count;i++){
    if(i===8)plate(keystone,key,sector(i),2.945,0,0,0,.031,-.031)
    else plate(stones,sands[(i*3+2)%5],sector(i),2.783,0,0,0,.024,-.024)
  }
  masonry(deck)
  for(const s of sides){
    box(abutments,blocks[1],2.473,.466,3.028,s*4.227,.213,0)
    box(abutments,sands[1],2.619,.223,3.171,s*4.205,.619,0)
    box(abutments,grout,2.528,.073,3.061,s*4.204,.458,0)
    for(let i=0;i<14;i++){
      const x=(i-6.5)*.79
      box(deck,blocks[(i+1)%5],.766,.4,.267,x,top+.279,s*1.187)
      box(deck,sands[(i+2)%5],.772,.101,.34,x,top+.516,s*1.184)
    }
  }
  box(deck,sands[3],11.158,.167,2.793,0,top+.044,0)
  for(let i=0;i<24;i++)box(deck,blocks[(i+2)%5],.448,.044,2.111,(i-11.5)*.462,top+.145,0)
  function update(t=0,id=''){
    riverMotion(t)
    keystone.position.z=id==='keystone'?1.121+.421*Math.sin(.91*t):0
  }
  function view(id,aspect=1){
    if(id==='keystone')return {center:[0,4.06,1.58],span:4.632,yaw:.562,pitch:.256}
    if(id==='stones')return {center:[-2.07,2.969,.631],span:5.466,yaw:.372,pitch:-.192}
    if(id==='abutments')return {center:[3.679,1.121,1.116],span:4.11,yaw:-.427,pitch:.21}
    if(id==='deck')return {center:[.265,4.159,0],span:7.74,yaw:-.852,pitch:.662}
    return {center:[0,2.193,0],span:Math.max(8.452,13.71/Math.max(1,aspect)),yaw:-.515,pitch:.272}
  }
  update()
  return {root,targets:{keystone,stones,abutments,deck},update,view}
}
