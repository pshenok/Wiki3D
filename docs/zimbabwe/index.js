import {metal,box,sin,cos,stone,trim,moss,round,exhibit} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,0.21,0,8.72,5.94,0.26,0.59])
  const wall=w.detail('wall',[1.84,0.41,2.36],[1.84,0.41,2.36,3.29,2.17,0.31,0.31])
  const passage=w.detail('passage',[1.86,0.54,-1.81],[1.86,0.54,-1.81,4.13,4,0.64,1.24])
  const tower=w.detail('tower',[1.44,0.545,1.42],[1.44,0.545,1.42,2.96,2.66,0.407,0.622])
  const granite=metal(0xac8971)
  round(w.root,moss,4.22,.139,0,-.082,0,4.22,64).scale.z=.814
  function course(g,r,a,b,n,h){
    for(let j=0;j<h;j++){
      const sectors=n+(j%2),step=(b-a)/sectors
      for(let i=0;i<sectors;i++){
        const t=a+(i+.5)*step
        const o=box(g,[granite,trim,stone,granite][(i+j)%4],r*step*.989,.123,.32-.012*j,r*sin(t),.062+j*.124,r*cos(t))
        o.rotation.y=t
      }
    }
  }
  course(wall,3.63,-3.665,2.466,47,8)
  course(passage,2.816,.929,2.473,14,7)
  course(passage,2.048,-2.616,-1.395,8,3)
  course(passage,1.167,-1.98,1.171,12,3)
  wall.scale.z=passage.scale.z=.825
  for(let i=0;i<12;i++)round(tower,i%3===0?trim:granite,.548-i*.021,.104,1.44,.052+.106*i,1.42,.542-i*.021,27)
  for(const x of [-1.92,-.7])round(passage,stone,.478,.072,x,.04,1.27)
  return w
}
