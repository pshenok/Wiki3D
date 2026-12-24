import {exhibit} from '../lib/exhibit.js'
import {T,metal} from '../lib/forms.js'
import {box,bar,plate,cyl,dark,steel} from '../gears/parts.js'
const {PI,sin,cos}=Math
const glass=metal(0x153854),ochre=metal(0xec9c27),black=metal(0x192332)
function profile(p,m,d,xy,z=0){
  const shape=new T.Shape(xy.map(k=>new T.Vector2(...k)))
  return plate(p,m,shape,d,0,0,z,.012)
}
export function create(){
  const w=exhibit([0,0.463,0,9.424,6.16,0.762,0.395])
  const a=w.detail('blade',[2.781,0.085,1.419],[2.781,0.085,1.419,4.32,3.5856,0.46,0.32])
  const b=w.detail('tracks',[0,-0.367,1.167],[0,-0.367,1.167,5.82,4.8306,0.46,0.32])
  const c=w.detail('ripper',[-3.02,-0.421,0.436],[-3.02,-0.421,0.436,3.92,3.2536,-0.59,0.32])

  box(b,ochre,4.26,1.187,1.768,0,.487,0)
  box(b,glass,1.41,1.289,1.876,-.824,1.663,0)
  box(b,ochre,1.659,.136,2.07,-.824,2.358,0)
  for(const s of [-1,1]){
    for(let i=-2;i<=2;i++){
      cyl(b,dark,.557,.667,i*.874,-.448,s*1.315)
      cyl(b,ochre,.388,.681,i*.874,-.448,s*1.315)
    }
    for(let j=0;j<16;j++)for(const k of [-1,1]){
      box(b,black,.193,.14,.752,-1.635+j*.218,-.448+k*.618,s*1.315)
      const u=(j+.5)*PI/16
      box(b,black,.14,.116,.752,k*(1.742+.618*sin(u)),-.448+.618*cos(u),s*1.315).rotation.z=-k*u
    }
    bar(a,steel,.122,[.128,.019,s*1.834],[2.791,-.353,s*1.834])
    bar(c,steel,.132,[-2.14,.327,.698*s],[-3.261,.033,.698*s])
  }
  profile(a,ochre,4.177,[[2.791,1.041],[3.021,1.04],[2.812,.213],[2.948,-.743],[3.311,-1],[2.762,-1],[2.554,.007]])
  box(a,steel,.296,.148,4.243,3.161,-1.021,0)
  box(c,ochre,.395,.409,1.754,-3.141,0,0)
  profile(c,dark,.344,[[-3.416,.667],[-3.02,.671],[-2.972,-.635],[-2.612,-1.322],[-3.194,-.94]])
  w.motion.push(t=>{
    a.rotation.z=.118*(1+sin(t))
    c.rotation.z=-.079*(1+sin(t))
  })
  return w
}
