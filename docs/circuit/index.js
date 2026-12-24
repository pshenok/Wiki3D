import * as T from '../lib/three.module.min.js'

const {cos,sin,PI,max,min}=Math
const V=(...p)=>new T.Vector3(...p)
const metal=(color,m=.42,r=.32)=>new T.MeshStandardMaterial({color,roughness:r,metalness:m,side:T.DoubleSide})
const flat=(color,opacity=1)=>new T.MeshBasicMaterial({color,opacity,transparent:opacity<1,depthWrite:opacity===1})
const steel=metal(0xc8daee,.55),gold=metal(0xf3a146,.66),black=metal(0x132035)
const ivory=metal(0xf3ecdc,.17),red=metal(0xfa4132,.08),blue=metal(0x2585db,.12)
function add(g,geo,m,p){
  const o=new T.Mesh(geo,m)
  o.position.copy(p)
  g.add(o)
  return o
}
function box(g,x,y,z,w,h,d,m){return add(g,new T.BoxGeometry(w,h,d),m,V(x,y,z))}
function cyl(g,x,y,z,r,h,m){return add(g,new T.CylinderGeometry(r,r,h,36),m,V(x,y,z))}
function path(g,points,r,m,segments=48){
  const curve=new T.CatmullRomCurve3(points.map(p=>V(...p)))
  add(g,new T.TubeGeometry(curve,segments,r,10),m,V())
  return curve
}
function terminal(g,x,z){
  cyl(g,x,.216,z,.19,.16,steel)
  cyl(g,x,.35,z,.13,.18,gold)
  cyl(g,x,.52,z,.176,.174,steel)
  box(g,x,.61,z,.22,.009,.048,black)
}
function cell(g){
  box(g,-2.76,-.07,0,1.35,.19,3.37,black)
  for(const k of [-1,1]){
    box(g,-2.76,.28,k*1.485,.92,.67,.11,steel)
    cyl(g,-2.76,.6,k*1.61,.108,.08,gold)
  }
  const tube=(z,r,h,m)=>cyl(g,-2.76,.547,z,r,h,m).rotation.x=PI/2
  tube(0,.542,2.49,black)
  tube(-1.016,.553,.53,gold)
  tube(-1.316,.492,.076,steel)
  tube(-1.39,.237,.127,steel)
  tube(1.309,.489,.179,steel)
  tube(1.422,.284,.059,steel)
  for(const z of [-.72,-.648,1.11,1.19])tube(z,.548,.035,rim)
  for(const s of [-1,1])box(g,-2.76,1.092,s*.40,.285,.026,.063,rim)
  box(g,-2.76,1.092,-.40,.063,.026,.285,rim)
}
const rim=flat(0xedf7ff)
function lever(g){
  box(g,0,-.078,-2.15,2.78,.174,1.08,black)
  box(g,0,.065,-2.15,2.72,.124,1.014,ivory)
  for(const x of [-.965,.965]){
    terminal(g,x,-2.15)
    for(const z of [-2.26,-2.04])box(g,x,.63,z,.18,.36,.066,gold)
  }
  const pivot=new T.Group()
  pivot.position.set(-.965,.688,-2.15)
  g.add(pivot)
  cyl(pivot,0,0,0,.125,.427,steel).rotation.x=PI/2
  box(pivot,1,0,0,2.06,.135,.107,gold)
  box(pivot,1.069,.02,0,.66,.26,.382,red)
  for(let j=0;j<5;j++)box(pivot,.85+j*.104,.159,0,.047,.034,.381,red)
  return pivot
}
function lamp(g){
  const x=2.73
  box(g,x,-.07,0,1.85,.216,2.474,black)
  box(g,x,.076,0,1.797,.121,2.417,ivory)
  for(const sign of [-1,1])terminal(g,x,sign*.978)
  cyl(g,x,.24,0,.853,.22,ivory)
  cyl(g,x,.398,0,.651,.218,black)
  cyl(g,x,.673,0,.515,.437,steel)
  for(let j=0;j<4;j++)cyl(g,x,.53+.099*j,0,.554,.064,gold)
  const profile=[ [.49,.826],[.49,1.057],[.58,1.24],[.789,1.462],[.939,1.679],[.988,1.944],[.965,2.14],[.874,2.382],[.684,2.58],[.391,2.728],[.183,2.771],[0,2.8] ]
  const shape=new T.SplineCurve(profile.map(q=>new T.Vector2(...q)))
  const lens=metal(0xb9f2ff,.09,.16)
  lens.transparent=true
  lens.opacity=.33;lens.depthWrite=false
  add(g,new T.LatheGeometry(shape.getPoints(45),58),lens,V(x,0,0))
  for(const angle of [-1.35,-1.21,.92]){
    const glint=profile.slice(4,angle<0?11:9).map(([r,y])=>[x+r*sin(angle),y,r*cos(angle)])
    path(g,glint,angle===-1.35?.032:.014,flat(0xe2faff,.71),23)
  }
  for(let s of [-1,1])path(g,[[x+s*.15,.835,0],[x+s*.15,1.32,0],[x+s*.46,1.84,0],[x+s*.47,2.08,0]],.034,steel,16)
  const filament=flat(0xffec8a)
  const coils=Array.from({length:111},(_,i)=>{
    const u=i/110
    return [x+(u-.5)*.94,2.08+.058*sin(20*PI*u)-.089*sin(PI*u),.058*cos(20*PI*u)]
  })
  path(g,coils,.026,filament,120)
  const glows=[]
  for(const r of [.51,.68,.94,1.16]){
    const obj=add(g,new T.SphereGeometry(r,29,21),flat(0xffb645,.28),V(x,2,0))
    obj.scale.y=.81
    glows.push(obj)
  }
  const light=new T.PointLight(0xffc572,1.44,3.9)
  light.position.set(x,2,0)
  g.add(light)
  return on=>{
    filament.color.setHex(on?0xfffada:0x5f4b3e)
    light.intensity=on?1.44:0
    for(const [j,o] of glows.entries()){
      o.material.opacity=on?.27-j*.071:0
      o.visible=on
    }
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
  const battery=part('battery',[-2.76,.83,0])
  const wires=part('wires',[-.48,.19,2.36])
  const toggle=part('switch',[0,.69,-2.15])
  const bulb=part('lamp',[2.73,1.87,0])
  cell(battery)
  const switchArm=lever(toggle)
  const setLight=lamp(bulb)
  const sections=[
    path(wires,[[-2.76,.558,-1.5],[-2.76,.516,-1.98],[-2.37,.389,-2.41],[-1.54,.296,-2.31],[-.965,.364,-2.15]],.081,red),
    path(wires,[[.965,.364,-2.15],[1.54,.263,-2.39],[2.592,.18,-2.29],[2.98,.231,-1.95],[2.73,.364,-.978]],.081,red),
    path(wires,[[2.73,.364,.978],[2.786,.237,1.871],[2.09,.162,2.283],[0,.178,2.358],[-2.02,.17,2.22],[-2.575,.273,2.096],[-2.76,.548,1.503]],.081,blue)
  ]
  const dots=[]
  const signal=flat(0xffe969)
  // Conventional current in the external wires. Dot speed is illustrative.
  for(const section of sections){
    const length=section.getLength(),n=Math.max(2,Math.round(length/.613))
    for(let i=0;i<n;i++)dots.push({o:add(wires,new T.SphereGeometry(.104,12,8),signal,V()),section,length,u:i/n})
  }
  function update(t=0){
    const stage=(t+1)%6
    const u=max(0,min(1,(stage-3.5)/.4,(6-stage)/.4))
    switchArm.rotation.z=.83*u*u*(3-2*u)
    toggle.userData.anchor=[-.965+cos(switchArm.rotation.z),.688+sin(switchArm.rotation.z),-2.15]
    const on=u===0
    setLight(on)
    for(const {o,section,length,u} of dots){
      o.visible=on
      if(on)section.getPointAt((u+t*1.08/length)%1,o.position)
    }
  }
  function view(id,aspect=1){
    const pose={battery:[-2.76,.54,0,4.89,-.63,.94],wires:[0,.18,1.89,7.71,.02,.96],switch:[0,1,-2.15,4.08,-.27,.38],lamp:[2.73,1.38,0,4.13,-.26,.24]}[id]
    const [x,y,z,w,yaw,pitch]=pose||[0,.59,0,9.17,-.26,.71]
    return {center:[x,y,z],span:w/min(id==='wires'?2.05:id?1.11:1.47,max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets,update,view}
}
