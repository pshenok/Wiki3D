import {T,group,box,bar,bead} from '../lib/forms.js'
import {cyl,trim,paint,brass,dark,light,steel,teal} from '../gears/parts.js'

const {PI,sin,cos,exp,abs,max,min}=Math
const rubber=paint(0x142333,.1,.83),iron=paint(0x365060,.48,.52)
const stone=paint(0x829499,.03,.87),cap=paint(0xc3c6ba,.03,.8)
const rust=paint(0xdf4720,.25,.55),gold=paint(0xffbc30,.27,.46)
const enamel=paint(0xfff2cc,.16,.52),wood=paint(0xb97440,.07,.79)
const pane=paint(0x144767,.44,.19),shine=paint(0x79bcc9,.23,.26)

// Tileable aggregate at several scales. A fixed seed keeps paused views
// identical across reloads. The same height field breaks up specular light.
function concrete(){
  const size=256,data=new Uint8Array(size*size*4)
  let seed=113
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  const heights=new Float32Array(size*size)
  for(const [n,gain] of [[4,52],[16,43],[64,42],[256,78]]){
    const grid=Float32Array.from({length:n*n},()=>gain*(random()-.5))
    const at=(x,y)=>grid[(y%n)*n+x%n]
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const u=x*n/size,v=y*n/size,i=Math.floor(u),j=Math.floor(v)
      const a=at(i,j)*(1-u+i)+at(i+1,j)*(u-i)
      const b=at(i,j+1)*(1-u+i)+at(i+1,j+1)*(u-i)
      heights[y*size+x]+=a*(1-v+j)+b*(v-j)
    }
  }
  for(let i=0;i<heights.length;i++){
    const value=min(255,max(56,196+heights[i]-(random()<.035?102:0)))
    data.set([value,value,value,255],4*i)
  }
  // Smooth fittings sample a single white texel.
  data.fill(255,0,4)
  const map=new T.DataTexture(data,size,size)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.generateMipmaps=true
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.needsUpdate=true
  return map
}
const grain=concrete()

// Batch rigid fittings in their parent's coordinates. Keep the movable
// parts separate so that both renderers and the picker share the same mesh.
function fittings(parent,build,masonry=false){
  const parts=new T.Group()
  build(parts)
  parts.updateMatrixWorld(true)
  const positions=[],normals=[],colors=[],indices=[],uv=[]
  const v=new T.Vector3(),n=new T.Matrix3()
  parts.traverse(o=>{
    if(!o.isMesh)return
    const {position,normal}=o.geometry.attributes
    const rough=masonry&&[stone,cap,steel,teal].includes(o.material)
    const offset=positions.length/3
    n.getNormalMatrix(o.matrixWorld)
    const {r,g,b}=o.material.color
    for(let i=0;i<position.count;i++){
      v.fromBufferAttribute(position,i).applyMatrix4(o.matrixWorld)
      positions.push(v.x,v.y,v.z)
      const {x,y,z}=v
      v.fromBufferAttribute(normal,i).applyNormalMatrix(n)
      normals.push(v.x,v.y,v.z)
      if(masonry){
        if(rough)uv.push(abs(v.x)>.9?z:x,abs(v.y)>.9?z:y)
        else uv.push(.5/grain.image.width,.5/grain.image.height)
      }
      // Darker water-stained masonry and shadow under the coping.
      const wet=rough?min(1,max(0,(.82-y)*1.5)):0
      const shade=rough&&y>1&&y<1.1?.62:1
      colors.push(r*shade*(1-.61*wet),g*shade*(1-.49*wet),b*shade*(1-.52*wet))
    }
    const index=o.geometry.index
    for(let i=0;i<(index?.count??position.count);i++)indices.push(offset+(index?index.getX(i):i))
  })
  const geo=new T.BufferGeometry()
  for(const [key,data] of Object.entries({position:positions,normal:normals,color:colors}))
    geo.setAttribute(key,new T.Float32BufferAttribute(data,3))
  geo.setIndex(indices)
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.16})
  if(masonry){
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    mat.map=mat.bumpMap=grain
    mat.bumpScale=.004
  }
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
    // Both pairs fold toward negative X. Keep the wall fittings on
    // the opposite side of each hinge, clear of the folded leaves.
    for(const x of [-3.61,-1.21,2.41,3.61]){
      box(g,rubber,.125,2.12,.078,x,.014,s*1.266)
      for(let i=0;i<3;i++)box(g,gold,.128,.102,.082,x,.52+i*.21,s*1.266)
    }
    for(const x of [-1.64,2.84]){
      for(const dx of [-.13,.13]){
        cyl(g,gold,.021,2.24,x+dx,.03,s*1.21,8,'y')
        for(const y of [-1,.03,1.11])cyl(g,iron,.027,.112,x+dx,y,s*1.252,8)
      }
      for(let i=0;i<11;i++)cyl(g,brass,.018,.26,x,-.94+i*.2,s*1.21,8,'x')
    }
    for(const x of [-.64,.64]){
      box(g,iron,.14,1.91,.038,x,.025,s*1.28)
      for(let i=-5;i<=5;i++)box(g,i%2?light:gold,i%2?.064:.117,.033,.022,x,.021+i*.1484,s*1.253)
    }
  },true)
}

export function gateDetails(parent,d){
  fittings(parent,g=>{
    for(const side of [-1,1]){
      for(let i=0;i<4;i++){
        const y=-.942+i*.471
        bar(g,iron,.034,[.055,y+.033,side*.063],[d-.055,y+.438,side*.063],7)
      }
      for(const x of [.08,d-.077]){
        box(g,iron,.065,2.21,.035,x,0,side*.07)
        for(const y of [-.942,-.472,0,.472,.942])
          cyl(g,steel,.023,.023,x,y,side*.092,6)
      }
    }
    for(let i=0;i<6;i++)box(g,rubber,.084,.012,.127,.12+i*.21,1.186,0)
    for(const y of [-.94,0,.94])cyl(g,brass,.081,.144,0,y,0,14,'y')
    cyl(g,iron,.098,.046,0,1.217,0,16,'y')
    cyl(g,brass,.088,.058,0,1.261,0,16,'y')
    cyl(g,dark,.049,.028,0,1.301,0,6,'y')
  })
}

// The water grid follows the exact V profile of the pool below it.
// A fixed pattern of short waves and contact shading avoids texture downloads.
export function surface(block,i,x0,x1,back){
  const nx=i===1?88:48,nz=56
  const geo=new T.PlaneGeometry(1,1,nx,nz)
  geo.rotateX(-PI/2)
  const {position:p,normal}=geo.attributes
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
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.23,metalness:.18})
  mat.userData.literalRGB=true
  const sheet=new T.Mesh(geo,mat)
  sheet.name='ripples'
  block.add(sheet)
  return t=>{
    // Step advances just past a boundary. Keep the first frame identical on replay.
    const phase=t%12
    const a=phase<1e-6?0:PI*phase/6
    const c=cos(3*a),s=sin(3*a),u=cos(5*a),v=sin(5*a)
    for(let j=0,k=0;j<p.count;j++,k+=5){
      const wave=waves[k]*c+waves[k+1]*s+.65*(waves[k+2]*u-waves[k+3]*v)
      // Tilt the surface normals without moving the measured waterline.
      // Compensate for the pool's height scale in the normal matrix.
      const slope=waves[k+1]*c-waves[k]*s
      const chop=waves[k+3]*u+waves[k+2]*v
      normal.setXYZ(j,.035*slope-.041*chop,block.scale.y,.093*slope+.062*chop)
      const foam=max(0,wave-1.24)**2*waves[k+4]
      const value=(1+.15*wave)*waves[k+4]
      colors.setXYZ(j,.006*value+.69*foam,.221*value+.65*foam,.304*value+.74*foam)
    }
    normal.needsUpdate=true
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
