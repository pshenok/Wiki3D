import {T,collection,bar,bead,mesh,ink,metal,sky,aqua,grape,gold,coral} from '../lib/forms.js'

export function create(){
  return collection([
    ['tetrahedron',T.TetrahedronGeometry,coral],
    ['cube',T.BoxGeometry,sky],
    ['octahedron',T.OctahedronGeometry,aqua],
    ['dodecahedron',T.DodecahedronGeometry,gold],
    ['icosahedron',T.IcosahedronGeometry,grape]
  ],(p,Shape,color)=>{
    const g=Shape===T.BoxGeometry?new Shape(1.68,1.68,1.68):new Shape(1.36,0)
    const m=metal(color)
    m.flatShading=true
    mesh(p,m,g)
    const border=ink(new T.Color(color).lerp(new T.Color('white'),.75))
    const edges=new T.EdgesGeometry(g,5),v=edges.attributes.position
    const seen=new Set()
    for(let j=0;j<v.count;j+=2){
      const pts=[j,j+1].map(i=>[v.getX(i),v.getY(i),v.getZ(i)])
      bar(p,border,.017,...pts,6)
      for(const pt of pts)if(!seen.has(String(pt))){
        seen.add(String(pt))
        bead(p,border,.037,...pt,8)
      }
    }
    return time=>p.rotation.set(.37+.14*Math.sin(.41*time),.46+time*.15,.08)
  },3.12)
}
