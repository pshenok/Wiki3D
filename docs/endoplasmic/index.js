import {scene,points} from '../lib/organics.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos}=Math
export function create(){
  const w=exhibit([0,0.12,0,7.79,5.34,0.44,0.54])
  const {oval,tube,sheet,batch}=scene()
  const rough=w.detail('rough',[-1.67,.73,.31],[-1.67,.73,.31,4.23,4.23,0.31,0.22])
  const lumen=w.detail('lumen',[-.94,0,1.19],[-.94,0,1.19,4.86,4.86,.13,.41])
  const smooth=w.detail('smooth',[2.21,.16,-.13],[2.21,.16,-.13,4.52,4.52,.54,.37])

  for(let j=-2;j<=2;j++){
    const face=(u,v,s)=>{
      const x=u*3.44-3.16+.18*sin(j+4*v)
      return [x,j*.59+.11*cos(1.63*x)+.11*sin(4*v)+s*.159,v*2.68-1.34]
    }
    for(const s of [-1,1])sheet(rough,32,24,(u,v)=>face(u,v,s),0x2987b4)
    for(const edge of [0,1]){
      sheet(rough,21,4,(u,v)=>face(edge,u,2*v-1),0x2688bc)
      tube(rough,points(18,u=>face(u,1,2*edge-1)),.041,0x57d4da,22)
    }
    sheet(lumen,42,3,(u,v)=>face(u,.991,2*v-1),0x16456c)
    for(let i=0;i<51;i++){
      const p=face(.052+.896*(i*.61803399%1),.06+.87*(i*.41421356%1),1)
      oval(rough,p,.11,0xffba59,11)
    }
    for(let k=0;k<3;k++){
      const z=(k-1)*1.037
      tube(smooth,[[.026,.59*j,z],[.95,.59*j+.28*cos(k+j),z+.182],[1.98,.59*j+.18*sin(j+k),z-.31],[2.69,.59*j,z-.18],[3.19,.59*j,z+.13]],.142,0x4bc0b4,22)
    }
    for(let i=0;i<4;i++){
      const x=.56+i*.72,z=(i%2?1:-1)
      tube(smooth,[[x,.59*j,z],[x+.29,.59*j-.096,0],[x+.38,.59*j,-z]],.121,0x4bc0b4,12)
      if(j<2)tube(smooth,[[x,.59*j,z],[x+.214,.59*(j+.54),z+.11],[x,.59*(j+1),z]],.121,0x4bc0b4,12)
    }
  }
  for(const g of Object.values(w.targets))batch(g)
  return w
}
