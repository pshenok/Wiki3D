import * as T from '../lib/three.module.min.js'
import {scene,TAU} from '../lib/organics.js'
import {tint,blend} from '../lib/animal-skin.js'
const {sin,cos,abs,pow}=Math
const soft=(x,e)=>Math.sign(x)*pow(abs(x),e)
const olive=new T.Color(0x776739),sand=new T.Color(0xcfa469),peat=new T.Color(0x332f22)
const hide=0x766139,shade=0x493829,claw=0x342b24,ivory=0xffe6b7

// A cross section specifies the center, two radii and lateral offset.
function section(rows,v){
  const f=v*(rows.length-1),i=Math.min(rows.length-2,Math.floor(f)),t=f-i
  const a=rows[Math.max(0,i-1)],b=rows[i],c=rows[i+1],d=rows[Math.min(rows.length-1,i+2)]
  return b.map((x,k)=>x+.5*t*((c[k]-a[k])+t*((2*a[k]-5*x+4*c[k]-d[k])+t*(3*(x-c[k])+d[k]-a[k]))))
}

export function create(){
  const {root,targets,part,camera,batch,oval,tube,sheet,group}=scene()
  const jaws=part('jaws',[-3.05,3.14,.39])
  const arms=part('arms',[-1.45,1.87,.79])
  const legs=part('legs',[.38,1.06,.73])
  const decorated=new Set()
  function loft(parent,rows,name,vertical=false,e=.88){
    const sides=name==='skull'?52:32,steps=(name==='skull'?10:6)*(rows.length-1)
    const rings=Array.from({length:steps+1},(_,i)=>section(rows,i/steps))
    const mesh=sheet(parent,sides,steps,(u,v)=>{
      const [x,y,r,w,z=0]=rings[Math.round(v*steps)]
      const h=soft(cos(TAU*u),e)*r
      let width=w
      if(name==='skull'){
        const ridge=(cx,cy,rx,ry)=>Math.exp(-(((x-cx)/rx)**2+((y+h-cy)/ry)**2))
        width+=.091*ridge(-2.4,3.56,.24,.095)-.047*ridge(-2.46,3.4,.19,.105)
          +.048*ridge(-2.37,3.16,.27,.09)-.049*ridge(-2.88,3.27,.2,.14)
          +.009*sin(x*48)*sin(h*51)
      }
      return [vertical?x+h:x,vertical?y:y+h,z+soft(sin(TAU*u),e)*width]
    },hide,true)
    mesh.name=name
    decorated.add(mesh)
    tint(mesh,(x,y,z,i)=>{
      const h=cos(TAU*Math.floor(i/(steps+1))/sides)
      const mottling=sin(x*27+y*19+sin(42*z))*sin(y*29-z*24)
      const stripe=sin(9*x+2*sin(y*3)+1.2*sin(x*4)+.5*mottling)
      const base=blend(olive,sand,vertical?.13:1.35*(-h-.19))
      if(name==='skull'){
        const socket=Math.exp(-(((x+2.45)/.235)**2+((y-3.41)/.142)**2))
        base.lerp(peat,.94*socket)
        base.multiplyScalar(1+.11*sin(124*x+53*z)*cos(87*y))
      }
      return blend(base,peat,(vertical?.22:.09)+.13*mottling+Math.max(0,stripe-.22)*.78*(vertical?.63:Math.max(0,h+.3)))
    })
    return mesh
  }
  // One continuous surface from the nape through the ribs, hips and tail.
  loft(root,[[-2.23,3.04,.04,.04,0],[-1.98,3.04,.49,.41,0],[-1.68,2.99,.55,.48,0],
    [-1.36,2.8,.64,.54,0],[-1.06,2.53,.79,.62,0],[-.58,2.37,.94,.75,0],
    [.03,2.37,.97,.82,0],[.59,2.43,.8,.75,0],[1.18,2.41,.58,.57,0],
    [1.93,2.32,.43,.4,.02],[2.82,2.2,.29,.27,.12],[3.68,2.03,.19,.17,.34],
    [4.48,1.97,.105,.091,.59],[5.28,2.03,.013,.013,.72]],'trunk')
  loft(jaws,[[-3.75,3.13,.01,.01],[-3.71,3.14,.16,.22],[-3.56,3.16,.243,.342],
    [-3.27,3.2,.289,.366],[-2.94,3.23,.346,.385],[-2.63,3.28,.39,.432],
    [-2.4,3.31,.463,.533],[-2.16,3.245,.53,.57],[-1.94,3.15,.49,.523],
    [-1.77,3.1,.264,.361],[-1.72,3.09,.02,.02]],'skull',false,.63)
  const lower=group(jaws,[-2.015,2.833,0])
  lower.name='mandible'
  loft(lower,[[-1.68,-.024,.012,.01],[-1.61,-.016,.103,.227],[-1.38,-.016,.13,.318],
    [-1.06,-.02,.129,.34],[-.69,-.012,.136,.365],[-.38,.014,.18,.405],
    [-.1,.058,.225,.436],[.125,.085,.172,.286],[.21,.087,.01,.01]],'chin',false,.72)
  oval(lower,[-.922,.098,0],[.647,.074,.249],0x973e39,24)
  oval(jaws,[-2.974,2.936,0],[.674,.077,.304],0x773431,24)
  function hook(parent,at,tip,r,color){
    const mid=at.map((x,i)=>(x+tip[i])*.5)
    mid[0]-=r*.4
    tube(parent,[at,mid,tip],t=>r*pow(1-.994*t,.69),color,7,9)
  }
  for(const s of [-1,1]){
    oval(jaws,[-3.488,3.249,s*.337],[.068,.031,.024],0x2f251e,14).rotation.z=.27
    oval(jaws,[-2.437,3.408,s*.457],[.118,.098,.057],shade,18)
    oval(jaws,[-2.45,3.408,s*.501],[.071,.066,.036],0xd68d29,16)
    oval(jaws,[-2.46,3.41,s*.532],[.043,.046,.018],0x171414,16)
    oval(jaws,[-2.476,3.434,s*.545],.01,0xfff9da,8)
    tube(jaws,[[-2.57,3.419,s*.455],[-2.45,3.475,s*.504],[-2.32,3.43,s*.528]],u=>.012+.025*sin(Math.PI*u),shade,14,9)
    for(let i=0;i<6;i++){
      const x=-3.44+.11*i
      oval(jaws,[x,3.04+.009*sin(i),s*(.331+i*.007)],[.012,.011,.013],shade,7)
    }
    for(let i=0;i<12;i++){
      const x=-3.584+i*.102,z=s*(.21+.117*sin(i*.216)),r=.045+.01*sin(i*.32)
      hook(jaws,[x,3.054,z],[x+.047,2.769-.078*sin(i*.327)+.009*cos(4*i),z],r,ivory)
      if(i<10)hook(lower,[x+2.073,.015,z*.78],[x+2.102,.224+.04*sin(i*.42),z*.79],.041,ivory)
    }
    const k=.626*s,dx=s*.39
    loft(legs,[[.451,2.855,.05,.044,k*.72],[.408,2.54,.473,.349,k*.82],
      [.314,2.14,.602,.44,k],[.167+dx*.4,1.69,.501,.373,k],
      [.026+dx*.6,1.368,.355,.266,k],[.294+dx*.61,1.128,.336,.236,k],
      [.773+dx*.66,.82,.223,.174,k],[.835+dx*.76,.682,.161,.151,k],
      [.676+dx,.317,.137,.135,k],[.586+dx,.156,.199,.173,k],[.55+dx,.072,.066,.091,k]],'hind limb',true)
    for(let i=-1;i<=1;i++){
      const x=dx-.066+.136*i*i,z=k+i*.284
      tube(legs,[[.626+dx,.158,k],[.389+dx,.143,k+i*.131],[x+.13,.106,z],[x,.093,z]],u=>.127-.042*u,hide,15,10)
      hook(legs,[x+.048,.106,z],[x-.174,.022,z+i*.036],.083,claw)
    }
    const z=.736*s
    tube(arms,[[-.965,2.394,z*.68],[-1.024,2.148,z*.91],[-1.031,1.88,z],[-1.346,1.754,z]],u=>.19-.11*u,hide,22,14)
    oval(arms,[-1.367,1.753,z],[.124,.088,.086],hide,14)
    for(const d of [-1,1]){
      const pad=[-1.566,1.69+d*.084,z+s*d*.059]
      tube(arms,[[-1.375,1.744,z],[-1.495,1.741+d*.066,z+s*d*.043],pad],u=>.056-.014*u,hide,9,10)
      hook(arms,pad,[pad[0]-.091,pad[1]-.141,pad[2]-s*.024],.045,claw)
    }
  }
  for(const node of [jaws,lower,arms,legs]){
    const surfaces=node.children.filter(o=>decorated.has(o))
    for(const surface of surfaces)node.remove(surface)
    batch(node)
    for(const surface of surfaces)node.add(surface)
  }
  const frames={
    jaws:[-2.764,2.943,0,2.72,-.404,.12],
    arms:[-1.24,1.8,.19,2.19,-1.085,-.265],
    legs:[.34,1.279,0,3.86,-.685,.198]
  }
  function update(t=0){
    lower.rotation.z=.30+.098*cos(t*1.21)
  }
  function view(id,aspect=1){
    return camera(frames[id]||[.58,1.92,0,Math.max(9.91/aspect,5.97)*Math.min(aspect,1),-.35,.148])
  }
  update()
  return {root,targets,view,update}
}
