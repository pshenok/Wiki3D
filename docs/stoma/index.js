import {scene,points} from '../lib/organics.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos,PI,abs}=Math
export function create(){
  const w=exhibit([0,0,0,6.54,5.36,0.22,0.27])
  const {group,oval,tube,batch}=scene()
  const guard=w.detail('guard',[1,.5,.37],[1,.5,.37,4.63,4.63,0.31,0.22])
  const pore=w.detail('pore',[0,0,.12],[0,0,.12,3.74,3.74,.12,.06])
  const skin=w.detail('skin',[-1.99,1,.12],[-1.99,1,.12,3.47,3.47,-.36,.41])

  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
    if(abs(i)<2&&abs(j)<2)continue
    oval(skin,[i*1.12,j*.91,-.07],[.77,.567,.226],(i+j)%2?0x83ce83:0x69b68a,20)
  }
  oval(pore,[0,0,-.25],[1.88,2.02,.231],0x183747,28)
  for(const k of [-1,1]){
    const g=group(guard)
    tube(g,points(27,u=>[k*(.29+sin(u*PI)),3.12*u-1.56,0]),u=>.31+.241*sin(PI*u),0x47c366,40,18)
    for(let i=0;i<9;i++){
      const a=(i+.7)/10
      oval(g,[k*(.29+sin(a*PI)+.124*cos(i*2.75)),3.12*a-1.56,.254+.234*sin(a*PI)],[.126,.118,.091],0x147543)
    }
    oval(g,[k*1.28,.073,.459],[.192,.237,.174],0xffb84b)
    // Bow the middle of the cell while keeping its ends attached.
    batch(g)
    for(const m of g.children){
      const pos=m.geometry.attributes.position
      const xs=Array.from({length:pos.count},(_,i)=>pos.getX(i))
      const bow=xs.map((x,i)=>Math.max(0,cos(PI*pos.getY(i)/3.12)))
      w.motion.push(t=>{
        const dr=.348*(1-cos(t*.91))
        for(let i=0;i<pos.count;i++)pos.setX(i,xs[i]-k*dr*bow[i])
        pos.needsUpdate=true
        m.geometry.computeVertexNormals()
        m.geometry.computeBoundingSphere()
        m.geometry.computeBoundingBox()
      })
    }
  }
  for(const g of Object.values(w.targets))batch(g)
  return w
}
