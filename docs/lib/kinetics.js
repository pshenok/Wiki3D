import {metal,group,box} from './forms.js'
import {cyl,steel,dark,brass} from '../gears/parts.js'
export const red=metal(0xf25e36),blue=metal(0x2c8cf0),cyan=metal(0x16cbbe),ivory=metal(0xfff3cd)

export function arrow(parent,color,length,r=.049){
  const g=group(parent)
  cyl(g,color,r,length*.8,0,length*.4,0,14,'y')
  cyl(g,color,r*2.6,length*.25,0,length*.875,0,16,'y',0)
  return g
}
export function base(parent,x,y,z,width,depth){
  box(parent,dark,width,.29,depth,x,y,z)
  box(parent,steel,width-.08,.048,depth-.08,x,y+.162,z)
}
export function roller(p,r,x,y,z){
  const g=group(p,null,x,y,z)
  cyl(g,dark,r,.18,0,0,0)
  cyl(g,steel,.69*r,.21,0,0,0)
  cyl(g,brass,.29*r,.24,0,0,0)
  box(g,dark,.12*r,.38*r,.253,0,.47*r,0)
  return g
}
