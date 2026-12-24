import {exhibit} from '../lib/exhibit.js'
import {tau,cyl,bar,brass,light,steel,plate,group,box,trim,paint} from '../gears/parts.js'
import {T} from '../lib/forms.js'
const {sin}=Math
const wood=paint(0x973c1c,.12,.4),amber=paint(0xce7732,.12,.4),red=paint(0xcf3441,.12,.4)
export function create(){
  const w=exhibit([0,0,0,6.16,5.76,0.33,0.36])
  const board=w.detail('board',[1.8,-0.76,0.17],[1.8,-0.76,0.17,4.41,4.41,0.33,0.32])
  const tines=w.detail('tines',[-0.63,0.56,0.82],[-0.63,0.56,0.82,4.47,4.47,0.33,0.32])
  const buzz=w.detail('buzz',[0,-1.96,0.42],[0,-1.96,0.42,5.71,2.39,0.29,0.55])
  const slab=new T.Shape()
  slab.moveTo(-2.46,-2.39)
  slab.lineTo(2.46,-2.39)
  slab.lineTo(2.46,2.39)
  slab.lineTo(-2.46,2.39)
  slab.closePath()
  const hole=new T.Path()
  hole.absarc(1.96,-.81,.305,0,tau,true)
  slab.holes.push(hole)
  plate(board,amber,slab,.464,0,0,0,.054)
  trim(board,wood,.339,.043,1.96,-.81,.261)
  for(const y of [1.68,1.02])box(tines,wood,4.48,.171,.421,0,y,.38)
  for(let k=0;k<2;k++)for(let i=0;i<(k?7:15);i++){
    const x=(i-7)*.284,h=k?1.57+.38*sin(.7*i):2.43+.47*sin(i*.32)
    const z=k?.965:.645
    const barKey=group(tines,null,x,1.97,z)
    box(barKey,steel,.196,h,.092,0,-h*.5,0)
    box(barKey,light,.216,.26,.119,0,-h,.018).rotation.x=.24
    if(k)box(tines,wood,.19,.17,.465,x,1.02,.732)
  }
  bar(tines,brass,.082,[-2.25,1.33,1.073],[-.046,1.33,1.073])
  bar(tines,brass,.082,[-2.25,1.33,.756],[2.25,1.33,.756])
  for(let i=-3;i<=3;i++){
    cyl(buzz,red,.26,.126,i*.636,-1.898,.333,19)
    trim(buzz,brass,.234,.041,i*.636,-1.898,.414,19)
    cyl(buzz,steel,.071,.222,i*.636,-1.898,.396,12)
  }
  return w
}
