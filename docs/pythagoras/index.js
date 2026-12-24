import {T,model,box,group,bar,mesh,metal,ink,gold,sky,coral} from '../lib/forms.js'

// The grid widths are the side lengths of one 3–4–5 triangle.
export function create(){
  const {root,targets,part}=model(),pieces=[]
  const center=part('triangle',[1.26,.74,.1])
  const shape=new T.Shape()
  shape.moveTo(0,0);shape.lineTo(4,0);shape.lineTo(0,3);shape.closePath()
  mesh(center,metal(0x367891),new T.ExtrudeGeometry(shape,{bevelEnabled:false,depth:.12,steps:1}))
  for(const [a,b] of [[[.52,0,.15],[.52,.52,.15]],[[.52,.52,.15],[0,.52,.15]]])bar(center,ink(0xffffff),.031,a,b)
  function grid(id,n,x,y,angle,color){
    const base=part(id,[x+n*(Math.cos(angle)-Math.sin(angle))/2,y+n*(Math.cos(angle)+Math.sin(angle))/2,.06])
    const p=group(base,null,x,y,0)
    p.rotation.z=angle
    const m=metal(color)
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){
      const tile=box(p,m,.961,.961,.17,i+.5,j+.5,0)
      pieces.push({tile,id,phase:i+j})
    }
  }
  grid('nine',3,0,0,Math.PI/2,sky)
  grid('sixteen',4,4,0,Math.PI,coral)
  grid('area',5,0,3,Math.atan2(-3,4),gold)
  function update(t=0,id=''){
    for(const {tile,id:k,phase} of pieces){
      tile.position.z=(id===k?.25:0)+.055*Math.sin(t*2-.55*phase)
      tile.scale.z=id===k?1.9:1
    }
  }
  const view=()=>({center:[2,1.52,0],span:12.48,yaw:-.14,pitch:-.2})
  update()
  return {root,targets,update,view}
}
