import {exhibit} from '../lib/exhibit.js'
import {bead,cyl,bar,brass,light,steel,box,paint} from '../gears/parts.js'
import {path} from '../lib/forms.js'
const {PI,sin}=Math
const wood=paint(0x973c1c,.12,.4),amber=paint(0xce7732,.12,.4),skin=paint(0xffe2aa,.12,.4)
function oval(g,m,x,y,z,a,b,c){const p=bead(g,m,1,x,y,z,32);p.scale.set(a,b,c);return p}
export function create(){
  const w=exhibit([0,0,0,3.78,8.5,0.49,0.18])
  const gourd=w.detail('gourd',[0,-2.16,0.77],[0,-2.16,0.77,3.77,3.77,0.33,0.32])
  const frets=w.detail('frets',[0,0.62,0.48],[0,0.62,0.48,4.03,4.03,0.33,0.32])
  const strings=w.detail('strings',[0.51,2.26,0.22],[0.51,2.26,0.22,4.12,4.12,0.33,0.32])
  oval(gourd,wood,0,-2.47,-.12,1.35,1.32,1.01)
  oval(gourd,amber,0,-2.32,.51,1.14,1.17,.246)
  box(gourd,skin,.75,.126,.244,0,-2.44,.788)
  box(frets,wood,.799,4.9,.401,0,1.04,.218)
  box(frets,amber,.688,4.79,.082,0,1.04,.432)
  for(let i=0;i<17;i++){
    const y=-1.19+i*.14+i*i*.0048
    path(frets,brass,u=>[.927*(u-.5),y,.472+.198*sin(PI*u)],.035,22)
  }
  for(let i=0;i<7;i++){
    const x=.077*(i-3)
    bar(strings,light,.011,[x,-3.22,.676],[x,-2.43,.912])
    bar(strings,light,.011,[x,-2.43,.912],[x,2.51,.74])
    bar(strings,steel,.014,[x,2.51,.74],[x,3.34,.45])
  }
  box(strings,skin,.68,.063,.32,0,2.52,.588)
  for(let i=0;i<11;i++){
    const y=-1.06+i*.285
    bar(strings,steel,.009,[.036*i-.18,-2.16,.725],[.036*i-.18,y,.508])
    cyl(strings,wood,.082,.413,.56,y,.191,18,'x')
    oval(strings,skin,.776,y,.191,.108,.109,.119)
  }
  for(let j=0;j<7;j++){
    const s=j%2?1:-1,y=2.35+.182*j
    bar(strings,brass,.075,[0,y,.187],[.67*s,y,.187])
    oval(strings,wood,.781*s,y,.187,.24,.157,.186)
  }
  return w
}
