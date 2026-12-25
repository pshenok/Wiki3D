import {exhibit} from '../lib/exhibit.js'
import {T,metal} from '../lib/forms.js'
import {group,box,plate,cyl,light,dark,teal,steel,brass} from '../gears/parts.js'
const {PI,cos,abs,min,max}=Math
const red=metal(0xd6492b),blue=metal(0x1475ba),glass=metal(0x153854),cream=metal(0xffdfa1),ochre=metal(0xec9c27)
function hull(p,m,length,beam){
  // Waterline viewed from above. The stem sits at the positive end.
  const l=length/2,h=beam/2
  const outline=new T.Shape()
  outline.moveTo(l,0)
  outline.bezierCurveTo(l*.84,h*.91,l*.7,h,l*.43,h)
  outline.lineTo(-l*.85,h)
  outline.quadraticCurveTo(-l,h,-l,.57*h)
  outline.lineTo(-l,-.57*h)
  outline.quadraticCurveTo(-l,-h,-l*.85,-h)
  outline.lineTo(.43*l,-h)
  outline.bezierCurveTo(.7*l,-h,.84*l,-h*.91,l,0)
  for(const [material,depth,y,s] of [[red,.47,-.574,.87],[m,.573,-.108,1],[steel,.074,.182,.996]]){
    const piece=plate(p,material,outline,depth,0,0,0,.024)
    piece.rotation.x=-PI/2
    piece.position.set(0,y-depth/2+.024,0)
    piece.scale.set(s,s,1)
  }
}
export function create(){
  const w=exhibit([0,0.106,0,10.28,6.63,0.32,1.02])
  // Eight snapshots per round trip, including both open gates and mid-lift.
  w.interval=12/8
  const a=w.detail('gates',[-2.36,0.522,0.1],[-2.36,0.522,0.1,4.1,3.403,0.71,0.688])
  const b=w.detail('water',[2.95,-0.091,0.21],[0,0.1,0,9.85,6.4,0.29,1.24])
  const c=w.detail('vessel',[-0.144,0.331,0.16],[0,.2,0,4.55,3.12,0,.12])

  // The positive X direction runs from the upper pool to the lower pool.
  const nearWall=group(a)
  nearWall.name='nearWall'
  for(const s of [-1,1]){
    const wall=s>0?nearWall:a
    box(wall,steel,8.76,2.36,.483,0,-.057,s*1.541)
    box(wall,light,8.78,.119,.536,0,1.161,s*1.541)
    for(let j=-5;j<=5;j++){
      cyl(wall,dark,.072,.184,j*.793,1.279,s*1.538,16,'y')
      cyl(wall,brass,.101,.053,j*.793,1.385,s*1.538,16,'y')
    }
  }
  const span=2.068,r=1.254,back=.412
  // The three water surfaces meet on the actual V of each gate.
  function reach(i){
    const geo=new T.BoxGeometry(1,1,2.596,1,1,2)
    const attr=geo.attributes.position
    for(let j=0;j<attr.count;j++){
      const dx=-back*(1-Math.abs(attr.getZ(j))/1.298)
      const ends=[-4.371,-span+dx,span+dx,4.371]
      attr.setX(j,ends[i+Number(attr.getX(j)>0)])
    }
    geo.computeVertexNormals()
    const block=new T.Mesh(geo,blue)
    b.add(block)
    return block
  }
  for(const end of [-1,1]){
    const high=end<0
    const level=high?.763:-.721
    const block=reach(high?0:2)
    block.scale.y=1.235+level
    block.position.y=(level-1.235)/2
    for(const s of [-1,1]){
      const g=group(s>0?nearWall:a,null,end*span,0,s*r)
      g.name='gate'
      const d=Math.hypot(r,back)
      box(g,teal,d,2.268,.08,d/2,-.024,0)
      box(g,ochre,d,.087,.129,d/2,1.138,0)
      cyl(g,dark,.058,2.49,0,-.018,0,16,'y')
      for(const y of [-.942,-.472,0,.472,.942])box(g,dark,d,.068,.144,d/2,y,0)
      w.motion.push(t=>{
        const u=t%12
        const peak=high?6:0
        const delta=Math.abs(u-peak)
        const f=Math.max(0,1-Math.min(delta,12-delta)/1.236)
        const open=.5-.5*cos(PI*f)
        g.rotation.y=s*(PI-(1-open)*Math.atan2(r,back))
      })
    }
  }
  const middle=reach(1)
  const boat=group(c)
  hull(boat,red,2.227,1.113)
  const lift=.146
  boat.scale.y=.51
  // The lower edge of the stripe sits at the surface throughout the lift.
  const stripe=box(boat,cream,.53,.086,.022,0,.043-lift/boat.scale.y,.586)
  stripe.name='waterline'
  box(boat,cream,1.133,.755,.864,-.214,.593,0)
  box(boat,light,1.228,.138,.957,-.214,1.032,0)
  for(const s of [-1,1])for(const x of [-.553,-.177,.192])box(boat,glass,.275,.351,.02,x,.672,s*.439)
  w.motion.push((t,id)=>{
    nearWall.visible=id!=='vessel'
    stripe.visible=id==='vessel'
    const u=t%12
    const f=Math.min(1,Math.max(0,(Math.min(u,12-u)-1.236)/3.528))
    const y=-.721+.742*(1-cos(PI*f))
    middle.position.y=(y-1.235)/2
    middle.scale.y=y+1.235
    boat.position.y=y+lift
    c.userData.anchor=[0,y+.354,.384]
  })
  return w
}
