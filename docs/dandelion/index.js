import {scene,points,TAU} from '../lib/organics.js'
const {sin,cos,PI,sqrt}=Math
export function create(){
  const {root,targets,part,camera,batch,oval,tube,sheet}=scene()
  const cap=part('head',[-.884,1.46,.31]),stalk=part('stalk',[-1.06,-1.35,.025])
  const fruit=part('achene',[1.397,-.88,.16]),shaft=part('beak',[1.397,.079,.16]),hair=part('pappus',[2.169,1.133,.16])
  tube(stalk,[[-1.26,-2.266,0],[-1.086,-1.31,0],[-.96,-.479,0],[-1,.548,0]],.108,0x90af40)
  oval(cap,[-1,.66,0],[.361,.364,.361],0xe6c790,19)
  for(let j=0;j<14;j++){
    const a=j*TAU/14
    const f=(u,v)=>[-1+(.17+.24*u)*cos(a)+.117*(v-.5)*sin(a)*sin(PI*u),.459-.539*u,(.17+.24*u)*sin(a)-.117*(v-.5)*cos(a)*sin(PI*u)]
    sheet(cap,8,4,f,0x648d3d)
  }
  for(let i=0;i<76;i++){
    const a=i*PI*(3-sqrt(5)),b=Math.acos(1-(i+.5)*1.61/76)
    const dir=[sin(b)*cos(a),cos(b),sin(b)*sin(a)]
    const f=(r,s=0,v=0)=>[-1+r*dir[0]-sin(a)*s+v*cos(a)*cos(b),.66+r*dir[1]-v*sin(b),r*dir[2]+cos(a)*s+v*sin(a)*cos(b)]
    tube(cap,[f(.34),f(.56)],.036,0xac6934,2,5)
    tube(cap,[f(.56),f(1.01)],.009,0xe3c89a,2,4)
    for(let j=0;j<12;j++){
      const q=j*TAU/12
      tube(cap,[f(1),f(1.344,.231*cos(q),.231*sin(q))],.007,0xf5fcff,2,4)
    }
  }
  oval(fruit,[1.397,-.96,.16],[.135,.437,.131],0xa46531,18)
  for(let j=0;j<9;j++){
    const a=j*TAU/9
    tube(fruit,points(11,t=>[1.397+.133*cos(a)*sin(PI*t),-.96+.42*cos(PI*t),.16+.13*sin(a)*sin(PI*t)]),.012,0xf8ce76,11,4)
  }
  tube(shaft,[[1.397,-.61,.16],[1.397,.612,.16]],u=>.034-.012*u,0xf1d692,5,7)
  for(let i=0;i<53;i++){
    const a=i*2.4,r=.99+.095*sin(i*5)
    tube(hair,[[1.397,.596,.16],[1.397+r*.447*cos(a),.797,.16+r*.447*sin(a)],[1.397+r*cos(a),1.31+.136*sin(i),.16+r*sin(a)]],t=>.014*(1-.451*t),0xf0faff,9,5)
  }
  const frames={head:[-1,.65,0,3.12,-.21,.21],stalk:[-1,-.847,0,3.239,.17,.22],achene:[1.397,-.963,.16,1.291,.21,.14],beak:[1.397,.01,.16,1.808,.32,.15],pappus:[1.397,1.02,.16,2.527,.12,.476]}
  function move(t,id){
    for(const g of [hair,fruit,shaft])g.position.y=id?0:.192*sin(t*1.45)
  }
  for(const node of Object.values(targets))batch(node)
  function update(t=0,id=''){
    root.rotation.y=id?0:.14*sin(.48*t)
    move(t,id)
  }
  function view(id,aspect=1){
    return camera(frames[id]||[0,-0.044,0,Math.max(5.73/aspect,4.856)*Math.min(1,aspect),0.197,0.14])
  }
  update()
  return {root,targets,view,update}
}
