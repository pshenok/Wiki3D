import {box,PI,stone,ivory,warm,tile,slate,round,poly,onCircle,exhibit} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,3.5,0,2.92,7.33,0.488,0.157])
  const legs=w.detail('legs',[0.26,1.87,0.297],[0.26,1.87,0.297,1.96,4.44,0.31,0.31])
  const pod=w.detail('pod',[0,4.31,0.367],[0,4.31,0.367,2.14,2,0.31,0.31])
  const antenna=w.detail('antenna',[0,6.21,0.11],[0,6.21,0.11,1.441,2.5,0.31,0.31])
  round(legs,slate,.948,.128,0,-.061,0)
  round(legs,stone,.34,5.61,0,2.794,0,.133,6)
  onCircle(legs,3,0,g=>{
    const leg=poly(g,ivory,[[0,0],[.886,0],[.25,4.32],[0,4.32]],.17)
    leg.rotation.y=-PI/2
  })
  for(const [y,r,h,q,m] of [[3.957,.217,.277,.534,stone],[4.152,.534,.178,.653,tile],[4.272,.655,.079,.67,ivory],[4.392,.671,.178,.658,slate],[4.51,.68,.089,.682,warm],[4.604,.649,.138,.574,stone],[5.553,.188,.153,.309,ivory],[5.702,.293,.146,.248,slate],[5.819,.252,.108,.212,stone]])round(pod,m,r,h,0,y,0,q)
  onCircle(pod,28,.66,g=>box(g,ivory,.025,.189,.032,0,4.396,0))
  for(let i=0;i<9;i++)round(antenna,i%2?warm:ivory,.173-.015*i,.139,0,5.927+.133*i,0,.158-.015*i,12)
  return w
}
