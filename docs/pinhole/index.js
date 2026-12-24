import {group,bar,bead,box,metal,ink,frosted,coral,gold,aqua} from '../lib/forms.js'
import {cyl,trim,brass} from '../gears/parts.js'
import {exhibit} from '../lib/exhibit.js'
const {PI,abs}=Math
export function create(){
  const w=exhibit([0,0,0,9.61,5.82,.43,.28])
  const item=w.detail('object',[-3.79,1.03,0],[-3.21,0,0,3.7,4.55,.5,.3])
  const stop=w.detail('hole',[0,0,0],[0,0,0,4.6,4.42,.89,.27])
  const view=w.detail('image',[3.24,-1.16,0],[2.91,0,0,4.24,4.34,-.98,.17])
  const wall=metal(0x283e59)
  for(const side of [-1,1]){
    box(stop,wall,.068,1.96,3.31,0,side*1.04,0)
    box(stop,wall,.068,.12,1.595,0,0,side*.8575)
  }
  trim(stop,brass,.146,.052,0,0,0).rotation.y=PI/2
  box(view,metal(0x162f45),3.46,.12,3.43,1.68,-2.064,0)
  box(view,metal(0x162f45),3.45,4.08,.12,1.68,0,-1.665)
  box(view,frosted(0xc7edff,.3),.07,4.04,3.27,3.32,0,0)
  for(const z of [-1.61,1.61])bar(view,brass,.047,[3.31,-2,z],[3.31,2,z])
  const ratio=3.24/3.79
  for(const [p,x,k] of [[item,-3.79,1],[view,3.24,-ratio]]){
    const shape=group(p,null,x,0,0)
    shape.scale.set(1,abs(k),abs(k))
    if(k<0)shape.rotation.x=PI
    box(shape,metal(0x3edac3),.071,2.187,.42,0,-.25,0)
    cyl(shape,metal(coral),.721,.97,0,1.162,0,4,'y',0)
    box(shape,metal(gold),.113,.18,1.31,0,-1.42,0)
  }
  for(const [i,h] of [1.64,.437,-1.42].entries()){
    const m=ink([coral,aqua,gold][i])
    bar(stop,m,.019,[-3.79,h,0],[3.24,-h*ratio,0])
    const dot=bead(stop,m,.059,0,0,0,10)
    w.motion.push(t=>{
      const x=-3.79+7.03*((.36*t+i*.28)%1)
      dot.position.set(x,-x*h/3.79,0)
    })
  }
  return w
}
