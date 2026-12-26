import {Color} from '../lib/three.module.min.js'
import {scene,points,curve,TAU,V} from '../lib/organics.js'
import {tint,blend} from '../lib/animal-skin.js'
const {sin,cos,PI}=Math
const wine=new Color(0x791e36),coral=new Color(0xd65845),pearl=new Color(0xffdbb5)
const skin=0xce5748
function pigment(x,y,z){
  const patches=cos(8*x+sin(13*z))*sin(10*z-4*y)+.5*cos(17*x+13*y)
  const specks=sin(39*x-28*y)*cos(36*z+12*x)
  const base=blend(wine,coral,.6+.33*patches+.22*specks)
  return blend(base,pearl,.15-.43*y+.13*specks+.46*Math.max(0,patches-1))
}

// Step lands halfway through each teaching stage. Hold both ends of
// the reach so readers can compare the clubs with the shorter arms.
const interval=3
const status=t=>Math.floor(t/interval+.5)%4
function tentacleReach(t){
  const stroke=t/interval%4
  const distance=Math.min(stroke,4-stroke)
  const u=Math.max(0,Math.min(1,distance-.5))
  return 1-.125*cos(PI*u)
}

export function create(){
  const {root,targets,part,camera,batch,oval,tube,sheet,group,show,paint}=scene()
  const mantle=part('mantle',[1.51,.58,.38])
  const arms=part('arms',[-1.61,.26,.39])
  const clubs=part('clubs',[-3.99,.32,.65])
  const head=group(root)
  const body=group(mantle)
  tint(sheet(body,56,78,(u,v)=>{
    const r=(.68+.12*sin(PI*v)+.045*Math.exp(-v*55))*(1-v**2)**.83
    return [4*v-.13*cos(TAU*u)*Math.exp(-v*18),r*cos(TAU*u),r*sin(TAU*u)]
  },skin,true),pigment,.49)
  tint(oval(head,[-.41,0,0],[.82,.62,.65],skin,36),pigment,.52)
  // Frame the mouth at the centre of the eight arms in the axial view.
  tint(sheet(head,36,12,(u,v)=>{
    const r=.28-.21*v
    return [-1.17-.12*sin(PI*v),r*cos(TAU*u),r*sin(TAU*u)]
  },skin,true),(x,y,z)=>blend(wine,pearl,.34+.12*cos(12*Math.atan2(y,z))))
  oval(head,[-1.24,0,0],[.067,.08,.08],0x321729,18)
  const eyes=group(head)
  const bronze=new Color(0x683d35),gold=new Color(0xffcf77)
  const ends=[]
  // Batch the recessed cups separately from the skin on each moving part.
  const cups=group(arms),cupMaterial=paint(skin)
  function cup(parent,p,n,r){
    const m=sheet(parent,9,3,(u,v)=>{
      const w=[0,.73,1,.98][Math.round(v*3)]*r
      return [w*cos(TAU*u),-w*sin(TAU*u),[.16,.72,.64,-.18][Math.round(v*3)]*r]
    },cupMaterial,true)
    m.position.copy(p)
    m.quaternion.setFromUnitVectors(V([0,0,1]),n)
  }
  function finish(parent){
    batch(parent)
    tint(parent.children[0],(x,y,z,i)=>blend(wine,pearl,[.05,1,.91,.32][i%4]),.46)
  }
  for(const s of [-1,1]){
    tint(sheet(body,32,30,(u,v)=>{
      const a=TAU*u,w=sin(PI*v)**.73
      return [1.39+2.58*v,.04+w*(.071*cos(a)+.115*sin(PI*v+sin(a))),s*(.2*(1-v)+w*(.73+.69*sin(a)))]
    },skin,true),(x,y,z)=>blend(pigment(x,y,z),pearl,.13+.15*Math.abs(z)),.53)
    const iris=oval(eyes,[-.61,.018,s*.542],[.36,.342,.245],skin,42)
    tint(iris,(x,y,z)=>blend(bronze,gold,.6+.23*sin(33*Math.atan2(y,x))+.16*y),.31)
    oval(eyes,[-.662,.018,s*.705],[.246,.226,.123],0x121426,30)
    oval(eyes,[-.75,.12,s*.812],.041,0xfffdea,12)

    // Extend just the stalk from its base. The club keeps its size and shape.
    const stalk=group(clubs,[-.95,0,s*.23]),tip=group(clubs)
    stalk.name='stalk';tip.name='club'
    tint(tube(stalk,[[0,0,0],[-.78,-.085,s*.18],[-1.72,-.06,s*.37],[-2.52,.12,s*.5]],
      u=>.06+.023*cos(PI*u)**4-.043*u**20,skin,36,12),(x,y,z)=>blend(pigment(x,y,z),pearl,.33))
    tip.rotation.x=-s*.58
    const width=u=>.018+.176*sin(PI*u)**.73+.053*(1-u)**6
    tint(sheet(tip,24,32,(u,v)=>{
      // Nest the base inside the tapered stalk. The overlap ends before
      // the first sucker, leaving every cup on its original surface.
      const overlap=Math.max(0,1-v/.125)**3
      const r=width(v)-.042*overlap
      return [-1.06*v+.055*overlap,.084*v+.6*r*cos(TAU*u),r*sin(TAU*u)]
    },skin,true),(x,y,z)=>blend(pigment(x,y,z),pearl,.24))
    const pads=group(tip)
    for(let i=0;i<10;i++)for(const row of [-1,0,1]){
      const t=.13+.079*i+.021*Math.abs(row),r=width(t)
      const a=row*.64
      cup(pads,V([-1.06*t,.084*t+.6*r*cos(a),r*sin(a)]),V([.08,cos(a),.6*sin(a)]).normalize(),r*(row?.207:.248))
    }
    finish(pads)
    ends.push({s,stalk,tip})
  }
  for(let i=0;i<8;i++){
    const a=TAU*(i+.5)/8
    const radial=V([0,sin(a),cos(a)]),side=V([0,cos(a),-sin(a)])
    const line=curve(points(16,u=>V([-.86-(1.63+.18*cos(2*a))*u,0,0])
      .addScaledVector(radial,.32+.49*u+.17*sin(PI*u)+.14*u**3)
      .addScaledVector(side,.16*sin(5*u+a)*u).toArray()))
    const radius=u=>.143-.131*u
    tint(tube(arms,line,radius,skin,36,12),pigment).name='arm'
    for(let j=0;j<15;j++)for(const row of [-1,1]){
      const t=.16+.065*j-.00145*j*j,r=radius(t)
      const normal=radial.clone().multiplyScalar(-.85).addScaledVector(side,.52*row).normalize()
      cup(cups,line.getPointAt(t).addScaledVector(normal,r),normal,.39*r)
    }
    if(i===0)arms.userData.anchor=line.getPointAt(.54).toArray()
  }
  finish(cups)
  function update(t=0,id='',aspect=1){
    show(id,id==='mantle'?['arms']:[])
    root.rotation.set(0,id?0:.08*sin(.58*t),!id&&aspect<.82?1.08:0)
    const breath=1-.047*sin(t*2.2)
    body.scale.set(1,breath,breath)
    const reach=tentacleReach(t)
    for(const {s,stalk,tip} of ends){
      stalk.scale.x=reach
      tip.position.set(-.95-2.52*reach,.12,s*.73)
    }
    clubs.userData.anchor=V([-.53,.16,0]).applyQuaternion(ends[1].tip.quaternion).add(ends[1].tip.position).toArray()
  }
  function view(id,aspect=1){
    if(id==='arms')return camera([-1.7,0,0,2.48,-1.55,.05])
    if(id==='clubs')return camera([-3.84,.11,0,2.42,.12,1.44])
    if(id==='mantle')return camera([1.51,0,0,5.65,.37,.57])
    if(aspect<.82)return camera([-.29,0,0,Math.max(6.02,9.5*aspect),-.19,.28])
    return camera([-.29,0,0,Math.max(9.91/aspect,4.71)*Math.min(1,aspect),-.44,.51])
  }
  update()
  return {root,targets,update,view,interval,status}
}
