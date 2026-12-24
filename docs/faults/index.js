import {T,collection,mesh,box,metal} from '../lib/forms.js'

export function create(){
  const layers=[[.24,0x835041],[.12,0xffbf64],[.16,0xc77e50],[.13,0xfde4ac],[.24,0xd9955a],[.12,0x8cb750]]
  return collection([['normal',1],['reverse',-1],['strike',0]],(p,mode)=>{
    const slope=mode?.45:0
    const chunks=[-1,1].map(side=>{
      const chunk=new T.Group()
      p.add(chunk)
      let y=-.5
      for(const [h,c] of layers){
        const g=new T.BoxGeometry(.995,h-.005,1.59),v=g.attributes.position
        for(let i=0;i<v.count;i++){
          const y0=y+h/2+v.getY(i)
          v.setX(i,v.getX(i)*side<0?side*.012-slope*y0:side*1.03)
        }
        g.computeVertexNormals()
        mesh(chunk,metal(c),g,0,y+h/2,0)
        y+=h
      }
      // A pale road across both blocks makes lateral displacement visible.
      const edge=side*.012-slope*y,w=Math.abs(side*1.03-edge),x=(side*1.03+edge)/2
      box(chunk,metal(0xffecd2),w,.022,.145,x,.517,0)
      box(chunk,metal(0x494b57),w,.027,.099,x,.518,0)
      return chunk
    })
    p.rotation.set(.52,-.38,0)
    return t=>{
      const s=.5+.5*Math.cos(t*1.1)
      chunks.forEach((g,i)=>{
        const sign=i?1:-1
        g.position.set(mode*s*sign*.097,-mode*s*sign*.215,mode?0:sign*.31*s)
      })
    }
  },3.12)
}
