import {T,collection,mesh,bead,bar,path,ink,metal,tau} from '../lib/forms.js'
const {sin,cos,PI,hypot}=Math

// Reflecting a regular tile across an edge gives its adjacent tile.
function patch(n){
  const around=2*n/(n-2),tiles=[],keys=new Set()
  function insert(points,level){
    const x=points.reduce((s,p)=>s+p[0],0)/n,y=points.reduce((s,p)=>s+p[1],0)/n
    const key=Math.round(x*500)+','+Math.round(y*500)
    if(keys.has(key))return
    keys.add(key)
    tiles.push({points,x,y,level})
  }
  for(let i=0;i<around;i++){
    const a=i*tau/around+(n===4?PI/4:0)
    insert(Array.from({length:n},(_,j)=>[cos(a)-cos(a+j*tau/n),sin(a)-sin(a+j*tau/n)]),0)
  }
  for(const {points,level} of tiles){
    if(level>=(n===3?2:1))continue
    for(let i=0;i<n;i++){
      const [x,y]=points[i],[u,v]=points[(i+1)%n]
      insert(points.map(([p,q])=>[x+u-p,y+v-q]),level+1)
    }
  }
  return tiles
}

export function create(){
  const specs=[
    ['triangle',3,[0x26ced4,0x1d92be]],
    ['square',4,[0xffb445,0xee7147]],
    ['hexagon',6,[0xca7cff,0x8e66f4,0xe950a4]]
  ]
  return collection(specs,(g,n,colors)=>{
    const tiles=patch(n)
    const radius=Math.max(...tiles.flatMap(t=>t.points.map(([x,y])=>hypot(x,y))))
    const scale=1.59/radius,r=scale*.481
    const star=ink(0xffee92),edge=ink(0xcfeafd)
    tiles.forEach(({points,x,y,level},j)=>{
      const shape=new T.Shape(points.map(([u,v])=>new T.Vector2((u-x)*scale,(v-y)*scale)))
      const tint=level?j%2?0x365578:0x233558:colors[j%colors.length]
      const tile=mesh(g,metal(tint),new T.ExtrudeGeometry(shape,{
        depth:.128,bevelEnabled:true,bevelOffset:-.014,bevelSize:.014,bevelThickness:.011,bevelSegments:1
      }),x*scale,y*scale,-.128)
      if(level)return
      for(let i=0;i<n;i++){
        const a=points[i],b=points[(i+1)%n]
        bar(g,edge,.009,[a[0]*scale,a[1]*scale,.014],[b[0]*scale,b[1]*scale,.014],6)
      }
    })
    const count=2*n/(n-2),offset=n===4?0:PI/count
    for(let j=0;j<count;j++)path(g,star,u=>{
      const a=offset+(j+.067+.866*u)*tau/count
      return [r*cos(a),r*sin(a),.05]
    },.013,16)
    const dot=bead(g,ink(0xffffff),.048,0,0,.067,14)
    g.userData.anchor=[0,0,.07]
    return t=>{
      const a=offset+t*.95
      dot.position.set(r*cos(a),r*sin(a),.071)
      g.rotation.x=-.213+.076*sin(.692*t)
    }
  },3.384)
}
