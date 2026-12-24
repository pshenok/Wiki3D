import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,box,cyl,bar,bead,plate,steel,light,brass,teal} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),cream=paint(0xfff2d6,.07,.61),red=paint(0xf45938,.104,.457)
  const navy=paint(0x225180),wood=paint(0xb48158),blue=paint(0x50bccd,.142,.392)
  const mast=group(root,[-.447,4.49,0]),rudder=group(root,[.217,-.485,0],2.613,-.349,0)
  const keel=group(root,[0,-1.279,0]),sails=group(root,[1.193,2.725,.42])
  // A lofted hull with a narrow bow at negative X.
  function strip(g,m,fn,n=40){
    const v=[],idx=[]
    for(let i=0;i<=n;i++){
      const k=2*i
      v.push(...fn(i/n,0),...fn(i/n,1))
      if(i<n)idx.push(k,k+1,k+3,k,k+3,k+2)
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
    geo.setIndex(idx);geo.computeVertexNormals()
    const side=m.clone();side.side=T.DoubleSide
    mesh(g,side,geo)
  }
  const x=u=>6.624*(u-.5),w=u=>.953*Math.sin(2.728*u)*(.851+.365*u)
  const y=u=>.115+1.119*(u-.55)**2
  strip(root,wood,(u,l)=>[x(u),y(u),w(u)*(l*2-1)])
  const bands=[[0,.083,light],[.083,.151,red],[.151,.379,light],[.379,.453,navy],[.453,.956,teal]]
  for(const s of [-1,1]){
    for(const [a,b,m] of bands)
      strip(root,m,(u,l)=>{
        const r=l?b:a
        return [x(u)*(1-.139*r),y(u)-r*(.832+.345*Math.sin(Math.PI*u)),s*w(u)*Math.cos(1.644*r)]
      })
    for(let i=2;i<=9;i++){
      const u=i/10
      cyl(root,navy,.08,.061,x(u)*.963,y(u)-.264,s*w(u)*.925,22)
    }
    bar(mast,steel,.014,[-.45,5.473,0],[.313,.155,s*.898])
  }
  for(const [a,b,m] of bands)strip(root,m,(u,l)=>{
    const r=l?b:a
    return [x(1)*(1-.139*r),y(1)-r*.832,(u*2-1)*w(1)*Math.cos(1.644*r)]
  },3)
  box(root,cream,1.94,.348,1.328,.291,.237,0)
  box(root,navy,1.805,.198,1.371,.291,.35,0)
  box(root,light,1.905,.098,1.412,.291,.474,0)
  for(let i=0;i<4;i++)box(root,light,.063,.234,1.395,-.373+i*.453,.353,0)
  const fin=new T.Shape()
  fin.moveTo(-.892,-.606);fin.lineTo(.881,-.607);fin.lineTo(.442,-2.17);fin.lineTo(-.122,-2.17);fin.closePath()
  plate(keel,navy,fin,.172)
  bead(keel,red,1,.087,-2.149,0,28).scale.set(.814,.187,.184)
  cyl(rudder,steel,.058,1.27,0,0,0,18,'y')
  box(rudder,red,.423,1.129,.133,.178,-.58,0).rotation.z=.115
  cyl(mast,steel,.058,6.383,-.45,3.242,0,26,'y')
  bar(mast,navy,.056,[-.45,.819,0],[2.654,.819,0])
  for(const x of [-3.241,3.062])bar(mast,steel,.015,[-.45,6.384,0],[x,.337,0])
  for(const s of [-1,1]){
    const N=15
    for(let i=0;i<N;i++)strip(sails,s<0?(i<2?teal:cream):([0,4,5,6,11].includes(i)?red:i<5?brass:light),(u,l)=>{
      const v=(i+l)/N,h=.054+.946*(1-v)
      return [-.45+s*(.081+(s>0?2.841:2.339)*h*u),s<0?.71+5.058*v:.851+5.135*v,.425*Math.sin(Math.PI*u)*h]
    },12)
  }
  function update(t=0){rudder.rotation.y=.693*Math.sin(1.15*t)}
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[0,2.018,0,9.77,-.596,.163],
      sails:[0,3.201,0,6.578,.481,.074],
      mast:[-.41,3.285,0,7.464,-.849,.187],
      keel:[0,-1.41,0,3.277,.519,-.237],
      rudder:[2.683,-.796,0,2.475,1.072,-.121]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{sails,keel,rudder,mast},update,view}
}
