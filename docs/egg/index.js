import {scene,points,TAU} from '../lib/organics.js'
const {sin,cos,PI}=Math

// Longitudinal section of a hen's egg. The broad end lies on the left.
export function create(){
  const {root,targets,part,oval,sheet,rim,tube,paint,batch,show,camera}=scene()
  const shell=part('shell',[2.64,1.10,0])
  const air=part('air',[-2.84,.43,0])
  const albumen=part('albumen',[1.15,-1.45,-.07])
  const yolk=part('yolk',[-.52,.78,.85])
  const cords=part('chalaza',[1.764,.15,.083])
  const shape=(a,u,f=1)=>[-3.341*f*cos(a),2.348*f*sin(a)*(1+.148*cos(a))*cos(u),-2.348*f*sin(a)*(1+.148*cos(a))*sin(u)]
  const edge=(a,f=1)=>shape(a,0,f)
  const rimColor=paint(0xffdfab,{emissive:0xfcc586,emissiveIntensity:.393})
  sheet(shell,56,37,(u,v)=>shape(u*PI,v*PI),0xb76433)
  sheet(shell,56,37,(u,v)=>shape(u*PI,v*PI,.956),0xf0ce99)
  sheet(shell,102,2,(u,v)=>edge(u*TAU,.955+.045*v),rimColor,true)
  rim(shell,a=>edge(a,.944),.023,0xfbe2be,103)
  rim(shell,a=>edge(a,.921),.028,0xe1bd93,103)
  for(let j=1;j<122;j++){
    const a=j*.025,u=PI*((j*.618034)%1)
    oval(shell,shape(a,u),.018+.042*cos(j*3.19)**2,j%2?0x7f492c:0xd89451,6)
  }
  const seam=.549
  const boundary=(u,t,r=.912)=>{
    const [x,y,z]=shape(seam,u,r)
    return [x+.19*(1-t*t),t*y,t*z]
  }
  sheet(air,19,32,(u,v)=>shape(u*seam,v*PI,.921),0x92dfed)
  sheet(air,32,9,(u,v)=>boundary(u*PI,v,.921),0xbdf4ef)
  sheet(air,31,4,(u,v)=>{
    const q=2*u-1
    const [x,y]=boundary(0,q,.921)
    const X=shape(Math.asin(q*sin(seam)),0,.921)[0]
    return [X+(x-X)*v,y,-.029]
  },paint(0x8de4f5,{emissive:0x7ed2f5,emissiveIntensity:.29}))
  tube(air,points(34,t=>boundary(0,2*t-1)),.035,0xa2dcd1,40)
  const soft=paint(0xb2e1da,{roughness:.23})
  sheet(albumen,51,34,(u,v)=>shape(seam+(PI-seam)*u,PI*v,.911),soft)
  sheet(albumen,52,16,(u,v)=>{
    const [x,y]=shape(seam+(PI-seam)*u,0,.908)
    return [x+.193*(1-(2*v-1)**2)*(1-u)**6,y*(2*v-1),-.136]
  },paint(0x9fcdcf,{roughness:.21,emissive:0x94e0db,emissiveIntensity:.51}))
  oval(albumen,[.034,0,-.155],[2.166,1.673,.103],paint(0xb7d2bc,{emissive:0x94cdbd,emissiveIntensity:.45}),32)
  const gold=paint(0xff9b09,{roughness:.25})
  oval(yolk,[-.084,0,0],1.242,gold,43)
  const disc=oval(yolk,[-.228,1.135,.483],[.207,.037,.171],0xffefa7,22)
  disc.rotation.x=.401
  rim(yolk,a=>[-.084+1.244*cos(a),1.244*sin(a),0],.038,0xffcb39)
  for(const sign of [-1,1]){
    for(let j=0;j<3;j++){
      const twists=points(51,u=>{
        const a=u*TAU*2.42+j*TAU/3,r=.075+.109*(1-u)**3
        return [sign*(1.15+u*(sign>0?1.35:1.10))-.084,.098*sin(u*TAU)+r*cos(a),.10+r*sin(a)]
      })
      tube(cords,twists,t=>.082-.038*t,j===1?0xe6e7ce:0xfffae3,52,7)
    }
  }
  for(const g of Object.values(targets))batch(g)
  const frames={shell:[0,0,-.38,8.06,-.75,.26],air:[-2.71,0,-.48,3.84,-.38,.13],
    albumen:[.17,0,-.67,7.24,.45,.31],yolk:[-.08,0,0,3.38,.27,.54],chalaza:[0,0,0,6.03,.09,.22]}
  function update(t=0,id=''){
    show(id,id==='chalaza'?['yolk']:[])
    root.rotation.y=.161*sin(t*.34)
    root.rotation.z=.116
  }
  function view(id){return camera(frames[id]||[0,0,-.255,8.37,-.356,.325])}
  update()
  return {root,targets,update,view}
}
