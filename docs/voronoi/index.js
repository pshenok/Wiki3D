import {T,model,mesh,bar,bead,ink,metal} from '../lib/forms.js'
const {cos,sin,hypot}=Math
const sites=[
  [-2.54,1.73],[-1.14,1.07],[.29,1.79],[1.68,1.27],[2.67,1.8],
  [-2.33,.01],[-.29,.028],[.992,.29],[2.37,-.2],
  [-2.7,-1.557],[-1.35,-1.02],[.019,-1.744],[1.39,-1.14],[2.69,-1.682]
]
const colors=[0x155782,0x7547cd,0x275ab2,0x116f90,0x7547cd,0x126d7c,0x207db0,
  0x7547cd,0x275ab2,0x275ab2,0x7547cd,0x136d7c,0x215aa1,0x136d7c]

// Keep the half-plane on our side of each perpendicular bisector.
function cell(site){
  const [x,y]=site
  let poly=[[-3.17,-2.26],[3.17,-2.26],[3.17,2.26],[-3.17,2.26]]
  for(const other of sites){
    if(other===site)continue
    const [p,q]=other
    const side=([u,v])=>(u-(x+p)/2)*(p-x)+(v-(y+q)/2)*(q-y)
    const result=[]
    poly.forEach((a,i)=>{
      const b=poly[(i+1)%poly.length],s=side(a),t=side(b)
      if(s<=0)result.push(a)
      if((s<=0)!==(t<=0)){
        const w=s/(s-t)
        result.push([a[0]+w*(b[0]-a[0]),a[1]+w*(b[1]-a[1])])
      }
    })
    poly=result
  }
  return poly
}

export function create(){
  const {root,targets,part}=model()
  const pins=part('sites',[-1.14,1.07,.25]),tiles=part('cells',[.14,-1.43,0])
  const lines=part('edges'),test=part('nearest')
  const pearl=metal(0xfff2ca),aqua=ink(0x85dfeb),gold=ink(0xffc82d)
  const faces=[],points=[],drawn=new Set()
  sites.forEach(([x,y],i)=>{
    const poly=cell(sites[i]),shape=new T.Shape(poly.map(p=>new T.Vector2(...p)))
    const meshTile=mesh(tiles,metal(colors[i]),new T.ExtrudeGeometry(shape,{depth:.29,bevelEnabled:false}),0,0,-.29)
    faces.push(meshTile)
    points.push(bead(pins,pearl,.092,x,y,.107,14))
    poly.forEach(([a,b],j)=>{
      const [u,v]=poly[(j+1)%poly.length]
      const key=Math.round((a+u)*2000)+','+Math.round((b+v)*2000)
      if(drawn.has(key))return
      drawn.add(key)
      bar(lines,aqua,.019,[a,b,.013],[u,v,.013],7)
      if(i===6&&u<x&&a<x)lines.userData.anchor=[(a+u)/2,(b+v)/2,.024]
    })
  })
  const rod=mesh(test,gold,new T.CylinderGeometry(.029,.029,1,8))
  const point=bead(test,gold,.093,0,0,.107)
  const halo=mesh(test,gold,new T.TorusGeometry(.142,.018,8,26))
  const dir=new T.Vector3(),up=new T.Vector3(0,1,0)
  function update(t=0,id=''){
    const x=2.489*cos(.583*t+2.12),y=1.78*sin(1.164*t+.19)
    const distances=sites.map(([p,q])=>hypot(x-p,y-q))
    const j=distances.indexOf(Math.min(...distances))
    const [p,q]=sites[j]
    point.position.set(x,y,.107)
    halo.position.set(p,q,.145)
    rod.position.set((x+p)/2,(y+q)/2,.107)
    rod.scale.y=distances[j]
    rod.quaternion.setFromUnitVectors(up,dir.set(x-p,y-q,0).normalize())
    test.userData.anchor=[x,y,.107]
    faces.forEach((face,i)=>{
      face.material.color.setHex(i===j?0x05bcc4:colors[i])
      points[i].scale.setScalar(id==='sites'?1.46:1)
    })
    test.visible=!id||id==='nearest'
    lines.scale.z=id==='edges'?2:1
  }
  function view(id,aspect=1){
    return {center:[0,0,0],span:7.46/Math.min(1.33,Math.max(1,aspect)),pitch:id?0:.345,yaw:id?0:-.163}
  }
  update()
  return {root,targets,update,view}
}
