import * as T from '../lib/three.module.min.js'
import {group,mesh,box,cyl,plate,paint,brass,copper,dark,charcoal} from '../gears/parts.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos,PI}=Math
export function create(){
  const w=exhibit([.18,0,0,8.93,5.34,.32,.47])
  const panels=w.detail('boards',[2.87,1.19,0],[1.039,.1,0,7.22,5.83,.61,.72])
  const pouch=w.detail('folds',[.88,.11,1.445],[.716,0,0,5.74,4.69,.45,.33])
  const nozzle=w.detail('nozzle',[-2.991,.09,0],[-2.63,0,0,3.6,2.75,-.93,.19])
  const leather=paint(0x963d2b,.047,.69),oak=paint(0xef974e,.132,.44)
  const shape=new T.Shape(),edges=[]
  function add(x,z){
    if(edges.length)shape.lineTo(x,z)
    else shape.moveTo(x,z)
    edges.push([x,z])
  }
  add(0,-.39)
  for(let i=0;i<=48;i++){
    const a=-2.024+4.048*i/48
    add(2.944+1.565*cos(a),1.585*sin(a))
  }
  add(0,.39);shape.closePath()
  const colors=[leather,paint(0xc45635),leather,paint(0xa54b39)]
  const body=group(w.root,null,-1.66,0,0)
  cyl(body,copper,.467,.727,0,0,0,46,'x')
  cyl(body,brass,.167,1.681,-1.124,0,0,42,'x',.413)
  cyl(nozzle,copper,.209,.214,-3.731,0,0,40,'x')
  cyl(nozzle,charcoal,.141,.038,-3.838,0,0,40,'x')
  cyl(nozzle,brass,.493,.12,-2.002,0,0,44,'x')
  const joint=group(pouch,null,-1.66,0,0)
  for(const s of [-1,1]){
    const board=group(panels,null,-1.66,0,0)
    plate(board,oak,shape,.142,0,s*.186,0,.015).rotation.x=PI/2
    box(board,oak,1.839,.238,.512,5.033,s*.183,0)
    box(board,copper,.106,.264,.546,5.723,s*.183,0)
    for(let j=0;j<8;j++){
      const [x,z]=edges[4+j*6]
      cyl(board,brass,.079,.058,x*.957,s*.266,z*.923,10,'y')
    }
    if(s===1){
      cyl(board,dark,.311,.046,2.88,.267,0,36,'y')
      cyl(board,brass,.362,.061,2.88,.263,0,36,'y')
      cyl(board,dark,.275,.059,2.88,.281,0,36,'y')
    }
    w.motion.push(t=>{
      const a=.179+.117*cos(t*1.7)
      board.rotation.z=s*a
      if(s>0)panels.userData.anchor=[3.04,.192+a*4.75,.089]
    })
  }
  for(let i=0;i<4;i++){
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(new Array(edges.length*6).fill(0),3))
    const faces=[]
    for(let j=0;j<edges.length;j++){
      const p=j*2,q=(p+2)%(edges.length*2)
      faces.push(p,q,p+1,q,q+1,p+1)
    }
    geometry.setIndex(faces)
    colors[i].side=T.DoubleSide
    mesh(joint,colors[i],geometry).frustumCulled=false
    w.motion.push(t=>{
      const a=.179+.117*cos(t*1.7)
      const v=geometry.attributes.position
      edges.forEach(([x,z],j)=>{
        for(let k=0;k<2;k++){
          const u=(i+k-2)/2
          v.setXYZ(2*j+k,x*cos(a)*(1+(i+k)%2*.031),u*(.196+x*sin(a)),z*(1+(i+k)%2*.103))
        }
      })
      v.needsUpdate=true
      geometry.computeVertexNormals()
      geometry.computeBoundingSphere()
    })
  }
  w.update()
  return w
}
