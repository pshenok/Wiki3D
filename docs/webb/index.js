import {exhibit} from '../lib/exhibit.js'
import {box,group,bar,paint,cyl,steel,dark,charcoal,brass} from '../gears/parts.js'
import {surface,T} from '../lib/forms.js'
const {abs}=Math

export function create(){
  const w=exhibit([0,-0.41,0.1,8.41,6.17,0.66,0.32])
  const mirror=w.detail('mirror',[-.92,.969,0],[0,.64,0,4.43,4.51,-.42,.13])
  const secondary=w.detail('secondary',[0,.67,2.42],[0,.63,1.57,3.6,3.14,1.03,.13])
  const shade=w.detail('shield',[1.03,-1.734,2.15],[0,-1.762,0,7.44,7.62,.42,1.13])
  const foil=[0xbfc5ec,0xe6c2de,0x9c9ece,0xde9cb3,0xb1b6d2].map(c=>paint(c,.35))
  for(let j=0;j<5;j++){
    const layer=group(shade,null,0,-1.566-j*.116,0)
    const rim=[[0,0,3.74],[2.38,.127,1.27],[2.16,.262,-1.96],[0,.24,-3.4],[-2.16,.262,-1.96],[-2.38,.127,1.27]]
    foil[j].side=T.DoubleSide
    rim.forEach((a,i)=>{
      const b=rim[(i+1)%6]
      surface(layer,foil[j],(u,v)=>a.map((q,k)=>v*(q+(b[k]-q)*u)),2,1)
      bar(layer,steel,.019,a,b)
      if(!j)bar(layer,steel,.017,[0,.022,0],a)
    })
  }
  box(shade,brass,1.84,.48,1.16,0,-2.25,0)
  cyl(mirror,charcoal,1.02,.413,0,.35,-.456,8)
  box(mirror,dark,.91,1.3,.74,0,-1.01,-.36)
  const gold=[0xffb328,0xf79f1d,0xffc24b].map(c=>paint(c,.455,.264))
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
    if(Math.abs(i+j)>2||!i&&!j)continue
    const x=(i+.5*j)*.703,y=.67+j*.609
    cyl(mirror,dark,.407,.139,x,y,-.046,6)
    cyl(mirror,gold[Math.abs(2*i+j)%3],.39,.059,x,y,.047,6)
  }
  for(const [x,y] of [[0,2.164],[-1.209,-.27],[1.209,-.27]])bar(secondary,dark,.041,[x,y,.046],[0,.67,2.42])
  cyl(secondary,brass,.228,.073,0,.67,2.368,24)
  cyl(secondary,dark,.25,.151,0,.67,2.468,16)
  cyl(secondary,steel,.138,.08,0,.67,2.55,16)
  return w
}
