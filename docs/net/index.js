import {model,group,box,bead,bar,metal,ink,sky,mint,grape,gold,coral,aqua} from '../lib/forms.js'
export function create(){
  const {root,targets,part}=model()
  const s=1.6,d=s/2
  const faces=part('faces'),walls=part('folds',[0,0,0]),corners=part('vertices',[0,0,0])
  const joints=[],points=[],edges=[]
  const line=ink(0xb3e9f5)
  const dot=metal(0xffe8ab)
  function panel(parent,dx,dz,c){
    const hinge=group(parent,null,dx*d,0,dz*d)
    const center=group(hinge,null,dx*d,0,dz*d)
    box(center,metal(c),s-.048,.037,s-.048)
    if(dx||dz)joints.push({hinge,dx,dz})
    for(const [a,b] of [[-1,-1],[-1,1],[1,1],[1,-1]]){
      const p=[d*a,0,d*b],q=[d*b,0,-d*a]
      const marker=bead(corners,dot,.06,...p,10)
      const edge=bar(walls,line,.016,p,q,7)
      points.push({center,marker})
      edges.push({center,edge})
    }
    return center
  }
  panel(faces,0,0,sky)
  panel(faces,-1,0,mint)
  panel(faces,1,0,grape)
  panel(faces,0,1,coral)
  const back=panel(faces,0,-1,aqua)
  panel(back,0,-1,gold)
  function update(t=0,id=''){
    const a=id==='vertices'?Math.PI/2:(.5+.5*Math.cos(t*.79+1.62))*Math.PI/2
    joints.forEach(({hinge,dx,dz})=>hinge.rotation.set(-dz*a,0,dx*a))
    faces.updateMatrixWorld(true)
    for(const {center,marker} of points){
      marker.matrixAutoUpdate=false
      marker.matrix.makeTranslation(...marker.position.toArray()).premultiply(center.matrixWorld)
      marker.matrixWorldNeedsUpdate=true
    }
    for(const {center,edge} of edges){
      edge.matrixAutoUpdate=false
      edge.matrix.compose(edge.position,edge.quaternion,edge.scale).premultiply(center.matrixWorld)
      edge.matrixWorldNeedsUpdate=true
    }
    walls.userData.anchor=[d*(1+Math.cos(a)),d*Math.sin(a),.8]
    corners.userData.anchor=[-d*(1+2*Math.cos(a)),2*d*Math.sin(a),-.8]
    line.color.setHex(id==='folds'?0xffda56:0xd9f7ff)
  }
  function view(id){return {center:id==='vertices'?[0,.8,0]:[0,.24,-.39],span:id==='vertices'?3.7:7.85,yaw:-.42,pitch:.84}}
  update()
  return {root,targets,update,view}
}
