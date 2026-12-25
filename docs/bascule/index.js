import {interval,crossing,makeFerry} from '../lib/bridge-crossing.js'
import {ink} from '../lib/forms.js'
import * as T from '../lib/three.module.min.js'
import {group,paint,box,cyl,steel,light,dark,brass,teal} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),red=paint(0xee5741),blue=paint(0x32617a),stone=paint(0x9daaba)
  const river=paint(0x178fb3,.32,.2)
  const leaf=group(root,[1.813,.11,.849],-2.688,0,0)
  const pivot=group(root,[2.688,0,1.397])
  const counterweight=group(root,[1.073,-.327,.84],2.688,0,0),spans=[]
  box(root,river,10.422,.27,8.32,0,-2.281,0)
  const ferry=makeFerry(root,-2.146,red,2.46)
  const angle=1.142,guide=group(root,null,2.688,0,1.87)
  const marker=ink(0xffce44),dots=ink(0x83e6f2)
  for(let i=0;i<=16;i++){
    const a=angle*i/16
    cyl(guide,dots,.031,.02,-2.61*Math.cos(a),2.61*Math.sin(a),0,10)
  }
  const tip=cyl(guide,marker,.101,.04)
  tip.name='tip'
  const foreground=group(pivot)
  for(const s of [-1,1]){
    const span=s===-1?leaf:group(root,null,2.688,0,0)
    const deck=group(span)
    if(s===1)deck.rotation.y=Math.PI
    spans.push(span)
    box(root,stone,.937,2.438,3.13,s*4.72,-.988,0)
    box(root,dark,.955,.123,2.246,s*4.72,.229,0)
    box(deck,dark,4.18,.149,2.241,.58,.215,0)
    for(let j=-3;j<5;j++)box(deck,light,.263,.014,.044,.192+j*.542,.293,0)
    for(const k of [-1,1]){
      box(deck,red,4.001,.264,.173,.689,0,k*.95)
      box(deck,teal,2.709,.119,.146,1.319,.353,k*1.046)
      box(deck,red,2.691,.064,.064,1.319,.811,k*1.046)
      for(let j=0;j<=8;j++)box(deck,steel,.045,.47,.045,j*.328,.58,k*1.046)
      box(k===1?foreground:pivot,stone,.764,2.207,.536,2.688*s,-1.084,k*1.341)
      box(pivot,blue,.852,.532,.589,2.688*s,-.091,k*1.341)
      cyl(pivot,steel,.329,.625,2.688*s,0,k*1.341)
      cyl(pivot,brass,.274,.201,2.688*s,0,k*1.657)
      cyl(pivot,dark,.116,.084,2.688*s,0,k*1.794,6)
    }
    const balance=s===1?counterweight:group(deck)
    box(balance,brass,.677,.773,1.659,1.073*s,-.327,0)
    for(const x of [.892,1.259])box(balance,blue,.109,.803,1.684,x*s,-.327,0)
  }
  function update(t=0,id){
    const a=angle*crossing(t,ferry)
    foreground.visible=id!=='counterweight'
    ferry.visible=id!=='counterweight'&&id!=='pivot'
    guide.visible=id==='pivot'
    tip.position.set(-2.61*Math.cos(a),2.61*Math.sin(a),.04)
    spans[0].rotation.z=a
    spans[1].rotation.z=counterweight.rotation.z=-a
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[0,.18,0,13,-.35,.23,1.55],
      leaf:[0,.23,0,10.4,-.29,.13,1.42],
      pivot:[1.53,1.04,1.3,4.86,0,0],
      counterweight:[3.07,-.28,0,4.12,.06,.045]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{leaf,pivot,counterweight},update,view,interval}
}
