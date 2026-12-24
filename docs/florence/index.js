import {T,box,mesh,bead,path,surface,sin,cos,PI,stone,ivory,trim,warm,bronze,slate,moss,round,onCircle,column,exhibit} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,2.17,0,5.9,6.27,0.805,0.39])
  const shell=w.detail('shell',[1.17,2.22,1.17],[1.17,2.22,1.17,3.37,3.23,0.81,0.51])
  const ribs=w.detail('ribs',[-1.046,1.99,1.52],[-1.046,1.99,1.52,3.62,3.51,-0.5,0.26])
  const lantern=w.detail('lantern',[0,4.22,0.22],[0,4.22,0.22,2.03,2.41,0.31,0.31])
  round(w.root,ivory,2.22,1.37,0,.665,0,2.22,8).rotation.y=PI/8
  for(const y of [.062,1.33])round(w.root,moss,2.31,.135,0,y,0,2.31,8).rotation.y=PI/8
  onCircle(shell,8,2.07,g=>{
    const pane=round(g,slate,.314,.096,0,.713,0)
    pane.rotation.x=PI/2
    const rim=mesh(g,trim,new T.TorusGeometry(.332,.039,8,32),0,.713,.066)
  })
  function edge(t,a,s=1){
    const r=s*(2.22-.466*t-1.224*t*t)
    return [r*sin(a),1.393+t*2.248,r*cos(a)]
  }
  for(let i=0;i<8;i++){
    const a=(i-.5)*PI/4
    path(ribs,ivory,u=>edge(u,a),.082,32)
    for(const s of [1,.87]){
      if(s===1&&i===1)continue
      const m=s===1?warm:trim
      m.side=T.DoubleSide
      surface(shell,m,(u,v)=>edge(v,a,s).map((x,k)=>x*(1-u)+edge(v,a+PI/4,s)[k]*u),6,28)
    }
  }
  round(lantern,stone,.628,.123,0,3.694,0,.628,8)
  round(lantern,slate,.328,.602,0,4.023,0,.328,8)
  onCircle(lantern,8,.4,g=>column(g,0,3.746,0,.6,.062))
  round(lantern,ivory,.496,.144,0,4.38,0,.496,8)
  round(lantern,stone,.397,.59,0,4.728,0,.06,8)
  bead(lantern,bronze,.128,0,5.123,0)
  box(lantern,bronze,.027,.346,.03,0,5.349,0)
  box(lantern,bronze,.195,.025,.031,0,5.409,0)
  return w
}
