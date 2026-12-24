import {metal,box,bead,group,sin,PI,trim,bronze,dark,tile,water,round,exhibit} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,1.461,0,8.425,5.576,0.568,0.382])
  const lens=w.detail('lens',[-0.07,1.61,1.72],[-0.07,1.61,1.72,3.281,2.84,0.48,0.35])
  const boxwork=w.detail('boxwork',[1.212,1.657,-0.68],[1.212,1.657,-0.68,4.577,4.61,1.12,0.493])
  const plate=w.detail('plate',[0,1.644,-2.08],[0,1.644,-2.08,4.525,3.539,3.522,0.406])
  const walnut=metal(0x853c27),gold=metal(0xcc8e44)
  box(w.root,dark,4.216,.182,4.158,0,-.051,-.565)
  box(boxwork,walnut,4.082,3.074,.194,0,1.575,1.297)
  box(boxwork,walnut,.199,3.087,2.161,-1.94,1.567,.136)
  box(boxwork,walnut,4.081,.168,2.16,0,.101,.136)
  for(const s of [-1,1]){
    box(boxwork,trim,4.173,.126,2.428,0,1.577+1.478*s,.213)
    box(boxwork,dark,.135,2.837,.178,s*1.891,1.572,1.358)
    for(const t of [-1,1])bead(boxwork,bronze,.058,s*1.899,1.572+t*1.291,1.456)
  }
  for(const [z,r,d,color] of [[1.481,.84,.115,gold],[1.543,.702,.145,bronze],[1.926,.58,.727,gold],[2.217,.616,.167,dark],[2.318,.646,.148,bronze],[2.413,.52,.062,tile]]){
    round(lens,color,r,d,0,1.587,z).rotation.x=PI/2
  }
  bead(lens,water,.083,.201,1.789,2.447)
  const back=group(boxwork),holder=group(plate)
  for(const s of [-1,1]){
    box(back,trim,.158,2.632,2.57,1.729*s,1.582,-.339)
    box(back,trim,3.587,.108,2.59,0,1.578+1.279*s,-.339)
  }
  box(holder,dark,3.592,2.624,.143,0,1.579,-1.674)
  box(holder,metal(0xa7c4cf),3.059,2.126,.16,0,1.563,-1.709)
  box(holder,bronze,.594,.167,.153,0,2.919,-1.709)
  w.motion.push(t=>{
    const d=.413*(1+sin(t))
    back.position.z=holder.position.z=-d
    plate.userData.anchor=[0,1.534,-1.811-d]
    boxwork.userData.anchor=[1.734,1.583,-1.193-d]
  })
  return w
}
