import * as T from '../lib/three.module.min.js'
const {PI,sin,cos,min,max,sqrt}=Math,tau=2*PI
const V=(...p)=>new T.Vector3(...p)
const flat=(color,opacity=1)=>new T.MeshBasicMaterial({color,opacity,transparent:opacity<1,depthWrite:opacity===1})
const metal=(color,m=.34,r=.31)=>new T.MeshStandardMaterial({color,metalness:m,roughness:r,side:T.DoubleSide})
const dark=metal(0x223248),silver=metal(0xecf6ff,.64),body=metal(0xbdcfe1,.31),teal=metal(0x319db5)
const X=3.34,F=-3.56,S=-1.94,f=X-F,I=S-F
function add(g,geo,m,p=V()){
  const o=new T.Mesh(geo,m)
  o.position.copy(p)
  g.add(o)
  return o
}
function stick(g,p,q,r,m){
  const d=q.clone().sub(p)
  const o=add(g,new T.CylinderGeometry(r,r,d.length(),10),m,p.clone().lerp(q,.5))
  o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())
}
function barrel(g,profile,m,phi=PI/2,angle=PI,vertical=false){
  const points=profile.map(([x,r])=>new T.Vector2(r,x))
  const o=add(g,new T.LatheGeometry(points,54,phi,angle),m)
  if(vertical)o.position.x=S
  else o.rotation.z=-PI/2
}
function sleeve(g,x,y,r,s,m,vertical=false){
  barrel(g,[[x,r],[y,r],[y,s],[x,s],[x,r]],m,PI/2,PI,vertical)
  for(const sign of [-1,1]){
    const side=add(g,new T.BoxGeometry(y-x,s-r,.014),m,V((x+y)/2,sign*(r+s)/2,0))
    if(vertical){side.position.set(S+sign*(r+s)/2,(x+y)/2,0);side.rotation.z=PI/2}
  }
}
function housing(g){
  for(const [a,b] of [[-3.84,S-.382],[S+.382,3.54]]){
    sleeve(g,a,b,1.22,1.32,body)
    barrel(g,[[a,1.212],[b,1.212]],dark)
  }
  barrel(g,[[S-.39,1.238],[S+.39,1.238]],dark,PI/2,PI-.31)
  stick(g,V(S-.4,-1.27,0),V(S+.4,-1.27,0),.042,body)
  for(const x of [-3.85,-1.21,1.82,3.32]){
    sleeve(g,x,x+.21,1.29,1.42,dark)
    sleeve(g,x+.044,x+.111,1.42,1.438,teal)
    for(let k=0;k<8;k++){
      const a=PI*k/7
      add(g,new T.CylinderGeometry(.047,.047,.521,6),silver,V(x+.148,1.373*cos(a),-1.373*sin(a))).scale.y=.15
    }
  }
  for(const [r,m,x] of [[1.21,dark,3.537],[1.27,teal,3.594],[1.178,dark,3.652]]){
    add(g,new T.CylinderGeometry(r,r,.067,52),m,V(x,0,0)).rotation.z=PI/2
  }
  add(g,new T.BoxGeometry(3.29,.141,.64),teal,V(.39,-1.476,-.13))
}
function mirrors(primary,secondary){
  // Parabolic cross section x=X-r²/(4f), with the unreflected focus F.
  const curve=Array.from({length:32},(_,i)=>{
    const r=i*1.197/31
    return [X-r*r/(4*f),r]
  })
  barrel(primary,curve,silver,0,tau)
  barrel(primary,[[curve.at(-1)[0],1.197],[3.496,1.197],[3.496,0]],teal,0,tau)
  for(const [d,r,m] of [[-.039,.377,dark],[0,.35,silver]]){
    const o=add(secondary,new T.CylinderGeometry(r,r,.04,42),m,V(S+d,d,0))
    o.rotation.z=-PI/4
    o.scale.x=sqrt(2)
  }
  stick(secondary,V(S-.13,-.13,0),V(S-.13,-.13,-1.25),.048,silver)
}
function ocular(g){
  for(const [x,y,r,s,m] of [[1.21,1.38,.3,.45,silver],[1.38,1.91,.263,.374,dark],[1.6,1.66,.38,.406,teal],[1.91,2.18,.207,.303,silver],[2.18,2.37,.216,.352,dark]]){
    sleeve(g,x,y,r,s,m,true)
  }
  for(const y of [1.976,2.14]){
    const o=add(g,new T.SphereGeometry(.209,28,16),metal(0x7adeff,.21),V(S,y,0))
    o.scale.y=.261
    o.material.transparent=true;o.material.opacity=.54
  }
}
export function create(){
  const root=new T.Group(),targets={}
  function part(key,p){
    const o=targets[key]=new T.Group()
    o.userData.anchor=p
    root.add(o)
    return o
  }
  const tube=part('tube',[.5,-1.29,0]),primary=part('primary',[3.33,.65,.21])
  const secondary=part('secondary',[S,0,0]),eyepiece=part('eyepiece',[S,2.15,0])
  housing(tube)
  mirrors(primary,secondary)
  ocular(eyepiece)
  const rays=[]
  for(const y of [-1.07,-.72,.72,1.07]){
    const x=X-y*y/(4*f)
    const slope=y/(x-F)
    const b=slope*(S-F)/(1+slope)
    const end=slope*(1.976-I)
    const points=[V(-4.2,y,0),V(x,y,0),V(S-b,b,0),V(S,I,0),V(S+end,1.976,0),V(S+end,2.79,0)]
    const path=new T.CurvePath()
    for(let j=0;j+1<points.length;j++){
      path.add(new T.LineCurve3(points[j],points[j+1]))
      stick(root,points[j],points[j+1],.014,flat(j===0?0x77eaff:0xffca50))
    }
    for(const start of [.12,.41,.79]){
      const dot=add(root,new T.SphereGeometry(.039,10,6),flat(0xffffdd))
      rays.push({path,dot,start})
    }
  }
  function update(t=0){
    for(const {path,dot,start} of rays)path.getPoint((t*.18+start)%1,dot.position)
  }
  function view(id,aspect=1){
    const [x,y,w,yaw]=({primary:[2.94,.03,4.1,-.68],secondary:[S,.35,3.78,.13],eyepiece:[S,1.44,3.56,-.22],tube:[-.13,.34,9.55,-.49]})[id]||[-.14,.52,9.6,-.31]
    const overview=!id||id==='tube'
    return {center:[x,y,0],span:w/min(overview?1.92:1.04,max(1,aspect)),yaw,pitch:.16}
  }
  update()
  return {root,targets,update,view}
}
