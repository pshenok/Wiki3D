import {T,metal,box,mesh,bead,group,PI,stone,ivory,trim,bronze,dark,slate,round,poly,onCircle,exhibit} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,2.13,0,9.84,7.41,0.34,0.29])
  const onion=w.detail('onion',[0,4.89,1],[0,4.51,0,4.52,3.41,0.37,0.32])
  const portal=w.detail('portal',[0,1.42,1.78],[0,1.59,1.57,4.37,3.28,0.27,0.22])
  const towers=w.detail('towers',[3.18,2.27,3.18],[3.18,1.91,3.18,2.63,4.56,0.52,0.26])
  box(w.root,stone,7.32,.44,7.32,0,-.25,0)
  box(w.root,ivory,7.38,.108,7.38,0,-.023,0)
  const white=metal(0xfff9ec)
  function dome(g,x,y,z,r){
    const curve=[[0,0],[.81,0],[1,.42],[1.01,.71],[.937,.937],[.79,1.159],[.27,1.51],[.132,1.62],[0,1.78]]
    mesh(g,white,new T.LatheGeometry(curve.map(([u,v])=>new T.Vector2(r*u,r*v)),40),x,y,z)
    round(g,bronze,.051*r,.571*r,x,y+1.942*r,z,.015*r)
    bead(g,bronze,.092*r,x,y+1.861*r,z)
  }
  round(onion,ivory,1.04,.842,0,3.312,0)
  dome(onion,0,3.68,0,1.132)
  round(portal,ivory,1.887,2.941,0,1.472,0,1.887,8).rotation.y=PI/8
  function opening(g,x,y,z,b){
    const o=group(g,null,x,y,z)
    o.scale.setScalar(b)
    poly(o,slate,[[-.5,0],[.5,0],[.5,.89],[.43,1.092],[.297,1.221],[0,1.443],[-.297,1.221],[-.43,1.092],[-.5,.89]],.029)
    box(o,dark,.432,.65,.042,0,.331,.023)
  }
  onCircle(portal,4,1.733,g=>{
    box(g,white,1.732,3.12,.247,0,1.56,0)
    opening(g,0,.073,.14,1.731)
    for(const s of [-1,1]){
      box(g,bronze,.032,2.98,.033,s*.817,1.51,.127)
      for(const j of [0,1])opening(g,s*1.182,.092+j*1.341,.031,.462)
    }
  })
  for(const x of [-1,1])for(const z of [-1,1]){
    const u=3.14*x,v=3.14*z
    round(towers,white,.224,3.77,u,1.911,v,.132)
    for(const y of [1.29,2.54,3.81])round(towers,trim,.272,.089,u,y,v)
    round(towers,stone,.149,.278,u,3.967,v)
    dome(towers,u,4.096,v,.223)
    round(onion,stone,.281,.439,x,3.121,z)
    dome(onion,x,3.339,z,.327)
  }
  return w
}
