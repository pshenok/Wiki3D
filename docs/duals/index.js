import {exhibit} from '../lib/exhibit.js'
import {bead,metal,ink,bar,mesh,T,aqua,coral,gold} from '../lib/forms.js'
export function create(){
  const full=[0,0,0,6.78,6.44,.54,.38]
  const w=exhibit(full),r=1.93
  const cube=w.detail('cube',[-r,r,r],full)
  const oct=w.detail('centers',[0,0,r],[0,0,0,5.5,5.55,.4,.31])
  const pair=w.detail('edges',[r*.5,r*.5,0],full)
  const outer=metal(0xb3daff),inner=ink(aqua)
  for(const x of [-r,r])for(const y of [-r,r])for(const z of [-r,r]){
    const a=[x,y,z]
    bead(cube,outer,.117,...a,16)
    a.forEach((v,i)=>{
      if(v<0){
        const h=i===2&&x===r&&y===r
        bar(h?pair:cube,h?ink(gold):outer,h?.075:.039,a,a.map((c,j)=>j===i?r:c))
      }
    })
  }
  const centers=[[r,0,0],[0,r,0],[0,0,r],[-r,0,0],[0,-r,0],[0,0,-r]]
  for(let i=0;i<6;i++){
    const a=centers[i]
    bead(oct,metal(coral),.146,...a,22)
    for(let j=i+1;j<6;j++){
      if(j-i===3)continue
      const h=i===0&&j===1
      bar(h?pair:oct,h?ink(gold):inner,h?.073:.048,a,centers[j])
    }
  }
  mesh(oct,ink(0x2ba2e8,.27),new T.OctahedronGeometry(r))
  for(let i=1;i<9;i++)bead(pair,ink(gold),.031,r*(.5+.05*i),r*(.5+.05*i),0,9)
  const ball=bead(pair,ink(0xfff4c6),.102,0,0,0,18)
  w.motion.push(t=>{
    const s=.75+.25*Math.sin(1.7*t)
    ball.position.set(r*s,r*s,0)
    for(const g of [cube,oct,pair])g.rotation.y=.44*Math.sin(.38*t)
  })
  return w
}
