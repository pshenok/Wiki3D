import {box,stone,ivory,trim,slate,round,onCircle,exhibit} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,0.96,0,9.93,7.63,0.58,0.57])
  const galleries=w.detail('galleries',[1.26,0.678,3.18],[1.26,0.678,3.18,4.51,2.96,0.31,0.31])
  const platforms=w.detail('platforms',[1.22,1.71,1.39],[1.22,1.71,1.39,3.48,2.88,0.37,0.7])
  const summit=w.detail('summit',[0,2.6,0.43],[0,2.6,0.43,2.57,2.74,0.31,0.31])
  for(let i=0;i<5;i++){
    const b=7-.6*i,y=i*.264
    box(galleries,i%2?trim:stone,b,.284,b,0,y+.142,0)
    onCircle(galleries,4,b/2,g=>{
      for(const s of [-1,1]){
        box(g,slate,b/2-.32,.079,.14,s*(b*.25+.16),y+.284,-.072)
        for(let j=0;j<6;j++)round(g,trim,.081,.147,s*(.405+(b*.5-.54)*j/5),y+.381,-.075,.021,8)
      }
      for(let j=0;j<3;j++)box(g,ivory,.61,.088*(j+1),.123,0,y+.044*(j+1),.223-j*.108)
    })
  }
  for(const [i,count] of [32,24,16].entries()){
    const y=1.32+i*.19,r=2.18-i*.544
    round(platforms,slate,r,.203,0,y+.1,0)
    onCircle(platforms,count,r-.216,g=>{
      round(g,trim,.165,.082,0,y+.231,0,.156,12)
      round(g,stone,.154,.224,0,y+.379,0,.092,12)
      round(g,ivory,.059,.152,0,y+.566,0,.014,8)
    })
  }
  round(summit,trim,.751,.331,0,2,0)
  round(summit,stone,.658,.643,0,2.454,0,.34)
  round(summit,trim,.356,.126,0,2.815,0)
  round(summit,ivory,.207,.387,0,3.061,0,.1)
  return w
}
