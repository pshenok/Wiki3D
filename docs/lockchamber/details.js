import {T,group,box,bar,bead} from '../lib/forms.js'
import {cyl,trim,paint,brass,dark,light,steel,teal} from '../gears/parts.js'

const {PI,sin,cos,exp,abs,max,min}=Math
const rubber=paint(0x142333,.1,.83),iron=paint(0x365060,.48,.52)
const stone=paint(0x829499,.03,.87),cap=paint(0xc3c6ba,.03,.8)
const rust=paint(0xdf4720,.25,.55),gold=paint(0xffbc30,.27,.46)
const enamel=paint(0xfff2cc,.16,.52),wood=paint(0xb97440,.07,.79)
const pane=paint(0x144767,.44,.19),shine=paint(0x79bcc9,.23,.26)

// Batch rigid fittings in their parent's coordinates. Keep the movable
// parts separate so that both renderers and the picker share the same mesh.
function fittings(parent,build){
  const parts=new T.Group()
  build(parts)
  parts.updateMatrixWorld(true)
  const positions=[],normals=[],colors=[],indices=[]
  const v=new T.Vector3(),n=new T.Matrix3()
  parts.traverse(o=>{
    if(!o.isMesh)return
    const {position,normal}=o.geometry.attributes
    const offset=positions.length/3
    n.getNormalMatrix(o.matrixWorld)
    const {r,g,b}=o.material.color
    for(let i=0;i<position.count;i++){
      v.fromBufferAttribute(position,i).applyMatrix4(o.matrixWorld)
      positions.push(v.x,v.y,v.z)
      v.fromBufferAttribute(normal,i).applyNormalMatrix(n)
      normals.push(v.x,v.y,v.z)
      colors.push(r,g,b)
    }
    const index=o.geometry.index
    for(let i=0;i<(index?.count??position.count);i++)indices.push(offset+(index?index.getX(i):i))
  })
  const geo=new T.BufferGeometry()
  for(const [key,data] of Object.entries({position:positions,normal:normals,color:colors}))
    geo.setAttribute(key,new T.Float32BufferAttribute(data,3))
  geo.setIndex(indices)
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.16})
  mat.userData.literalRGB=true
  parent.add(new T.Mesh(geo,mat))
}

export function quay(parent,s){
  fittings(parent,g=>{
    const z=s*1.541
    box(g,iron,8.76,2.36,.478,0,-.057,z)
    box(g,rubber,8.84,.22,.54,0,-1.18,z)
    box(g,iron,8.81,.066,.54,0,-1.034,z)
    for(let i=-5;i<=5;i++){
      const x=i*.797
      box(g,cap,.784,.115,.536,x,1.161,z)
      for(let j=0;j<5;j++){
        const color=[stone,steel,stone,cap,stone][(i+2*j+10)%5]
        box(g,color,.787,.41,.49,x,-.815+j*.427,z)
      }
      box(g,iron,.78,.052,.51,x,1.058,z)
      cyl(g,iron,.142,.019,x,1.226,z,16,'y')
      cyl(g,rubber,.094,.045,x,1.25,z,16,'y')
      cyl(g,dark,.062,.127,x,1.33,z,16,'y')
      cyl(g,gold,.101,.052,x,1.405,z,16,'y')
      cyl(g,brass,.073,.012,x,1.436,z,16,'y')
    }
    // Recessed service panels and vertical steel ribs on the outer face.
    for(let i=-5;i<=5;i++){
      const x=i*.797
      box(g,iron,.70,1.89,.032,x,.023,z+s*.257)
      box(g,abs(i)<=1?teal:stone,.648,1.82,.037,x,.023,z+s*.26)
      for(const y of [-.76,.81])for(const dx of [-.244,.244])
        cyl(g,dark,.029,.021,x+dx,y,z+s*.285,8)
      if(abs(i)===3)for(let j=-2;j<=2;j++)box(g,iron,.39,.044,.024,x,.44+j*.093,z+s*.288)
    }
    // Enamel anchor badge on the outside of the chamber.
    const face=z+s*.337
    cyl(g,brass,.59,.06,0,.03,z+s*.3,40)
    cyl(g,dark,.55,.068,0,.03,z+s*.3,40)
    trim(g,enamel,.085,.026,0,.365,face,16)
    bar(g,enamel,.034,[0,.29,face],[0,-.326,face],8)
    bar(g,enamel,.033,[-.21,.167,face],[.21,.167,face],8)
    for(const side of [-1,1]){
      bar(g,enamel,.036,[0,-.326,face],[side*.23,-.235,face],8)
      bar(g,enamel,.036,[side*.23,-.235,face],[side*.34,-.057,face],8)
      bar(g,enamel,.035,[side*.34,-.057,face],[side*.213,-.096,face],8)
    }
    for(const x of [-3.61,-1.21,1.21,3.61]){
      box(g,rubber,.125,2.12,.078,x,.014,s*1.266)
      for(let i=0;i<3;i++)box(g,gold,.128,.102,.082,x,.52+i*.21,s*1.266)
    }
    for(const x of [-2.8,2.8]){
      for(const dx of [-.13,.13])cyl(g,gold,.021,2.24,x+dx,.03,s*1.21,8,'y')
      for(let i=0;i<11;i++)cyl(g,brass,.018,.26,x,-.94+i*.2,s*1.21,8,'x')
    }
    for(const x of [-.64,.64]){
      box(g,iron,.14,1.91,.038,x,.025,s*1.28)
      for(let i=-5;i<=5;i++)box(g,i%2?light:gold,i%2?.064:.117,.033,.022,x,.021+i*.1484,s*1.253)
    }
  })
}

export function gateDetails(parent,d){
  fittings(parent,g=>{
    for(const side of [-1,1]){
      for(let i=0;i<4;i++){
        const y=-.942+i*.471
        bar(g,iron,.034,[.055,y+.033,side*.063],[d-.055,y+.438,side*.063],7)
      }
      for(const x of [.08,d-.077])box(g,iron,.065,2.21,.035,x,0,side*.07)
    }
    for(let i=0;i<6;i++)box(g,rubber,.084,.012,.127,.12+i*.21,1.186,0)
    cyl(g,brass,.088,.078,0,1.24,0,12,'y')
  })
}

// The water grid follows the exact V profile of the pool below it.
// A fixed pattern of short waves and contact shading avoids texture downloads.
export function surface(block,i,x0,x1,back){
  const nx=i===1?88:48,nz=56
  const geo=new T.PlaneGeometry(1,1,nx,nz)
  geo.rotateX(-PI/2)
  const p=geo.attributes.position
  const colors=new T.BufferAttribute(new Float32Array(p.count*3),3)
  // Precompute the two components of each wave. Only four trigonometric
  // calls per pool are needed to move the highlights in each frame.
  const waves=new Float32Array(p.count*5)
  for(let j=0;j<p.count;j++){
    const u=p.getX(j)+.5,z=p.getZ(j)*2.596
    const dx=-back*(1-abs(z)/1.298)
    const left=x0+(i===0?0:dx),right=x1+(i===2?0:dx)
    const x=left+(right-left)*u
    p.setXYZ(j,x,.5,z)
    const shore=1.298-abs(z)
    const hull=i===1?max(0,Math.hypot(max(0,abs(x+.08)-.56),z)-.54):10
    const gate=min(i===0?10:x-left,i===2?10:right-x)
    const angle=z*43+1.8*sin(x*10+z*5)+x*3
    const cross=z*27-x*9+.8*sin(x*16+z*7)
    const k=j*5
    waves[k]=sin(angle)
    waves[k+1]=cos(angle)
    waves[k+2]=sin(cross)
    waves[k+3]=cos(cross)
    waves[k+4]=(.84+.11*cos(x*3+z*6))*(1-.65*exp(-shore*4))*
      (1-.82*exp(-hull*4))*(1-.53*exp(-gate*4))
  }
  geo.setAttribute('color',colors)
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.54,metalness:.12})
  mat.userData.literalRGB=true
  const sheet=new T.Mesh(geo,mat)
  sheet.name='ripples'
  block.add(sheet)
  return t=>{
    const a=PI*(t%12)/6
    const c=cos(3*a),s=sin(3*a),u=cos(5*a),v=sin(5*a)
    for(let j=0,k=0;j<p.count;j++,k+=5){
      const wave=waves[k]*c+waves[k+1]*s+.65*(waves[k+2]*u-waves[k+3]*v)
      const foam=max(0,wave-1.14)**2*waves[k+4]
      const value=(1+.15*wave)*waves[k+4]
      colors.setXYZ(j,.006*value+.69*foam,.293*value+.86*foam,.398*value+foam)
    }
    colors.needsUpdate=true
  }
}

export function wheelhouse(boat){
  // Build above the deck in world units, independent of the hull's vertical scale.
  const top=group(boat,null,0,.231,0)
  top.scale.y=1/boat.scale.y
  fittings(top,g=>{
    box(g,iron,1.18,.062,.896,-.21,.024,0)
    box(g,enamel,1.108,.422,.84,-.21,.242,0)
    box(g,rust,1.119,.057,.853,-.21,.139,0)
    box(g,iron,1.19,.044,.94,-.21,.46,0)
    box(g,enamel,1.22,.054,.96,-.21,.502,0)
    box(g,teal,1.13,.019,.874,-.21,.536,0)
    for(const s of [-1,1]){
      for(const x of [-.55,-.21,.13]){
        box(g,iron,.294,.223,.029,x,.313,s*.425)
        box(g,pane,.257,.184,.026,x,.316,s*.439)
        box(g,shine,.249,.026,.012,x,.39,s*.454)
      }
      for(const z of [-.249,0,.249]){
        box(g,dark,.025,.215,.204,-.21+s*.558,.315,z)
        box(g,shine,.027,.179,.17,-.21+s*.566,.318,z)
      }
      // Bow rails and hanging rubber fenders.
      const rail=[[.366,.48],[.61,.44],[.85,.3],[1,0]]
      for(const [i,[x,z]] of rail.entries()){
        cyl(g,light,.012,.157,x,.077,s*z,7,'y')
        if(i)bar(g,light,.016,[rail[i-1][0],.154,s*rail[i-1][1]],[x,.154,s*z],7)
      }
      for(const x of [-.77,.411]){
        cyl(g,iron,.015,.15,x,-.018,s*.584,8,'y')
        trim(g,rubber,.101,.039,x,-.098,s*.591,18)
      }
      cyl(g,iron,.048,.036,.23,.56,s*.36,10,'y')
      bead(g,s===1?rust:teal,.041,.23,.59,s*.36,10)
    }
    for(const [y,r,h,m] of [[.56,.142,.046,iron],[.665,.104,.17,rust],[.732,.106,.041,enamel],[.791,.125,.081,rubber]])
      cyl(g,m,r,h,-.56,y,0,18,'y')
    cyl(g,dark,.021,.38,.077,.73,0,9,'y')
    cyl(g,light,.018,.41,.077,.851,0,8)
    bead(g,gold,.043,.077,.939,0,10)
    box(g,iron,.228,.042,.35,.593,.03,0)
    for(let i=-2;i<=2;i++)box(g,wood,.19,.03,.048,.593,.06,i*.061)
    // Life ring with four bands on the cabin roof.
    trim(g,rust,.141,.038,-.222,.579,.19,24).rotation.x=PI/2
    for(const s of [-1,1]){
      cyl(g,enamel,.039,.056,-.222+s*.141,.579,.19,10)
      cyl(g,enamel,.039,.056,-.222,.579,.19+s*.141,10,'x')
    }
  })
}
