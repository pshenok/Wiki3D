import {T,model,path,bead,ink,mesh,metal,tau} from '../lib/forms.js'
import {earthMask} from '../solar/materials.js'
const {sin,cos,PI}=Math
const point=(lat,lon,r=2.525)=>[r*cos(lat)*sin(lon),r*sin(lat),r*cos(lat)*cos(lon)]
export function create(){
  const {root,targets,part}=model()
  const equator=part('equator',point(0,-.47)),lat=part('latitude',point(.53,.1))
  const lon=part('longitude',point(.78,1.04)),great=part('great',point(0,.56))
  const globe=new T.SphereGeometry(2.5,176,96)
  const mask=earthMask().image.data,uv=globe.attributes.uv
  const rgb=[],sea=new T.Color(0x134f91),green=new T.Color(0x5fc7ab)
  for(let i=0;i<uv.count;i++){
    const x=Math.min(2047,Math.floor(2048*uv.getX(i))),y=Math.min(1023,Math.floor(1024*uv.getY(i)))
    rgb.push(...(mask[y*2048+x]?green:sea).toArray())
  }
  globe.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  const m=metal(0xffffff)
  m.vertexColors=true
  m.userData.literalRGB=true
  mesh(root,m,globe).rotation.y=-PI/2
  for(let a=-5;a<=5;a++)if(a!==0)path(lat,ink(a===2?0xffd969:0xa1e6ff,a===2?1:.47),u=>point(a*PI/12,u*tau),a===2?.02:.009,84,true)
  for(let a=0;a<24;a++)path(lon,ink(a===4?0xffd969:0x9be9ff,a===4?1:.56),u=>point((u-.5)*PI,a*PI/12),a===4?.021:.009,50)
  path(equator,ink(0xff7950),u=>point(0,tau*u),.032,110,true)
  const arc=u=>point(0,tau*u,2.58)
  great.rotation.z=-.80
  path(great,ink(0xfffff2),arc,.023,128,true)
  const beacon=bead(great,ink(0xffbd35),.099)
  function update(t=0,id=''){
    root.rotation.y=-.51+t*.039
    beacon.position.fromArray(arc((.11+t*.045)%1))
    for(const [key,g] of Object.entries(targets))g.visible=!id||id===key||key==='equator'
  }
  const view=id=>({center:[0,0,0],yaw:-.12,pitch:.24,span:id?5.95:6.4})
  update()
  return {root,targets,view,update}
}
