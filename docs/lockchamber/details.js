import {T,group,box,bar} from '../lib/forms.js'
import {cyl,trim,paint,brass,dark,light,steel,teal} from '../gears/parts.js'

const {PI,sin,cos,exp,abs,max,min}=Math
const rubber=paint(0x142333,.1,.83),iron=paint(0x365060,.48,.52)
const stone=paint(0x829499,.03,.87),cap=paint(0xc3c6ba,.03,.8)
const rust=paint(0xdf4720,.25,.55),gold=paint(0xffbc30,.27,.46)
const enamel=paint(0xfff2cc,.16,.52)
const pane=paint(0x144767,.44,.19),shine=paint(0x79bcc9,.23,.26)

// Tileable aggregate at several scales. A fixed seed keeps paused views
// identical across reloads. The same height field breaks up specular light.
const tileSize=256
let grain
function concrete(){
  const size=tileSize,data=new Uint8Array(size*size*4)
  let seed=113
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  const heights=new Float32Array(size*size)
  for(const [n,gain] of [[4,52],[16,43],[64,42]]){
    const grid=Float32Array.from({length:n*n},()=>gain*(random()-.5))
    for(let y=0;y<size;y++){
      const v=y*n/size,j=Math.floor(v),row=j*n,nextRow=((j+1)%n)*n
      for(let x=0;x<size;x++){
        const u=x*n/size,i=Math.floor(u),next=(i+1)%n
        const a=grid[row+i]*(1-u+i)+grid[row+next]*(u-i)
        const b=grid[nextRow+i]*(1-u+i)+grid[nextRow+next]*(u-i)
        heights[y*size+x]+=a*(1-v+j)+b*(v-j)
      }
    }
  }
  // The finest grid already matches the texels. Preserve the seed sequence
  // and float rounding without allocating or interpolating another grid.
  for(let i=0;i<heights.length;i++)heights[i]+=Math.fround(78*(random()-.5))
  for(let i=0;i<heights.length;i++){
    const value=min(255,max(56,196+heights[i]-(random()<.035?102:0)))
    const offset=4*i
    data[offset]=data[offset+1]=data[offset+2]=value
    data[offset+3]=255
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
        else uv.push(.5/tileSize,.5/tileSize)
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
  const mesh=new T.Mesh(geo,mat)
  if(masonry){
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    // Only WebGL samples the concrete texture. The CPU renderer uses vertex colors.
    mesh.onBeforeRender=()=>{
      if(mat.map)return
      grain??=concrete()
      mat.map=mat.bumpMap=grain
    }
    mat.bumpScale=.004
  }
  mat.userData.literalRGB=true
  parent.add(mesh)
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
export function surface(block,i,x0,x1,back,gateLight){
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
    const hull=max(0,Math.hypot(max(0,abs(x+.08)-.56),z)-.54)
    const angle=z*43+1.8*sin(x*10+z*5)+x*3
    const cross=z*27-x*9+.8*sin(x*16+z*7)
    const k=j*5
    waves[k]=sin(angle)
    waves[k+1]=cos(angle)
    waves[k+2]=sin(cross)
    waves[k+3]=cos(cross)
    waves[k+4]=(.84+.11*cos(x*3+z*6))*(1-.65*exp(-shore*4))*
      (1-.82*exp(-hull*4))
  }
  geo.setAttribute('color',colors)
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.23,metalness:.18})
  mat.userData.literalRGB=true
  const sheet=new T.Mesh(geo,mat)
  sheet.name='ripples'
  block.add(sheet)
  // The gate shadow stays in place while water rises and falls.
  const lighting=new Float64Array(p.count)
  return (t,relight)=>{
    if(relight)for(let j=0;j<p.count;j++)
      lighting[j]=waves[j*5+4]*gateLight(p.getX(j),p.getZ(j))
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
      const light=lighting[j]
      const foam=max(0,wave-1.24)**2*light
      const value=(1+.15*wave)*light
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
    box(g,steel,1.13,.019,.874,-.21,.536,0)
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
    }
    for(const [y,r,h,m] of [[.56,.142,.046,iron],[.665,.104,.17,rust],[.732,.106,.041,enamel],[.791,.125,.081,rubber]])
      cyl(g,m,r,h,-.56,y,0,18,'y')
  })
}

// A glazed observation wall. Keep the frame narrow enough to see the
// lowest waterline, and put the rulers beside the two gate pivots.
export function windowWall(parent,span,high,low){
  const z=1.35,gauge=span-.24,mid=(high+low)/2
  fittings(parent,g=>{
    box(g,rubber,8.84,.22,.25,0,-1.18,z)
    box(g,iron,8.81,.066,.25,0,-1.034,z)
    for(const s of [-1,1]){
      for(const x of [s*span,s*4.37]){
        box(g,iron,.078,2.22,.112,x,.035,z)
        box(g,steel,.032,2.18,.024,x,.035,z+.06)
        box(g,gold,.12,.046,.13,x,1.135,z)
      }
      const x=s*gauge
      box(g,iron,.13,1.83,.022,x,mid,z+.045)
      for(let i=-5;i<=5;i++)box(g,i%5?light:gold,i%5?.065:.125,.029,.015,x,mid+i*(high-low)/10,z+.065)
    }
  })
  const glass=new T.MeshStandardMaterial({
    color:0x96e2f2,transparent:true,opacity:.12,roughness:.24,depthWrite:false
  })
  const panel=box(parent,glass,8.74,2.1,.035,0,.03,z)
  panel.name='glass'
  // Allow direct selection of the hull and water behind the pane.
  panel.raycast=()=>{}

  // The two rulers compare the chamber against different fixed pools.
  // Keep the ticks visible as each difference shrinks to zero.
  const amber=new T.MeshBasicMaterial({color:0xffcc48})
  const gaps=[high,low].map((level,i)=>{
    const mark=box(parent,amber,.088,1,.012,i?gauge:-gauge,0,z+.083)
    mark.name='levelGap'
    return (show,y)=>{
      const height=Math.abs(level-y)
      mark.visible=show&&height>1e-6
      mark.position.y=(level+y)/2
      mark.scale.y=height
    }
  })
  return (show,y)=>{for(const update of gaps)update(show,y)}
}

// In the side cutaway the two brackets meet at the keel. Only the
// clearance changes as the boat follows the surface.
export function draftGuide(parent,floorY){
  const marks=group(parent,null,-1.41,0,1.34)
  marks.name='draftGuide'
  const white=new T.MeshBasicMaterial({color:0xfff7e6})
  const amber=new T.MeshBasicMaterial({color:0xffc342})
  const draft=box(marks,white,.036,1,.014,0,0,0)
  const clearance=box(marks,amber,.036,1,.014,0,0,0)
  const top=box(marks,white,.25,.029,.016,.04,0,0)
  const seam=box(marks,white,.62,.029,.018,.225,0,0)
  box(marks,amber,.25,.029,.016,.04,floorY,0)
  draft.name='draft'
  clearance.name='clearance'
  return (show,level,bottom)=>{
    marks.visible=show
    if(!show)return
    top.position.y=level
    seam.position.y=bottom
    draft.position.y=(level+bottom)/2
    draft.scale.y=level-bottom
    clearance.position.y=(bottom+floorY)/2
    clearance.scale.y=bottom-floorY
  }
}
