import {T,exhibit,paint,mesh,cyl,random,tau} from '../lib/weather.js'
import {surface} from '../lib/forms.js'
const {cos,sin}=Math
export function create(){
  const w=exhibit([0,.02,0,8.54,7.35,.56,.71])
  const peak=w.detail('peak',[0,.54,0],[0,.08,0,2.73,2.53,.25,.41])
  const steps=w.detail('terraces',[-1.72,-.06,-.86],[-1.69,.05,-.8,3.39,2.79,.67,.56])
  const rim=w.detail('rim',[2.41,.77,-1],[2.19,.23,-.76,3.68,3.44,.57,.57])
  const debris=w.detail('ejecta',[-1.74,.06,2.81],[-1.2,.09,2.73,3.31,2.75,.73,.68])
  const seed=random(243)
  const bands=[
    [0,.55,peak,0xe9c49d],[.21,.4,peak,0xcca674],[.48,-.14,peak,0xb58565],[.67,-.465,peak,0xae8469],
    [1.42,-.47,steps,0x9e8069],[1.67,-.28,steps,0xb79575],[1.72,-.11,steps,0xbe9874],
    [1.94,-.09,steps,0x977562],[2.02,.14,steps,0xcba47f],[2.19,.16,steps,0xa87a5e],[2.28,.39,steps,0xe1b08a],
    [2.47,.44,rim,0xba9075],[2.61,.77,rim,0xe2b382],[2.71,.71,rim,0xffd6a5],
    [3.12,.16,debris,0xd2a682],[3.59,.021,debris,0xc5a483],[4.1,0,debris,0xae8e73]
  ]
  const point=(i,a)=>{
    const [r,h]=bands[i],f=i===bands.length-1?0:1
    const d=r*(1+(.022*sin(a*8)+.011*sin(a*23)+.013*sin(a*5+i*.42))*f)
    const y=h+f*Math.min(r*2.38,1)*(.06*cos(7*a)+.037*sin(i*5+17*a)+.042*cos(37*a))
    return [d*cos(a),y,-d*sin(a)]
  }
  for(let i=1;i<bands.length;i++){
    const [, ,g,c]=bands[i],m=paint(c,.025,.89)
    m.side=T.DoubleSide;m.flatShading=true
    surface(g,m,(u,v)=>point(i-1+v,u*tau),105,1)
  }
  // The sleeve lets the floor sit below the surrounding plain.
  mesh(w.root,paint(0x745141),new T.CylinderGeometry(4.1,4.1,.9,105,1,true),0,-.45,0)
  cyl(w.root,paint(0x6c4c41),4.1,.09,0,-.901,0,105,'y')
  for(let i=0;i<235;i++){
    const a=seed()*tau,r=3.04+seed()*.959,size=.022+(4-r)*seed()*.103
    const h=r<3.12?.18+(3.12-r)*1.34:r<3.59?.026+(3.59-r)*.3:.009
    const b=mesh(debris,paint(i%2?0xefbd95:0x805b46),new T.IcosahedronGeometry(size),r*cos(a),h,-r*sin(a))
    b.scale.set(1.37,.71,.73);b.rotation.y=a
  }
  return w
}
