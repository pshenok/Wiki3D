// Orthographic CPU path for the engine and molecule exhibits.
// Reads Three.js BufferGeometry directly, sharing transforms and hit testing
// with the WebGL path. No workers, external assets or browser extensions.
const {min,max,sqrt,ceil,floor,abs} = Math
const clamp = x => x <= 0 ? 0 : x >= 1 ? 1 : x
const pow4 = x => x*x*x*x
const tone = x => x < 218 ? x : 255 - 1369/(x-181)
const srgb = x => x <= .0031308 ? 12.92*x : 1.055*x**(1/2.4)-.055

// Map positions to canvas sample centres, and shade smooth vertex normals
// in camera space. The two softboxes and strip light follow the viewer.
function shade(mesh, m, w, h, light, out) {
  const {position,normal,color} = mesh.geometry.attributes
  const pos=position.array, nor=normal.array, mat=mesh.material
  const ao=mat.vertexColors && color ? color.array : null
  const n=mesh.normalMatrix.elements
  const p=mesh.modelViewMatrix.elements
  const sx=w*.5, sy=-h*.5
  const ox=(w-1)*.5+sx*m[12], oy=(h-1)*.5+sy*m[13]
  const base=mat.color
  const r=srgb(base.r)*255, g=srgb(base.g)*255, b=srgb(base.b)*255
  const basic=mat.isMeshBasicMaterial
  const luminous=basic && mat.transparent && mesh.geometry.type==="SphereGeometry"
  const emissive=mat.emissive
  const ev=(mat.emissiveIntensity||0)*92
  const er=emissive?ev*srgb(emissive.r):0
  const eg=emissive?ev*srgb(emissive.g):0
  const eb=emissive?ev*srgb(emissive.b):0
  const steel=mat.metalness||0
  const polish=1-(mat.roughness||0)
  const lx=light.x,ly=light.y,lz=light.z,power=light.power
  const tx=m[0]*sx,ty=m[4]*sx,tz=m[8]*sx
  const ux=m[1]*sy,uy=m[5]*sy,uz=m[9]*sy
  for(let i=0,d=0;i<pos.length;i+=3,d+=6){
    const X=pos[i],Y=pos[i+1],Z=pos[i+2]
    out[d]=ox+tx*X+ty*Y+tz*Z
    out[d+1]=oy+ux*X+uy*Y+uz*Z
    const depth=p[2]*X+p[6]*Y+p[10]*Z+p[14]
    out[d+2]=depth
    if(basic && !luminous){
      if(ao&&mat.userData.literalRGB){
        out[d+3]=srgb(base.r*ao[i])*255
        out[d+4]=srgb(base.g*ao[i+1])*255
        out[d+5]=srgb(base.b*ao[i+2])*255
      }else{
        out[d+3]=r;out[d+4]=g;out[d+5]=b
      }
      continue
    }
    const u=nor[i],v=nor[i+1],s=nor[i+2]
    let x=n[0]*u+n[3]*v+n[6]*s
    let y=n[1]*u+n[4]*v+n[7]*s
    let z=n[2]*u+n[5]*v+n[8]*s
    const k=(z<0?-1:1)/sqrt(x*x+y*y+z*z+1e-16)
    x*=k;y*=k;z*=k
    if(luminous){
      // The pair of nested flame ellipsoids fades towards its edges.
      const path=z*z
      out[d+3]=r*(.94+.4*path)
      out[d+4]=g*(.36+.91*path)
      out[d+5]=b*(.2+.89*path)
      continue
    }
    const rgb=ao&&mat.userData.literalRGB
    const ambient=ao&&!rgb?sqrt(ao[i]):1
    const key=clamp(-.442*x+.691*y+.572*z)
    const bounce=clamp(.913*x-.24*y+.32*z)
    const rim=pow4(1-z)
    const edge=pow4(clamp(.806*x+.403*y+.433*z))
    const soft=pow4(clamp(-.372*x+.524*y+.766*z))
    const spec=pow4(soft)
    const glint=pow4(spec)
    const band=pow4(clamp(1-3.25*abs(.89*x+.23*y+.394*z)))
    const specular=polish*(spec*49+glint*157+pow4(edge)*93+steel*band*135)
    const diffuse=.43+.62*key+.155*bounce+.087*y+.07*rim
    let heat=0
    if(power){
      const dx=lx-(p[0]*X+p[4]*Y+p[8]*Z+p[12])
      const dy=ly-(p[1]*X+p[5]*Y+p[9]*Z+p[13])
      const dz=lz-depth
      const d2=dx*dx+dy*dy+dz*dz
      heat=power*max(0,x*dx+y*dy+z*dz+.17)/(.22+d2*d2)
    }
    const cool=ambient*(rim*37+edge*32+steel*edge*38)
    out[d+3]=tone(((rgb?r*srgb(ao[i]):r)*diffuse+specular+heat*35)*ambient+.59*cool+er)
    out[d+4]=tone(((rgb?g*srgb(ao[i+1]):g)*diffuse+specular+heat*16)*ambient+.8*cool+eg)
    out[d+5]=tone(((rgb?b*srgb(ao[i+2]):b)*diffuse+specular+heat*4)*ambient+cool+eb)
  }
}

// Increment barycentric coordinates along a scanline. Camera-space z grows
// towards the viewer, so the largest value owns an opaque pixel.
function raster(index, start, end, v, side, opacity, depth, rgba, w, h) {
  for(let i=start;i+2<end;i+=3){
    const a=index?6*index[i]:6*i
    const b=index?6*index[i+1]:a+6
    const c=index?6*index[i+2]:a+12
    const x=v[a],y=v[a+1],bx=v[b],by=v[b+1],cx=v[c],cy=v[c+1]
    const dx=bx-x,dy=by-y,ex=cx-x,ey=cy-y
    const area=dy*ex-dx*ey
    if(abs(area)<1e-8 || (side===0 && area<0) || (side===1 && area>0))continue
    const x0=max(0,ceil(min(x,bx,cx))), x1=min(w-1,floor(max(x,bx,cx)))
    if(x0>x1)continue
    const y0=max(0,ceil(min(y,by,cy))), y1=min(h-1,floor(max(y,by,cy)))
    if(y0>y1)continue
    const inv=1/area, du=-ey*inv, dv=dy*inv
    // Long, thin triangles in turned parts can cover a large rectangular
    // bounding box. Intersect their half-planes once per scanline.
    const clip=x1-x0>12
    const duInv=du?1/du:0, dvInv=dv?1/dv:0, dsInv=(du+dv)?1/(du+dv):0
    const z=v[a+2],dz=v[b+2]-z,ez=v[c+2]-z
    for(let row=y0;row<=y1;row++){
      let u=((row-y)*ex-(x0-x)*ey)*inv
      let t=((x0-x)*dy-(row-y)*dx)*inv
      let low=0, high=x1-x0
      if(clip){
        const left=-u*duInv,right=-t*dvInv,third=(1-u-t)*dsInv
        if(du>0)low=max(low,left)
        else if(du<0)high=min(high,left)
        if(dv>0)low=max(low,right)
        else if(dv<0)high=min(high,right)
        if(dsInv<0)low=max(low,third)
        else if(dsInv>0)high=min(high,third)
        low=floor(low);high=ceil(high)
        if(high<low)continue
        u+=du*low;t+=dv*low
      }
      for(let k=row*w+x0+low,end=row*w+x0+high;k<=end;k++,u+=du,t+=dv){
        if(u<0 || t<0 || u+t>1)continue
        const d=z+u*dz+t*ez
        if(d<=depth[k])continue
        const tail=1-u-t,j=k*4
        const r=tail*v[a+3]+u*v[b+3]+t*v[c+3]
        const g=tail*v[a+4]+u*v[b+4]+t*v[c+4]
        const blue=tail*v[a+5]+u*v[b+5]+t*v[c+5]
        if(opacity===1){
          depth[k]=d
          rgba[j]=r;rgba[j+1]=g;rgba[j+2]=blue;rgba[j+3]=255
        }else{
          // ImageData stores straight (unpremultiplied) colours.
          const behind=(1-opacity)*rgba[j+3]/255, alpha=opacity+behind
          rgba[j]=(r*opacity+rgba[j]*behind)/alpha
          rgba[j+1]=(g*opacity+rgba[j+1]*behind)/alpha
          rgba[j+2]=(blue*opacity+rgba[j+2]*behind)/alpha
          rgba[j+3]=255*alpha
        }
      }
    }
  }
}

// Give silhouette corners partial coverage without supersampling the
// entire frame. Read the depth buffer as an immutable coverage mask.
function soften(rgba,depth,w,h){
  for(let k=w,end=w*(h-1);k<end;k++){
    if(depth[k]===-Infinity)continue
    const west=depth[k-1]===-Infinity, east=depth[k+1]===-Infinity
    const up=depth[k-w]===-Infinity, down=depth[k+w]===-Infinity
    if(!(west||east||up||down))continue
    const x=k%w
    if(!x||x===w-1)continue
    const a=k*4
    if((west||east) && (up||down))rgba[a+3]=201
    else rgba[a+3]=239
    if(west)fringe(rgba,a,a-4)
    if(east)fringe(rgba,a,a+4)
    if(up)fringe(rgba,a,a-w*4)
    if(down)fringe(rgba,a,a+w*4)
  }
}
function fringe(rgba,i,j){
  if(!rgba[j+3]){
    rgba[j]=rgba[i];rgba[j+1]=rgba[i+1];rgba[j+2]=rgba[i+2];rgba[j+3]=16
  }else if(rgba[j+3]===16)rgba[j+3]=54
}
// Closed solids need only their front faces. For merged section meshes,
// conservatively retain both sides if the oriented triangle areas do not
// cancel (e.g. a half-pipe or the cut face of a cylinder).
const surfaceCache=new WeakMap()
function faces(g,side){
  if(side!==2)return side
  if(surfaceCache.has(g))return surfaceCache.get(g)
  const index=g.index?.array
  const {position}=g.attributes,p=position.array
  const count=index?.length??position.count
  let x=0,y=0,z=0,size=0
  for(let i=0;i<count;i+=3){
    const a=index?3*index[i]:3*i
    const b=index?3*index[i+1]:a+3
    const c=index?3*index[i+2]:a+6
    const u=p[b]-p[a],v=p[b+1]-p[a+1],w=p[b+2]-p[a+2]
    const j=p[c]-p[a],k=p[c+1]-p[a+1],l=p[c+2]-p[a+2]
    const dx=v*l-w*k,dy=w*j-u*l,dz=u*k-v*j
    x+=dx;y+=dy;z+=dz;size+=abs(dx)+abs(dy)+abs(dz)
  }
  const mode=abs(x)+abs(y)+abs(z)>size*.00001?2:0
  surfaceCache.set(g,mode)
  return mode
}
function outside(g,m){
  if(!g.boundingSphere)g.computeBoundingSphere()
  const {center:{x,y,z},radius}=g.boundingSphere
  for(let i=0;i<2;i++){
    const a=m[i],b=m[i+4],c=m[i+8]
    if(abs(x*a+y*b+z*c+m[i+12])>1+radius*sqrt(a*a+b*b+c*c))return true
  }
  return false
}

export function software(canvas,scene,camera){
  const ctx=canvas.getContext('2d',{alpha:true})
  let w=0,h=0,frame,depth,scratch=new Float32Array(0)
  let product, light
  const opaque=[], clear=[]
  function setSize(width,height){
    width=max(1,width|0);height=max(1,height|0)
    if(w===width&&h===height)return
    canvas.width=w=width;canvas.height=h=height
    frame=ctx.createImageData(w,h)
    depth=new Float32Array(w*h)
  }
  function render(world=scene,view=camera){
    if(!frame)setSize(canvas.width,canvas.height)
    if(!product){
      product=view.projectionMatrix.clone()
      light=view.position.clone()
    }
    frame.data.fill(0);depth.fill(-Infinity)
    opaque.length=clear.length=0
    light.power=0
    world.traverseVisible(o=>{
      if(o.isPointLight && o.intensity>0){
        light.setFromMatrixPosition(o.matrixWorld).applyMatrix4(view.matrixWorldInverse)
        light.power=o.intensity
      }
      if(!o.isMesh || !o.geometry.attributes.normal || !o.material.color ||
         !o.material.visible || o.material.opacity<=0)return
      o.modelViewMatrix.multiplyMatrices(view.matrixWorldInverse,o.matrixWorld)
      const list=o.material.transparent?clear:opaque
      list.push(o)
    })
    clear.sort((a,b)=>a.modelViewMatrix.elements[14]-b.modelViewMatrix.elements[14])
    for(const list of [opaque,clear])for(const mesh of list){
      const g=mesh.geometry, mat=mesh.material
      const m=product.multiplyMatrices(view.projectionMatrix,mesh.modelViewMatrix).elements
      if(outside(g,m))continue
      mesh.normalMatrix.getNormalMatrix(mesh.modelViewMatrix)
      const count=g.attributes.position.count
      if(scratch.length<6*count)scratch=new Float32Array(6*count)
      shade(mesh,m,w,h,light,scratch)
      // Match the subset of triangles revealed by Three.js setDrawRange.
      const {start,count:limit}=g.drawRange
      const end=min(g.index?.count??count,start+limit)
      raster(g.index?.array,max(0,start),end,scratch,faces(g,mat.side),
        mat.transparent?clamp(mat.opacity):1,depth,frame.data,w,h)
    }
    soften(frame.data,depth,w,h)
    ctx.putImageData(frame,0,0)
  }
  return {render,setSize}
}
