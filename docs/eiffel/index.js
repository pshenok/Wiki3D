import {metal,bar,box,path,sin,cos,PI,stone,ivory,trim,bronze,slate,round,exhibit} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,3.79,0,5.2,8.52,0.41,0.19])
  const legs=w.detail('legs',[1.49,0.91,1.49],[0,1.1,0,5.42,3.35,0.35,0.33])
  const iron=w.detail('iron',[0.68,3.36,0.68],[0,3.11,0,3.26,3,0.33,0.22])
  const summit=w.detail('summit',[0,6.92,0],[0,6.63,0,2.41,2.66,0.39,0.19])
  const ironwork=metal(0xa9704a)
  const span=u=>.131+1.48*(1-u)**2.27
  for(const sx of [-1,1])for(const sz of [-1,1]){
    box(legs,stone,.84,.24,.84,1.61*sx,.12,1.61*sz)
    const point=(i,a,b)=>[(span(i/20)+a*(.23-.158*i/20))*sx,.21+6.15*i/20,(span(i/20)+b*(.23-.158*i/20))*sz]
    for(let i=0;i<20;i++){
      const g=i<5?legs:iron
      for(const d of [-1,1]){
        for(const f of [-1,1])bar(g,ironwork,.042-.0012*i,point(i,d,f),point(i+1,d,f),7)
        bar(g,bronze,.02-.00048*i,point(i,d,1),point(i+1,-d,1),6)
        bar(g,trim,.021-.00051*i,point(i,1,d),point(i+1,1,-d),6)
      }
      bar(g,ironwork,.023,point(i,-1,1),point(i,1,1))
      bar(g,ironwork,.023,point(i,1,1),point(i,1,-1))
    }
    path(legs,ironwork,u=>[sx*.961*cos(u*PI/2),.68+.73*sin(u*PI/2),sz*(1.48-.25*sin(u*PI/2))],.061,22)
    path(legs,ironwork,u=>[sx*(1.48-.25*sin(u*PI/2)),.68+.73*sin(u*PI/2),sz*.961*cos(u*PI/2)],.061,22)
  }
  for(const [y,b] of [[1.68,2.6],[2.82,1.88],[6.38,.78]]){
    const g=y>5?summit:iron
    box(g,ironwork,b,.19,b,0,y,0)
    box(g,bronze,b+.07,.052,b+.07,0,y+.094,0)
    box(g,slate,b-.11,.08,b-.11,0,y+.15,0)
  }
  round(summit,trim,.235,.51,0,6.76,0,.14)
  round(summit,ivory,.053,.83,0,7.31,0,.017)
  for(let j=0;j<4;j++)round(summit,slate,.126-j*.021,.062,0,7+.116*j,0)
  return w
}
