import {T,collection,metal,mesh} from '../lib/forms.js'
const {sin,cos}=Math
export function create(){
  return collection([['mica',0],['halite',1],['calcite',2]],(g,type)=>{
    const pieces=[]
    if(!type){
      const sheet=new T.CylinderGeometry(1.03,1.03,.1,6)
      for(let i=-3;i<=3;i++){
        const layer=mesh(g,metal(i%2?0x8a623d:0xd29b5d),sheet,0,i*.1,0)
        pieces.push(u=>{layer.position.y=i*(.113+.147*u);layer.position.x=.07*i*u})
      }
    }else{
      // A shear makes the three pairs of calcite faces oblique.
      const matrix=new T.Matrix4()
      if(type===2)matrix.set(1,.26,.26,0, 0,.966,.199,0, 0,0,.945,0, 0,0,0,1)
      const extent=type===2?.705:.807
      for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1]){
        const color=type===2?(x*y*z<0?0x21a7a2:0x71daca):(x*y*z<0?0x639ae6:0x90cbff)
        const shape=new T.BoxGeometry(extent,extent,extent).applyMatrix4(matrix)
        const block=mesh(g,metal(color),shape)
        const base=new T.Vector3(x,y,z).applyMatrix4(matrix)
        pieces.push(u=>block.position.copy(base).multiplyScalar(extent/2+.018+.15*u))
      }
    }
    return t=>{
      g.rotation.set(.438,-.51+.32*sin(t*.43),.039)
      for(const move of pieces)move(.5-.5*cos(t*1.19))
    }
  },3.15)
}
