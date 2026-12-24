import {T,metal,box,tau,surface,sin,cos,stone,slate,exhibit} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,3.07,0,7.23,7.01,0.416,0.182])
  const feet=w.detail('feet',[2.86,0.923,0.16],[2.86,0.923,0.16,2.65,2.79,0.31,0.31])
  const curve=w.detail('curve',[-1.462,5.09,0],[-1.462,5.09,0,4.45,3.44,-0.24,0.34])
  const windows=w.detail('windows',[0,6.09,0.058],[0,6.09,0.058,1.81,0.8,0.03,0.04])
  const steel=metal(0xbbd2dc)
  const line=x=>6.13*(1-(Math.cosh(x*.97)-1)/(Math.cosh(2.91*.97)-1))
  function point(t,j){
    const x=t*2.91,y=line(x),r=.098+.235*t*t
    const a=Math.atan2(line(x+.001)-line(x-.001),.002)
    return [x-sin(a)*cos(j*tau/3)*r,y+cos(a)*cos(j*tau/3)*r,r*sin(j*tau/3)]
  }
  for(let i=-36;i<36;i++)for(let j=0;j<3;j++){
    const g=Math.abs(i+.5)>29?feet:Math.abs(i+.5)<4?windows:curve
    const m=i%8===0?metal(0xb6c4ce):steel
    m.side=T.DoubleSide
    surface(g,m,(u,v)=>point((i+u)/36,j+v),1,1)
  }
  for(const s of [-1,1]){
    box(feet,stone,.699,.153,.722,s*2.892,-.054,0)
    for(let i=-7.5;i<=7.5;i++){
      const x=i*.047
      box(windows,slate,.037,.024,.083,x,line(x)-.012,s*.044).rotation.z=-.747*x
    }
  }
  return w
}
