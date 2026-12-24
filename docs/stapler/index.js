import * as T from '../lib/three.module.min.js'
import {group,box,cyl,plate,paint,brass,teal,steel,light,dark,charcoal} from '../gears/parts.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos,max,min}=Math
export function create(){
  const w=exhibit([0,1.27,0,7.32,4.33,.43,.35])
  const magazine=w.detail('magazine',[.12,0,.48],[0,1.17,.14,6.33,3.94,-.33,.47])
  const lever=w.detail('lever',[.71,.72,.32],[.14,1.83,0,6.88,4.33,.38,.18])
  const anvil=w.detail('anvil',[2.33,.37,.41],[2.15,.48,.18,2.89,2.23,.84,.47])
  const blue=paint(0x2188d0),red=paint(0xec5451)
  function slab(g,m,x,y,z,width,h,d,r){
    const s=new T.Shape()
    const a=width/2,b=h/2
    s.moveTo(-a+r,-b)
    s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r)
    s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b)
    s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r)
    s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b)
    return plate(g,m,s,d,x,y,z,.033)
  }
  slab(w.root,blue,0,.122,0,6.366,.299,1.774,.127)
  for(let x of [-2.53,2.53])box(w.root,charcoal,.88,.174,1.414,x,-.079,0)
  slab(anvil,light,2.181,.334,0,1.103,.112,1.312,.054)
  for(let s of [-1,1]){
    box(anvil,dark,.131,.048,.306,2.318,.4,.307*s)
    slab(w.root,teal,-2.543,.674,s*.66,.738,.955,.174,.192)
    cyl(w.root,brass,.176,.214,-2.551,.803,s*.696)
  }
  const strip=group(magazine,null,-2.55,.803,0)
  const push=group(lever,null,-2.55,.803,0)
  const pin=group(magazine,null,-2.55,.803,0)
  cyl(strip,steel,.12,1.558)
  slab(strip,dark,2.403,-.297,0,5.128,.173,1.126,.078)
  box(strip,steel,2.52,.451,1,.967,-.133,0)
  for(let i=0;i<26;i++){
    const x=2.261+i*.101
    box(strip,light,.09,.081,.973,x,.129,0)
    for(let s of [-1,1])box(strip,steel,.09,.342,.085,x,-.055,s*.451)
  }
  box(pin,brass,.101,.088,1.008,4.872,.129,0)
  for(let s of [-1,1])box(pin,brass,.101,.32,.084,4.872,-.056,s*.462)
  const cover=new T.Shape()
  cover.moveTo(-.337,.175);cover.lineTo(5.096,.175)
  cover.quadraticCurveTo(5.298,.578,4.913,.687)
  cover.quadraticCurveTo(3.4,1.09,.061,.609)
  cover.quadraticCurveTo(-.377,.588,-.337,.175)
  plate(push,blue,cover,1.316,0,0,0,.048)
  for(let i=0;i<6;i++)box(push,teal,.087,.049,1.176,3.369+.185*i,.836-i*.006,0)
  box(push,red,.089,.423,1.076,4.872,-.023,0)
  w.motion.push(t=>{
    const x=(1+cos(1.46*t))*.5
    const a=.299*max(0,(x-.256)/.744)
    const b=.082*min(1,x/.256)
    strip.rotation.z=pin.rotation.z=a
    push.rotation.z=a+b
    pin.position.y=.803-.189*max(0,1-x/.132)
    lever.userData.anchor[1]=1.534+3.26*sin(a+b)
    magazine.userData.anchor[1]=.863+2.67*sin(a)
  })
  return w
}
