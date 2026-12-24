import {T,model,bar,box,bead,metal,ink} from '../lib/forms.js'
const {min,max,floor}=Math
const spacing=.813,drop=.566,top=2.731
const at=(row,index)=>[(index-row/2)*spacing,top-row*drop]

export function create(){
  const {root,targets,part}=model()
  const board=part('pegs',[0,top,.12]),ball=part('path'),slots=part('bins',[-2.44,-1.58,.15])
  const chart=part('distribution',[.389,-2.683,.094])
  const steel=metal(0x95bdd3),dark=metal(0x184265),light=ink(0x63dbe8)
  box(root,metal(0x132643),6.856,6.934,.18,0,0,-.125)
  for(const side of [-1,1]){
    bar(root,steel,.066,[side*3.377,3.395,0],[side*3.377,-3.396,0])
    bar(root,steel,.066,[-3.377,side*3.395,0],[3.377,side*3.395,0])
    bar(board,dark,.091,[side*.289,3.303,.038],[side*3.13,-.887,.038])
    bar(board,light,.019,[side*.289,3.303,.128],[side*3.13,-.887,.128])
  }
  const pegs=[]
  for(let row=0;row<7;row++){
    const layer=[]
    for(let j=0;j<=row;j++){
      const [x,y]=at(row,j)
      bar(board,steel,.081,[x,y,-.035],[x,y,.17],11)
      layer.push(bead(board,metal(0x86dff9),.078,x,y,.15,11))
    }
    pegs.push(layer)
  }
  box(slots,steel,6.605,.074,.35,0,-1.824,.108)
  for(let i=-4;i<=4;i++)box(slots,steel,.055,.726,.326,i*spacing,-1.47,.109)
  const runner=bead(ball,ink(0xffcd46),.106,0,0,.222,16)
  const trail=Array.from({length:36},()=>bead(ball,ink(0xf28746),.024,0,0,.202,7))
  const indicator=[]
  const counts=[1,7,21,35,35,21,7,1]
  for(let j=0;j<counts.length;j++){
    const x=at(7,j)[0],h=counts[j]*.0352
    const tint=metal([0x6055d8,0x528cff,0x1fc6cb,0x46e3a6][min(j,7-j)])
    box(chart,tint,.674,h,.193,x,-3.259+h/2,.045)
    box(chart,light,.674,.021,.201,x,-3.259+h,.05)
    indicator.push(box(slots,ink(0xffcd46),.713,.079,.26,x,-1.748,.125))
  }
  function update(t=0,id=''){
    // Visit every seven-bit path once per cycle. The order is illustrative.
    const now=t*1.746+4.51,route=(floor(now/8.6)*37+45)%128
    const elapsed=now%8.6
    const steps=[0]
    for(let j=0;j<7;j++)steps.push(steps[j]+((route>>j)&1))
    const location=u=>{
      if(u>=7)return [at(7,steps[7])[0],max(-1.593,at(7,0)[1]+.185-1.09*(u-7))]
      const row=floor(u),v=u-row
      const [x,y]=at(row,steps[row])
      const dx=spacing*(steps[row+1]-steps[row]-.5)
      return [x+v*dx,y+.185-drop*v+.641*v*(1-v)]
    }
    const [x,y]=location(elapsed)
    runner.position.set(x,y,.222)
    ball.userData.anchor=[x,y,.222]
    trail.forEach((m,j)=>{
      const u=min(7,elapsed)-(j+1)*.196
      m.visible=u>0
      m.position.set(...location(max(0,u)),.221)
    })
    pegs.forEach((row,j)=>row.forEach((m,k)=>{
      m.material.color.setHex(steps[j]===k&&j<=elapsed?0xff7236:0x86dff9)
    }))
    indicator.forEach((m,j)=>m.visible=j===steps[7]&&elapsed>=7)
  }
  function view(id){
    return {center:[0,id==='distribution'||id==='bins'?-.088:0,0],span:id==='distribution'||id==='bins'?7.51:8.33,pitch:id?0:.138,yaw:id?0:.234}
  }
  update()
  return {root,targets,update,view}
}
