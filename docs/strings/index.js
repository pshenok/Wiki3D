import {T,collection,metal,ink,mesh,bead,bar,sky,coral,aqua,grape} from '../lib/forms.js'

const length=2.58,rate=.83
const modes=[['first',1,sky],['second',2,grape],['third',3,coral],['fourth',4,aqua]]

// Bend a single tube along the standing wave. Each ring stays perpendicular
// to the local tangent, even on the steep sides of the fourth harmonic.
function string(parent,n,color){
  const steps=96,sides=8,r=.032
  const geometry=new T.CylinderGeometry(r,r,length,sides,steps,true)
  mesh(parent,metal(color),geometry).name='string'
  const {position,normal}=geometry.attributes
  const rings=Array.from({length:steps+1},(_,i)=>{
    const u=.5-i/steps,angle=n*Math.PI*(u+.5)
    return {x:length*u,y:Math.sin(angle),slope:n*Math.PI/length*Math.cos(angle)}
  })
  const radial=Array.from({length:sides+1},(_,j)=>[normal.getX(j),normal.getZ(j)])
  geometry.boundingSphere=new T.Sphere(new T.Vector3(),1.6)
  let last
  return amplitude=>{
    if(amplitude===last)return
    last=amplitude
    let i=0
    for(const ring of rings){
      const y=amplitude*ring.y,m=amplitude*ring.slope,k=1/Math.sqrt(1+m*m)
      for(const [a,z] of radial){
        const nx=m*k*a,ny=-k*a
        normal.setXYZ(i,nx,ny,z)
        position.setXYZ(i++,ring.x+r*nx,y+r*ny,r*z)
      }
    }
    position.needsUpdate=normal.needsUpdate=true
    geometry.boundingBox=null
  }
}

export function create(){
  const frame=metal(0x6588a4),fixed=ink(0xfff8e9),moving=ink(0xffce44)
  const w=collection(modes,(g,n,c)=>{
    // Point the labels at the outer corners, away from the moving loops.
    g.userData.anchor=[n%2?-1.29:1.29,n<=2?1:-1.065,-.09]
    for(const x of [-1.29,1.29])bar(g,frame,.045,[x,-1.1,-.09],[x,1.04,-.09])
    bar(g,frame,.045,[-1.29,-1.065,-.09],[1.29,-1.065,-.09])
    const spacing=length/n
    for(let j=0;j<=n;j++)bead(g,fixed,.087,spacing*j-1.29,0,0,12).name='node'
    const dots=Array.from({length:n},(_,i)=>{
      const dot=bead(g,moving,.075,spacing*(i+.5)-1.29,0,0,12)
      dot.name='antinode'
      return dot
    })
    const bend=string(g,n,c)
    return (t,focused)=>{
      const a=.86*Math.cos(n*rate*t)
      bend(a)
      dots.forEach((dot,i)=>{
        dot.visible=focused
        dot.position.y=i%2?-a:a
      })
    }
  },3.1)
  // Step by a quarter cycle of the selected mode. In the overview the
  // fastest string sets the clock so none of the modes appear frozen.
  const update=w.update,quarter=Math.PI/(2*rate)
  w.interval=quarter/4
  w.update=(t,id,aspect)=>{
    w.interval=quarter/(modes.find(([key])=>key===id)?.[1]??4)
    update(t,id,aspect)
  }
  return w
}
