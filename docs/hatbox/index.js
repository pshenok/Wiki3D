import {exhibit} from '../lib/exhibit.js'
import {T,ink,metal,bead,bar,box,path,tau,surface,mesh} from '../lib/forms.js'
const {sin,cos,sqrt,PI}=Math
export function create(){
  const full=[0,0,0,8.67,4.73,.21,.266]
  const w=exhibit(full)
  const ball=w.detail('sphere',[0,0,0],[-2.24,0,0,4.56,4.56,.26,.18])
  const wall=w.detail('cylinder',[0,0,0],[2.24,0,0,4.76,4.82,.31,.21])
  const height=w.detail('height',[0,0,0],full)
  const r=1.72,d=.345,wire=ink(0x6898c9)
  const shade=metal(0x1e436a)
  bead(w.root,shade,r-.035,-2.24,0,0,72)
  mesh(w.root,shade,new T.CylinderGeometry(r-.035,r-.035,r*2,72,1,true),2.24,0,0)
  for(const s of [-1,1]){
    const x=s*2.24
    for(let j=0;j<12;j++){
      const a=j*tau/12
      if(s<0)path(w.root,wire,u=>[x+r*sin(PI*u)*cos(a),r*cos(PI*u),r*sin(PI*u)*sin(a)],.009,34)
      else bar(w.root,wire,.009,[x+r*cos(a),-r,r*sin(a)],[x+r*cos(a),r,r*sin(a)],6)
    }
    for(let j=-4;j<=4;j++){
      const y=r*j/4,q=s===1?r:sqrt(r*r-y*y)
      if(q>0)path(w.root,wire,u=>[x+q*cos(u*tau),y,q*sin(u*tau)],.009,68,true)
    }
  }
  const marker=ink(0xffeb9d)
  const sphere=surface(ball,metal(0xffb23a),()=>[0,0,0],64,8)
  const geom=sphere.geometry
  geom.boundingSphere=new T.Sphere(new T.Vector3(-2.24,0,0),r+.05)
  mesh(wall,metal(0x2be2c8),new T.CylinderGeometry(r+.02,r+.02,2*d,64,1,true),2.24,0,0)
  bar(height,marker,.028,[0,-d,0],[0,d,0])
  for(const s of [-1,1]){
    box(height,marker,.39,.043,.05,0,s*d,0)
    for(const a of [-1,1])for(let j=0;j<8;j++){
      box(height,marker,.112,.016,.02,(.3+j*.25)*a,s*d,0)
    }
  }
  w.motion.push(t=>{
    const y=1.285*sin(.69*t)
    wall.position.y=height.position.y=y
    ball.userData.anchor=[-2.24,y,sqrt(r*r-y*y)]
    wall.userData.anchor=[2.24,0,r]
    const p=geom.attributes.position
    for(let j=0;j<=8;j++){
      const h=y-d+2*d*j/8,q=sqrt((r+.02)**2-h*h)
      for(let i=0;i<=64;i++)p.setXYZ(j*65+i,-2.24+q*cos(i*tau/64),h,-q*sin(i*tau/64))
    }
    p.needsUpdate=true
    geom.computeVertexNormals()
  })
  w.update()
  return w
}
