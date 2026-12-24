import {T,model,mesh,bead,ink,metal} from '../lib/forms.js'
const {sin,cos}=Math

export function create(){
  const {root,part,targets}=model()
  const corners=part('vertices'),rails=part('edges'),cells=part('cells'),bridges=part('fourth')
  const vertex=[],links=[]
  const cyan=metal(0x31e3ec),pink=metal(0xfe618a),gold=metal(0xffac47)
  const joint=metal(0xfaf9e8)
  for(let j=0;j<16;j++){
    vertex.push(bead(corners,joint,.106,0,0,0,16))
    for(let axis=0;axis<4;axis++){
      const stride=2**axis
      if(j&stride)continue
      const object=mesh(axis===3?bridges:rails,axis===3?gold:j<8?cyan:pink,new T.CylinderGeometry(.043,.043,1,10))
      links.push({object,a:j,b:j+stride})
    }
  }
  // Two opposite cubic cells, each with six quadrilateral faces.
  const faces=[]
  for(const start of [0,8]){
    for(let axis=0;axis<3;axis++)for(const side of [0,1]){
      const adj=start+side*2**axis
      const a=2**((axis+1)%3),b=2**((axis+2)%3)
      const geo=new T.BufferGeometry(),vertices=new T.Float32BufferAttribute(new Float32Array(12),3)
      geo.setAttribute('position',vertices)
      geo.setIndex([0,1,2,2,3,0])
      const mat=ink(start?0xfd4a87:0x3fbdff,.087)
      const face=mesh(cells,mat,geo)
      face.frustumCulled=false
      faces.push({face,vertices,ids:[adj,adj+a,adj+a+b,adj+b],mat})
    }
  }
  const up=new T.Vector3(0,1,0),delta=new T.Vector3()
  function update(t=0,id=''){
    const q=.383*t
    for(let j=0;j<16;j++){
      const x=j&1?1:-1,y=j&2?1:-1,z=j&4?1:-1,w=j&8?1:-1
      // Rotation in the XW plane followed by central projection onto w=0.
      const u=x*cos(q)-w*sin(q),v=x*sin(q)+w*cos(q),s=3.11/(3.11-v)
      vertex[j].position.set(u*s,y*s,z*s)
      vertex[j].scale.setScalar(id==='vertices'?1.51:1)
    }
    for(const {object,a,b} of links){
      const p=vertex[a].position,end=vertex[b].position
      object.position.copy(p).lerp(end,.5)
      delta.subVectors(end,p)
      const r=id==='fourth'&&b-a===8?1.61:1
      object.scale.set(r,delta.length(),r)
      object.quaternion.setFromUnitVectors(up,delta.normalize())
    }
    for(const {face,vertices,ids,mat} of faces){
      ids.forEach((j,i)=>{const p=vertex[j].position;vertices.setXYZ(i,p.x,p.y,p.z)})
      vertices.needsUpdate=true
      face.geometry.computeVertexNormals()
      face.geometry.computeBoundingSphere()
      mat.opacity=id==='cells'?.185:.059
    }
    cells.visible=!id||id==='cells'
    corners.userData.anchor=vertex[14].position.toArray()
    rails.userData.anchor=links[0].object.position.toArray()
    bridges.userData.anchor=links[6].object.position.toArray()
    cells.userData.anchor=vertex[9].position.clone().lerp(vertex[15].position,.5).toArray()
  }
  function view(id){
    return {center:[0,0,0],span:6.7,yaw:id==='fourth'?.628:-.381,pitch:.253}
  }
  update()
  return {root,targets,update,view}
}
