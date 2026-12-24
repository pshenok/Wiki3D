// Single-speed drive viewed from its right side. Both sprockets share a pitch.
import * as T from '../lib/three.module.min.js'
import {group,mesh,box,cyl,plate,trim,annulus,circle,paint,steel,light,dark,charcoal,brass,teal,tau} from '../gears/parts.js'

const black=paint(0x152338,.62,.30),blue=paint(0x2979a9,.45,.30)
const orange=paint(0xff6420,.36,.24),titanium=paint(0x6e869d,.65,.26)
const alloy=paint(0xd0edff,.72,.25),yellow=paint(0xffc237,.48,.27)
const pitch=.36, count=56, circumference=count*pitch
const large=32,small=16,R=large*pitch/tau,r=small*pitch/tau,delta=R-r
const crankLength=2.67

// Solve for the shaft spacing that closes the chain with an even link count.
// The runs are external tangents to two pitch circles. Motion along them
// is uniform, neglecting the small speed oscillation of a polygonal chain.
let spacing=(circumference-Math.PI*(R+r))*.5
for(let i=0;i<6;i++){
  const tangent=Math.sqrt(spacing**2-delta**2)
  const error=2*tangent+Math.PI*(R+r)+2*delta*Math.asin(delta/spacing)-circumference
  spacing-=error*spacing/(2*tangent)
}
const frontX=2.22,rearX=frontX-spacing
const A=Math.PI/2+Math.asin(delta/spacing)
const straight=Math.sqrt(spacing**2-delta**2)
const sin=Math.sin(A),cos=Math.cos(A)
function path(s,point){
  if(s<straight)return point.set(rearX+r*cos+s*sin,r*sin-s*cos)
  s-=straight
  if(s<2*R*A){
    const a=A-s/R
    return point.set(frontX+R*Math.cos(a),R*Math.sin(a))
  }
  s-=2*R*A
  if(s<straight)return point.set(frontX+R*cos-s*sin,-R*sin-s*cos)
  const a=-A-(s-straight)/r
  return point.set(rearX+r*Math.cos(a),r*Math.sin(a))
}

function cog(g,n,radius,mat){
  // Each valley is centered on a roller. Round the seat and taper the tips.
  const rim=new T.Shape()
  const profile=[[0,-.094],[.119,-.083],[.203,-.053],[.258,-.011],[.324,.077],[.397,.111],
    [.603,.111],[.676,.077],[.742,-.011],[.797,-.053],[.881,-.083]]
  for(let j=0;j<n;j++)for(const [offset,h] of profile){
    const a=tau*(j+offset)/n
    rim[j===0&&offset===0?'moveTo':'lineTo']((radius+h)*Math.cos(a),(radius+h)*Math.sin(a))
  }
  rim.closePath()
  const hole=new T.Path()
  hole.absarc(0,0,radius*.765,0,tau,true)
  rim.holes.push(hole)
  plate(g,mat,rim,.107,0,0,0,.007,-.007)
}

function chainring(g){
  cog(g,large,R,alloy)
  annulus(g,black,1.267,1.606,.142)
  annulus(g,blue,1.285,1.378,.154)
  trim(g,titanium,1.556,.012,0,0,.072,72)
  circle(5,1.357,(x,y,a)=>{
    const wing=group(g)
    wing.rotation.z=a
    const shape=new T.Shape()
    shape.moveTo(.11,-.215)
    shape.quadraticCurveTo(.88,-.035,1.34,-.257)
    shape.lineTo(1.44,.236)
    shape.quadraticCurveTo(.82,.073,.11,.269)
    shape.closePath()
    plate(wing,black,shape,.188,0,0,0,.021,-.021)
    box(wing,titanium,.702,.101,.032,.76,.048,.095)
    cyl(g,titanium,.179,.235,x,y,0,24)
    cyl(g,alloy,.129,.263,x,y,0,24)
    cyl(g,black,.073,.274,x,y,0,6)
    cyl(g,steel,.042,.28,x,y,0,6)
    circleDetail(g,a+.211)
    circleDetail(g,a-.211)
  },Math.PI/10)
  // A gold witness mark on each wheel makes the 2 to 1 ratio observable.
  cyl(g,yellow,.126,.197,1.435,0,0,20)
  cyl(g,orange,.073,.205,1.435,0,0,20)
  cyl(g,black,.465,.25)
  trim(g,teal,.389,.041,0,0,.124)
  cyl(g,alloy,.313,.37)
}

function circleDetail(g,a){
  const x=1.462*Math.cos(a),y=1.462*Math.sin(a)
  cyl(g,blue,.054,.157,x,y,0,12)
  cyl(g,charcoal,.034,.161,x,y,0,12)
}

function rear(g){
  cog(g,small,r,steel)
  annulus(g,blue,.227,.736,.146)
  annulus(g,titanium,.256,.312,.182)
  trim(g,alloy,.684,.016,0,0,.075)
  circle(8,.50,(x,y,a,i)=>{
    cyl(g,i===0?yellow:alloy,.123,.163,x,y,0,24)
    cyl(g,i===0?orange:charcoal,.092,.171,x,y,0,16)
  })
  cyl(g,dark,.251,.41)
  cyl(g,light,.203,.136,0,0,.207,6)
  cyl(g,black,.126,.102,0,0,.252,6)
  cyl(g,alloy,.077,.126,0,0,.259,6)
  cyl(g,black,.481,.172,0,0,-.36)
  cyl(g,teal,.364,.758,0,0,-.756)
  for(const z of [-.538,-1.137]){
    cyl(g,titanium,.498,.103,0,0,z)
    trim(g,alloy,.452,.023,0,0,z-.05)
  }
  cyl(g,dark,.219,.386,0,0,-1.23)
  cyl(g,light,.144,.125,0,0,-1.423,6)
}

function crank(g,z,dir){
  const h=group(g,null,0,0,z)
  h.rotation.z=dir>0?0:Math.PI
  const shape=new T.Shape()
  shape.moveTo(0,-.277)
  shape.lineTo(crankLength,-.178)
  shape.absarc(crankLength,0,.178,-Math.PI/2,Math.PI/2,false)
  shape.lineTo(0,.277)
  shape.absarc(0,0,.277,Math.PI/2,3*Math.PI/2,false)
  shape.closePath()
  plate(h,alloy,shape,.181,0,0,0,.031,-.031)
  const panel=new T.Shape()
  panel.moveTo(.272,-.144)
  panel.lineTo(crankLength-.222,-.095)
  panel.lineTo(crankLength-.29,.101)
  panel.lineTo(.488,.162)
  panel.closePath()
  plate(h,black,panel,.046,0,0,.093*dir,.015)
  for(let i=0;i<3;i++)
    box(h,i?blue:teal,.062,.182,.012,1.82+.124*i,0,.124*dir).rotation.z=-.33
  cyl(h,black,.201,.215)
  cyl(h,titanium,.139,.242,0,0,0,24)
  cyl(h,charcoal,.086,.253,0,0,0,6)
  cyl(h,black,.124,.221,crankLength,0,0,16)
  cyl(h,light,.079,.228,crankLength,0,0,6)
}

function platform(g,dir){
  const side=group(g)
  if(dir<0)side.rotation.y=Math.PI
  cyl(side,titanium,.086,1.53,0,0,.84,20)
  cyl(side,dark,.146,1.31,0,0,.89,16)
  cyl(side,orange,.088,.087,0,0,1.58,12)
  for(const s of [-1,1]){
    box(side,orange,.155,.203,1.286,s*.514,0,.895)
    box(side,dark,.027,.098,.818,s*.594,0,.897)
    box(side,brass,.027,.062,.757,s*.61,0,.897)
    for(const z of [.37,.876,1.426]){
      box(side,orange,.496,.169,.124,s*.26,0,z)
      cyl(side,black,.036,.266,s*.508,0,z,8,'y')
    }
  }
  box(side,orange,1.04,.184,.128,0,0,.303)
  box(side,orange,1.04,.184,.133,0,0,1.485)
  for(const x of [-.294,.294])box(side,black,.255,.087,.042,x,0,1.555)
}

// One joint consists of a roller, a rivet through the roller and two
// shaped plates. Share the geometry of each plate across the full loop.
function chainLinks(parent){
  const links=[]
  const roller=new T.CylinderGeometry(.079,.079,.161,12).rotateX(Math.PI/2)
  const rivet=new T.CylinderGeometry(.046,.046,.289,10).rotateX(Math.PI/2)
  const shape=new T.Shape()
  const a=.091,b=.062
  shape.moveTo(0,-a)
  shape.bezierCurveTo(.116,-a,.112,-b,.18,-b)
  shape.bezierCurveTo(.248,-b,.244,-a,pitch,-a)
  for(let i=1;i<=8;i++)shape.lineTo(pitch+a*Math.sin(i*Math.PI/8),-a*Math.cos(i*Math.PI/8))
  shape.bezierCurveTo(.244,a,.248,b,.18,b)
  shape.bezierCurveTo(.112,b,.116,a,0,a)
  for(let i=1;i<=8;i++)shape.lineTo(-a*Math.sin(i*Math.PI/8),a*Math.cos(i*Math.PI/8))
  shape.closePath()
  // Keep the curve resolution moderate at this scale.
  const strip=new T.ExtrudeGeometry(shape,{depth:.026,curveSegments:3,bevelEnabled:false}).translate(0,0,-.013)
  for(let j=0;j<count;j++){
    const link=group(parent)
    const key=j===5,outer=j%2===1
    for(const s of [-1,1])mesh(link,key?orange:outer?alloy:titanium,strip,0,0,s*(outer?.124:.092))
    mesh(link,black,roller)
    mesh(link,key?yellow:dark,rivet)
    links.push(link)
  }
  return links
}

export function create(){
  const root=new T.Group()
  const chain=group(root),ring=group(root,null,frontX),sprocket=group(root,null,rearX)
  const cranks=group(root,null,frontX),pedals=group(root,null,frontX)
  const platforms=[group(pedals),group(pedals)]
  rear(sprocket)
  chainring(ring)
  const zNear=.329,zFar=-1.31
  cyl(cranks,titanium,.19,zNear-zFar,0,0,(zNear+zFar)*.5)
  crank(cranks,zNear,1)
  crank(cranks,zFar,-1)
  platform(platforms[0],1)
  platform(platforms[1],-1)
  const links=chainLinks(chain)
  const p=new T.Vector2(),q=new T.Vector2()
  const anchors={chainring:[.08,1.413,.079],sprocket:[-.419,.279,.085]}
  const top=path(straight*.355,p)
  chain.userData.anchor=[top.x,top.y,.13]
  cranks.userData.anchor=[0,0,zNear+.14]
  function update(t=0){
    const phase=.78*t,travel=phase*R
    ring.rotation.z=A+straight/R-phase
    sprocket.rotation.z=A-phase*2
    cranks.rotation.z=.93-phase
    const x=crankLength*Math.cos(cranks.rotation.z),y=crankLength*Math.sin(cranks.rotation.z)
    platforms[0].position.set(x,y,zNear)
    platforms[1].position.set(-x,-y,zFar)
    pedals.userData.anchor=[x,y,zNear+1.43]
    for(const [wheel,marker] of [[ring,anchors.chainring],[sprocket,anchors.sprocket]]){
      const a=-wheel.rotation.z,co=Math.cos(a),si=Math.sin(a)
      wheel.userData.anchor=[marker[0]*co-marker[1]*si,marker[0]*si+marker[1]*co,marker[2]]
    }
    path(travel%circumference,p)
    for(let i=0;i<count;i++){
      path((travel+(i+1)*pitch)%circumference,q)
      const link=links[i],dx=q.x-p.x,dy=q.y-p.y
      link.position.set(p.x,p.y,0)
      link.rotation.z=Math.atan2(dy,dx)
      link.scale.x=Math.hypot(dx,dy)/pitch
      p.copy(q)
    }
  }
  function view(id,aspect=1){
    if(id==='pedals'){
      const v=platforms[0].position
      return {center:[frontX+v.x,v.y,v.z+.81],span:3.13,yaw:-.57,pitch:.52}
    }
    if(id==='sprocket')return {center:[rearX,0,-.1],span:3.11,yaw:-.35,pitch:.22}
    if(id==='chainring')return {center:[frontX,0,0],span:4.97,yaw:.12,pitch:.16}
    if(id==='chain')return {center:[-1.64,1.23,0],span:2.52,yaw:-.33,pitch:.49}
    if(id==='cranks')return {center:[frontX,0,-.28],span:7.74,yaw:-.53,pitch:.325}
    return {center:[.37,.03,-.34],span:Math.max(7.60,11.66/Math.max(1,aspect)),yaw:-.26,pitch:.32}
  }
  update()
  return {root,targets:{chainring:ring,sprocket,chain,cranks,pedals},update,view}
}
