import * as T from '../lib/three.module.min.js'
import {group,paint,box,cyl,steel,light,dark,brass,teal} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),red=paint(0xee5741),blue=paint(0x32617a),stone=paint(0x9daaba)
  const river=paint(0x178fb3,.32,.2),foam=paint(0x7fdded,.19,.34)
  const leaf=group(root,[1.813,.11,.849],-2.688,0,0)
  const pivot=group(root,[2.688,0,1.397])
  const counterweight=group(root,[1.226,-.088,.563],2.688,0,0),spans=[]
  box(root,river,10.422,.27,4.836,0,-2.281,0)
  for(let j=0;j<25;j++)box(root,foam,.045,.011,.33+.197*Math.sin(j),-4.615+(j*1.401)%9.411,-2.141,-2.013+(j*2.055)%4.142)
  const boat=group(root,null,0,-2.137,.205)
  box(boat,dark,1.154,.314,2.319,0,.126,0)
  box(boat,light,1.169,.126,2.336,0,.329,0)
  box(boat,red,1.167,.063,2.333,0,.405,0)
  box(boat,light,.812,.457,1.057,0,.667,-.353)
  box(boat,blue,.862,.154,1.094,0,.768,-.353)
  box(boat,brass,.895,.099,1.24,0,.962,-.353)
  for(const s of [-1,1]){
    const span=s===-1?leaf:group(root,null,2.688,0,0)
    const deck=group(span)
    if(s===1)deck.rotation.y=Math.PI
    spans.push(span)
    box(root,stone,.937,2.438,3.13,s*4.72,-.988,0)
    box(root,dark,.955,.123,2.246,s*4.72,.229,0)
    box(deck,dark,4.22,.149,2.241,.56,.215,0)
    for(let j=-3;j<5;j++)box(deck,light,.263,.014,.044,.192+j*.542,.293,0)
    for(const k of [-1,1]){
      box(deck,red,4.001,.264,.173,.689,0,k*.95)
      box(deck,teal,2.709,.119,.146,1.319,.353,k*1.046)
      box(deck,red,2.691,.064,.064,1.319,.811,k*1.046)
      for(let j=0;j<=8;j++)box(deck,steel,.045,.47,.045,j*.328,.58,k*1.046)
      box(pivot,stone,.764,2.207,.536,2.688*s,-1.084,k*1.341)
      box(pivot,blue,.852,.532,.589,2.688*s,-.091,k*1.341)
      cyl(pivot,steel,.329,.625,2.688*s,0,k*1.341)
      cyl(pivot,brass,.274,.201,2.688*s,0,k*1.657)
      cyl(pivot,dark,.116,.084,2.688*s,0,k*1.794,6)
    }
    const balance=s===1?counterweight:group(deck)
    box(balance,brass,.677,.773,1.659,1.073*s,-.327,0)
    for(const x of [.892,1.259])box(balance,blue,.109,.803,1.684,x*s,-.327,0)
  }
  function update(t=0){
    const a=.571*(1-Math.cos(t*.79))
    spans[0].rotation.z=a
    spans[1].rotation.z=counterweight.rotation.z=-a
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[0,.334,0,12.465,-.458,.346,1.49],
      leaf:[-1.272,.885,0,5.964,-.683,.52],
      pivot:[2.688,-.207,1.3,2.683,.45,.218],
      counterweight:[3.33,-.436,0,3.732,.884,.59]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{leaf,pivot,counterweight},update,view}
}
