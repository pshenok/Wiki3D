import {tissue,grainVolume,grainStrength} from './anatomy-light.js'
// Orthographic software fallback for devices where WebGL is unavailable.
// Project into a reusable buffer, then interpolate premultiplied vertex colours.
const sat = x => x < 0 ? 0 : x > 1 ? 1 : x
function step(lo, hi, x) {
  const t = sat((x-lo)/(hi-lo))
  return t*t*(3-2*t)
}
const pow4 = x => x*x*x*x
function tone(value){
  if(value<=.81)return value
  const excess=value-.81
  return .81+.19*excess/(.19+excess)
}
function project(item, view, w, h, dst, depthOnly=false) {
  const v = item.vertices, m = view.rot, o = view.center
  const sx = w*.5*view.extent[0], sy = -h*.5*view.extent[1]
  const type=tissue(item),bone=type===1
  const depthBias=type===5?.0009:item.depthBias??0
  const kind = item.style[0], col = parseInt(item.style[1],16), opacity = item.style[2]
  const red = (col>>>16)/255, green = ((col>>8)&255)/255, blue = (col&255)/255
  const capsule=type===8||type===9
  const renalSurface=type===9&&opacity===1&&item.style[1]===item.styles?.organs?.[1]
  const hover = item.hover || 0, pulse = item.pulse || 0
  const lobeFill=type===3&&!item.cutaway&&opacity>=.9&&item.name?.startsWith('lobe')
    ? .12-.075*red : 0
  const stretch=item.stretch, wide=stretch?.[0]??1, tall=stretch?.[1]??1
  const myocardium=type===7&&kind===1&&opacity===1&&!item.cutaway&&
    (item.style[1]===item.styles?.heart?.[1]||item.style[1]===item.styles?.organs?.[1])
  const ox = o[0]+pulse*.024, oy = o[1]+pulse*1.306-(stretch?.[2]??0), oz = o[2]+pulse*.03
  // Match the WebGL ivory mix once per skull layer. Keep the original
  // colors for hover highlights and explicitly painted landmarks.
  const ivory=bone&&item.cutaway&&!item.paintedBone&&(item.key==='skull'||item.key==='mandible')
  const brain=type===4&&kind===1&&opacity===1&&item.style[1]===item.styles?.organs?.[1]
  const baseRed=brain?red+.34*(.94-red):ivory?red+.42*(.94-red):red
  const baseGreen=brain?green+.34*(.69-green):ivory?green+.42*(.88-green):green
  const baseBlue=brain?blue+.34*(.57-blue):ivory?blue+.42*(.75-blue):blue
  for (let i=0; i<v.length; i+=7) {
    const px=v[i], py=v[i+1], pz=v[i+2]
    const x=px*(wide+pulse)-ox, y=py*(tall+pulse)-oy, z=pz*(wide+pulse)-oz
    const depth=x*m[6]+y*m[7]+z*m[8]
    dst[i]   = (w-1)*.5 + (x*m[0]+y*m[1]+z*m[2])*sx
    dst[i+1] = (h-1)*.5 + (x*m[3]+y*m[4]+z*m[5])*sy
    dst[i+2] = depth+depthBias
    if(depthOnly)continue
    let u=v[i+3], t=v[i+4], s=v[i+5]
    const ao=v[i+6]
    if(stretch&&tall!==1){
      t*=wide/tall
      const length=Math.sqrt(u*u+t*t+s*s)||1
      u/=length;t/=length;s/=length
    }
    const nx=m[0]*u+m[1]*t+m[2]*s, ny=m[3]*u+m[4]*t+m[5]*s, nz=m[6]*u+m[7]*t+m[8]*s
    const L=-.494*nx+.723*ny+.485*nz, f=1-Math.abs(nz), rim=f*f
    const side=sat(.882*nx+.195*ny-.427*nz)
    const spec=pow4(sat(-.436*nx+.515*ny+.737*nz))
    const glint=pow4(sat(.781*nx+.39*ny+.488*nz))
    const peak=pow4(spec), gleam=pow4(glint)
    let a=opacity, r=baseRed, g=baseGreen, b=baseBlue
    if(brain){
      // Match the wrapped light and cooler lower fill of the WebGL
      // brain material. Use vertex occlusion for the grooves between folds.
      const wrap=sat((L+.36)/1.36),lower=sat(.912*nx-.355*ny+.203*nz)
      const bounce=sat(.75-L),shadow=.21+.79*ao*(1.08-.08*ao)
      const shine=.71*(.155*peak+.33*pow4(peak)*peak*peak+.12*gleam*gleam*gleam)
      const edge=side*side
      r*=1.04*wrap+.21+.16*lower+.128*bounce
      g*=.954*wrap+.24+.21*lower+.029*bounce
      b*=.87*wrap+.31+.27*lower+.017*bounce
      r=tone(r*(.48+.52*shadow)+(shine+.29*edge+.09*rim)*shadow)
      g=tone(g*(.125+.875*shadow)+(.92*shine+.42*edge+.13*rim)*shadow)
      b=tone(b*(.095+.905*shadow)+(.83*shine+.56*edge+.16*rim)*shadow)
    } else if (kind===8) {
      const face=step(-.02,.055,pz)*(1-step(1.59,1.643,py))
      const shine=peak+.65*gleam, light=sat(.18+L), shadow=.35+.65*ao
      r=(.04+.21*light+.20*shine+.27*rim+.32*side)*shadow
      g=(.17+.46*light+.26*shine+.53*rim+.40*side)*shadow
      b=(.31+.59*light+.33*shine+.61*rim+.45*side)*shadow
      a*=.038+rim*.64+.18*shine+face*.49
    } else if (kind===4) {
      const face=step(1.46,1.56,py)*(1-step(1.58,1.66,py))*step(-.04,.06,pz)
      const light=sat(.7*L+.2), edge=rim*f, shadow=.27+.73*ao
      r=(.048+.18*light+.50*edge+.34*gleam)*shadow+.15*side
      g=(.28+.42*light+.41*edge+.42*gleam)*shadow+.28*side
      b=(.57+.46*light+.17*edge+.60*gleam)*shadow+.31*side
      a*=(1-step(1.48,1.54,py))*sat(.9+1.3*depth)*(.085+.91*rim+.25*peak+.21*gleam*glint+face*(.36+.19*sat(L)))
    } else if (kind===5) {
      const light=.48*sat(L)+.43*rim
      r*=.38+light; g*=.64+light; b*=.88+light
      a*=(.065+.47*rim+.18*spec*spec*spec)*ao
    } else if (kind===2) {
      const face=step(1.48,1.57,py)*(1-step(1.59,1.63,py))
      const light=.6+.7*sat(L+.3), shine=.30*spec*spec*spec
      r=r*(.55*light+.28*rim)+shine
      g=g*(.68*light+.28*rim)+shine
      b=b*(.87*light+.28*rim)+shine
      a*=(.075+.33*rim+.13*sat(L)+.11*face)*(.55+.45*ao)
    } else if (myocardium) {
      // Match the heart shader's wrapped light. Preserve the gold
      // coronary branches by keeping the underlying reds below clipping.
      const wrap=sat((L+.36)/1.36),lower=sat(.912*nx-.355*ny+.203*nz)
      const bounce=sat(.75-L),shadow=.21+.79*ao*(1.08-.08*ao)
      const shine=.155*peak+.33*pow4(peak)*peak*peak+.12*gleam*gleam*gleam
      const edge=side*side
      r*=.88*(1.04*wrap+.21+.16*lower+.128*bounce)
      g*=.76*(.954*wrap+.24+.21*lower+.029*bounce)
      b*=.83*(.87*wrap+.31+.27*lower+.017*bounce)
      r=r*(.48+.52*shadow)+(shine+.29*edge+.09*rim)*shadow
      g=g*(.125+.875*shadow)+(.92*shine+.42*edge+.13*rim)*shadow
      b=b*(.095+.905*shadow)+(.83*shine+.56*edge+.16*rim)*shadow
      if(r>.81){
        const excess=r-.81
        r=.81+.19*excess/(.19+excess)
      }
    } else if (kind===3) {
      const d=.76+.24*step(-.08,.09,depth)
      const light=.46+.66*sat(L*.57+.45), shine=.13*spec*spec+.31*peak*peak*peak
      r=(r*light+shine+.18*rim)*d
      g=(g*light+.90*shine+.18*rim)*d
      b=(b*light+.85*shine+.18*rim)*d
    } else {
      const diffuse=sat(.57*L+.45), lower=sat(.912*nx-.355*ny+.203*nz)
      const light=.135+.89*diffuse+.11*lower+.14*rim
      const gloss=bone?.2:type===12?.46:type===11?.42:type===10?.48:type===3?.47:type===2||type===4?.68:1
      if(capsule){r*=.87;g*=.89;b*=.83}
      let shine=capsule?.82*(.22*spec*spec*spec+.21*pow4(peak)*peak+.15*gleam*glint*glint)
        :gloss*(.155*peak+.33*pow4(peak)*peak*peak+.12*gleam*gleam*gleam)
      if(type===9){
        const softbox=pow4(sat(-.41*nx+.22*ny+.885*nz))
        const high=pow4(softbox),broad=high*softbox
        shine+=.82*(.18*broad+.29*pow4(broad)*high*high)
      }
      const shadow=ao*(1.12-.12*ao), edge=side*side, back=sat(-L)
      r=(r*light+.060*diffuse+.070*back+shine+.21*edge+.12*rim)*(.37+.63*shadow)
      g=(g*light+.033*diffuse+.025*back+.79*shine+.28*edge+.13*rim)*(.19+.81*shadow)
      b=(b*light+.014*diffuse+.008*back+.67*shine+.40*edge+.16*rim)*(.25+.75*shadow)
      // Bring back the cool fill around the renal notch and the pale
      // reflection on the capsule. Keep the muted study colors intact.
      if(renalSurface){
        r+=.04*diffuse*shadow
        g+=(.018+.026*diffuse+.13*shine)*shadow
        b+=(.042+.16*shine)*shadow
        if(r>.81){
          const excess=r-.81
          r=.81+.19*excess/(.19+excess)
        }
      }
      if(type===5){r=light;g=light*.62;b=light*.33}
      if(type===4){g*=1.1;b*=1.08}
      if(type===12){
        const dome=pow4(sat(.38*nx+.04*ny+.924*nz)),band=pow4(dome)
        const sheen=(.15*band+.26*pow4(band)*band*band)*shadow
        const fill=pow4(sat(.24*nx-.84*ny+.49*nz)),bounce=fill*fill*shadow
        r=r*.95+sheen+.18*bounce+.04*shadow
        g=g*.83+.91*sheen+.095*bounce+.055*shadow
        b=b*.91+.87*sheen+.08*bounce+.064*shadow
        if(r>.81){
          const excess=r-.81
          r=.81+.19*excess/(.19+excess)
        }
      }
      if(type===11){
        const strip=pow4(sat(.36*nx+.28*ny+.89*nz)),band=pow4(strip)
        const sheen=(.17*band+.18*pow4(band))*shadow
        const fold=.70+.30*shadow
        // Keep shaded loops distinct without losing their warm fill.
        // Compress bright reds as in the WebGL material so adjacent
        // bends still show separate highlights.
        const fill=shadow*fold
        r=r*.93*fold+sheen+.078*diffuse*fill
        g=g*.86*fold+.93*sheen+(.03+.104*diffuse)*green*fill
        b=b*.94*fold+.91*sheen+(.05+.026*diffuse)*fill
        if(r>.81){
          const excess=r-.81
          r=.81+.19*excess/(.19+excess)
        }
      }
      if(type===10){
        const wall=pow4(sat(.29*nx+.27*ny+.918*nz))
        const band=pow4(wall),core=pow4(band)
        const sheen=(.11*band*wall+.29*core*core)*shadow
        const underside=pow4(sat(.08*nx-.94*ny+.33*nz))
        const bounce=underside*underside*underside*shadow
        // Keep the warm fill in the shadow of the inner bend. Roll off
        // the red channel like the WebGL shader before it clips to 255.
        r=r*.95+sheen+.155*bounce+.048*red*shadow
        g=g*.84+.94*sheen+.086*bounce+(.038+.103*diffuse)*green*shadow
        b=b*.87+.93*sheen+.079*bounce+(.121+.047*diffuse)*blue*shadow
        if(r>.81){
          const excess=r-.81
          r=.81+.19*excess/(.19+excess)
        }
      }
      if (kind===7) {
        const dx=(px-.017)*1.1, dy=(py-1.303)*1.4, dz=(pz-.055)*.65
        a*=.2+.8*step(.049,.110,Math.sqrt(dx*dx+dy*dy+dz*dz))
        r+=.13*f; g+=.01*f
      }
      // The darker lower lobes need fill where the lung curves away.
      // Soften the brightest reds as in WebGL, leaving overlays alone.
      if(lobeFill){
        r+=lobeFill*shadow
        g+=.058*shadow
        b+=.085*shadow
        if(r>.81){
          const excess=r-.81
          r=.81+.19*excess/(.19+excess)
        }
      }
      if (!bone&&(kind===1 || kind===7)) {
        r*=.98+.02*r; g*=.82+.18*g; b*=.85+.15*b
      }
    }
    if(kind===2||kind===4||kind===5){
      const dx=px/.156,dy=(py-1.295)/.207
      a*=1-.84*(1-step(.64,1.13,Math.sqrt(dx*dx+dy*dy)))*step(-.012,.053,pz)
    }
    if(hover===2){
      const edge=.045+.30*rim
      r=.75*r+.37*red+edge
      g=.75*g+.37*green+edge
      b=.75*b+.37*blue+edge
      a=Math.max(a,.72)
    }else if(hover){
      const light=.36+.62*Math.max(r,g,b)+.32*rim, hi=.68+.24*rim
      r+=(.09*light-r)*hi
      g+=(.94*light-g)*hi
      b+=(light-b)*hi
      a=Math.max(a,.70)
    }
    const alpha=255*sat(a)
    dst[i+3]=sat(r)*alpha
    dst[i+4]=sat(g)*alpha
    dst[i+5]=sat(b)*alpha
    dst[i+6]=alpha
  }
}

function triangles(idx,v,writeDepth,zbuf,pixels,w,h,left,top,clipLeft=0,shell=null) {
  for (let i=0; i<idx.length; i+=3) {
    const ia=idx[i]*7, ib=idx[i+1]*7, ic=idx[i+2]*7
    const ax=v[ia]-left, ay=v[ia+1]-top, bx=v[ib]-left, by=v[ib+1]-top
    const cx=v[ic]-left, cy=v[ic+1]-top
    const ux=bx-ax, uy=by-ay, vx=cx-ax, vy=cy-ay
    const area=uy*vx-ux*vy // Canvas y points down, so front faces wind clockwise.
    if (area<=1e-7) continue
    const x0=Math.max(clipLeft,Math.ceil(Math.min(ax,bx,cx))), x1=Math.min(w-1,Math.floor(Math.max(ax,bx,cx)))
    if (x1<x0) continue
    const y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))), y1=Math.min(h-1,Math.floor(Math.max(ay,by,cy)))
    if (y1<y0) continue
    const inv=1/area, db=-vy*inv, dc=uy*inv
    const az=v[ia+2], bz=v[ib+2]-az, cz=v[ic+2]-az
    for (let y=y0; y<=y1; y++) {
      let b=((y-ay)*vx-(x0-ax)*vy)*inv, c=((x0-ax)*uy-(y-ay)*ux)*inv
      for (let k=y*w+x0, end=y*w+x1; k<=end; k++,b+=db,c+=dc) {
        if (b<0 || c<0 || b+c>1) continue
        const z=az+b*bz+c*cz
        if (z<=zbuf[k]) continue
        if (writeDepth) zbuf[k]=z
        if (!pixels) continue
        if (shell) {
          if (Math.fround(z)!==shell[k]) continue
          shell[k]=-Infinity
        }
        const a=1-b-c, p=k*4
        const alpha=a*v[ia+6]+b*v[ib+6]+c*v[ic+6], behind=1-alpha/255
        pixels[p]  =a*v[ia+3]+b*v[ib+3]+c*v[ic+3]+behind*pixels[p]
        pixels[p+1]=a*v[ia+4]+b*v[ib+4]+c*v[ic+4]+behind*pixels[p+1]
        pixels[p+2]=a*v[ia+5]+b*v[ib+5]+c*v[ic+5]+behind*pixels[p+2]
        pixels[p+3]=alpha+behind*pixels[p+3]
      }
    }
  }
}

// Reject entire meshes before vertex lighting, e.g. legs in a chest close-up.
function visible(item,view,cache,region) {
  const v=item.vertices
  let bounds=cache.get(v)
  if (!bounds) {
    const lo=(item.min && item.max) ? item.min : [Infinity,Infinity,Infinity]
    const hi=(item.min && item.max) ? item.max : [-Infinity,-Infinity,-Infinity]
    if (!item.min || !item.max) {
      for (let i=0;i<v.length;i+=7) for (let j=0;j<3;j++) {
        lo[j]=Math.min(lo[j],v[i+j]); hi[j]=Math.max(hi[j],v[i+j])
      }
    }
    bounds=[(lo[0]+hi[0])*.5,(lo[1]+hi[1])*.5,(lo[2]+hi[2])*.5,
      (hi[0]-lo[0])*.5+.0001,(hi[1]-lo[1])*.5+.0001,(hi[2]-lo[2])*.5+.0001]
    cache.set(v,bounds)
  }
  const p=item.pulse||0, m=view.rot
  // Match project() before cropping a paused breath. Lung expansion
  // changes both the centre and the projected radius of each lobe.
  const wide=(item.stretch?.[0]??1)+p,tall=(item.stretch?.[1]??1)+p
  const x=bounds[0]*wide-view.center[0]-.024*p
  const y=bounds[1]*tall-view.center[1]-1.306*p+(item.stretch?.[2]??0)
  const z=bounds[2]*wide-view.center[2]-.03*p
  let left,right
  for (let i=0;i<2;i++) {
    const a=m[i*3], b=m[i*3+1], c=m[i*3+2]
    const radius=bounds[3]*Math.abs(a*wide)+bounds[4]*Math.abs(b*tall)+bounds[5]*Math.abs(c*wide)
    const center=(a*x+b*y+c*z)*(i?-1:1)
    // Smoothed display meshes can extend past the source bounds.
    const padded=radius+.001
    if (Math.abs(center)>1/view.extent[i]+padded) return false
    if(region){
      const scale=view.extent[i]*region.size[i]*.5,mid=region.size[i]*.5+center*scale
      const pad=padded*scale+6 // room for the 9-sample shadow radius at 2x
      const lo=Math.max(0,Math.floor(mid-pad)),hi=Math.min(region.size[i],Math.ceil(mid+pad))
      if(i===0){left=lo;right=hi}
      else{
        // Only include meshes that intersect the viewport on both axes.
        region.lo[0]=Math.min(region.lo[0],left)
        region.hi[0]=Math.max(region.hi[0],right)
        region.lo[1]=Math.min(region.lo[1],lo)
        region.hi[1]=Math.max(region.hi[1],hi)
      }
    }
  }
  return true
}

// Resolve four coverage samples while colours are still premultiplied.
// A vessel covering one sample keeps its colour at a quarter opacity.
function resolve(samples,image,region){
  const {width,data:pixels}=image
  const [left,top]=region.lo,[right,bottom]=region.hi
  const stride=(right-left)*8
  pixels.fill(0)
  for(let y=top,j=0;y<bottom;y++,j+=stride){
    let i=(y*width+left)*4
    for(let end=j+stride;j<end;j+=8,i+=4){
      const a=samples[j+3]+samples[j+7]+samples[j+stride+3]+samples[j+stride+7]
      if(!a)continue
      for(let c=j;c<j+3;c++){
        pixels[i+c-j]=(samples[c]+samples[c+4]+samples[c+stride]+samples[c+stride+4])*255/a
      }
      pixels[i+3]=a*.25
    }
  }
}

// Only isolated organ studies mark their translucent shells. Full body
// context has many overlapping layers and stays at native resolution.
function canRefine(d){
  return (d.style?.[3]===0&&d.style[2]===1)||(d.cutaway&&d.style?.[3]===1)
}

export function software(canvas) {
  const cache=new WeakMap()
  const ctx=canvas.getContext('2d',{alpha:true})
  let image, depth, shell, samples, projected=new Float32Array(0)
  return {
    draw(items,view,moving=false) {
      const {width,height}=canvas
      if (!width || !height) return
      if (!image || image.width!==width || image.height!==height) {
        image=ctx.createImageData(width,height)
        samples=shell=depth=null
      }
      // Paused contractions and held breaths keep their deformed geometry.
      // Blend each cutaway sample before resolving fine arteries and airways.
      const refine=!moving && !view.beating && !view.breathing && !view.articulating && width*height<=1650000 &&
        items.every(canRefine)
      // Supersample just the projected bounds. Keep projection in canvas
      // coordinates so changing the scratch buffer never shifts a sample.
      const region=refine?{size:[width,height],lo:[width,height],hi:[0,0]}:null
      const parts=items.filter(d=>d.style&&d.style[2]>0&&visible(d,view,cache,region))
      if(!parts.length){
        image.data.fill(0)
        ctx.putImageData(image,0,0)
        return
      }
      const left=refine?region.lo[0]*2:0,top=refine?region.lo[1]*2:0
      const w=refine?region.hi[0]*2-left:width,h=refine?region.hi[1]*2-top:height
      const area=w*h
      // Grow in blocks to reuse buffers across small changes of angle.
      const capacity=refine?Math.min(width*height*4,Math.ceil(area/65536)*65536):area
      // After a large zoom, give back oversized buffers once the view
      // settles. Keep enough depth storage for the next native preview.
      if(!moving){
        const target=Math.max(width*height,capacity)
        if(depth?.length>3*target)depth=new Float32Array(target)
        if(!refine||samples?.length>3*capacity*4)samples=null
      }
      if(!depth||depth.length<area)depth=new Float32Array(capacity)
      if(refine&&(!samples||samples.length<area*4))samples=new Uint8ClampedArray(capacity*4)
      const pixels=refine?samples:image.data
      pixels.fill(0,0,area*4)
      depth.fill(-Infinity,0,area)
      const factor=refine?2:1
      function shade(){
        const smooth=items.every(d=>d.surfaceKey==='heart')||items.every(d=>tissue(d)===1)
        shadeCreases(depth,pixels,w,h,width*factor*view.extent[0]*.5,smooth,refine)
      }
      let shellReady=false
      for (const item of parts) {
        if(item.frontShell&&!shellReady){
          // Preserve the brain depth for shading. Share one scratch
          // buffer across all three bones, regardless of mesh order.
          if(!moving)shade()
          if(!shell||shell.length<area||shell.length>3*capacity)shell=new Float32Array(capacity)
          shell.fill(-Infinity,0,area)
          for(const part of parts){
            if(!part.frontShell)continue
            if(projected.length<part.vertices.length)projected=new Float32Array(part.vertices.length)
            project(part,view,width*factor,height*factor,projected,true)
            triangles(part.indices,projected,true,shell,null,w,h,left,top)
          }
          shellReady=true
        }
        if (projected.length<item.vertices.length) projected=new Float32Array(item.vertices.length)
        project(item,view,width*factor,height*factor,projected)
        // The split is in canvas coordinates, even for cropped 2x samples.
        const clipLeft=view.split&&item.group==='muscles'?Math.max(0,Math.floor(width*(view.splitAt??.5))*factor-left):0
        triangles(item.indices,projected,item.style[3]===0,depth,pixels,w,h,left,top,clipLeft,item.frontShell?shell:null)
      }
      if(!shellReady){
        shell=null
        if(!moving)shade()
      }
      // Canvas ImageData expects straight alpha.
      if(refine){
        resolve(samples,image,region)
        // Only opaque parts write depth. A transparent skull or lung
        // should not switch off the texture of the structures inside it.
        const surface=items.find(d=>d.style[3]===0)
        if(surface&&!items.some(d=>d.dynamic)){
          const type=tissue(surface)
          // Both brain regions share a material, as do the airway branches.
          // Muscles can have different fibre directions across articles.
          if(items.every(d=>d.style[3]!==0||tissue(d)===type&&(type===0||type===4||d.key===surface.key)))
            textureSurface(image,depth,view,surface,region)
        }
      }
      else for (let i=3;i<pixels.length;i+=4) {
        const a=pixels[i]
        if (!a || a===255) continue
        const q=255/a
        pixels[i-3]*=q; pixels[i-2]*=q; pixels[i-1]*=q
      }
      ctx.putImageData(image,0,0)
    }
  }
}

// Opposing depth samples cancel flat slopes. The distance cutoff avoids
// dark outlines from unrelated surfaces far in front of the current one.
function shadeCreases(depth,pixels,w,h,scale,smooth,refine){
  const r=Math.min(9,Math.max(2,Math.round(.004*scale)))
  const k=scale/r
  // Sample two diagonal pairs on still close-ups so a groove keeps
  // its contrast as it turns. Account for the rounded pixel radius.
  const diagonal=Math.round(r*Math.SQRT1_2)
  const a=diagonal*(w+1),b=diagonal*(w-1)
  const kd=scale/(diagonal*Math.SQRT2)
  // Magnified bones and heart vessels have shallow changes of slope between
  // triangles. Reserve crease shadows for deeper folds and joint gaps.
  const close=smooth?step(1600,3200,scale):0
  function occlusion(d){
    if(d<=0||d>=3)return 0
    const weight=close?1-close*(1-step(.45,1.2,d)):1
    return d*(1-d/3)*weight
  }
  for(let y=r;y<h-r;y++)for(let x=r,i=y*w+r;x<w-r;x++,i++){
    const z=depth[i]
    if(z===-Infinity)continue
    const dx=occlusion((depth[i-r]+depth[i+r]-2*z)*k)
    const dy=occlusion((depth[i-r*w]+depth[i+r*w]-2*z)*k)
    let shade=dx+dy
    if(refine){
      const da=occlusion((depth[i-a]+depth[i+a]-2*z)*kd)
      const db=occlusion((depth[i-b]+depth[i+b]-2*z)*kd)
      shade=(shade+da+db)*.5
    }
    const dim=1-.19*shade
    pixels[4*i]*=dim
    pixels[4*i+1]*=dim
    pixels[4*i+2]*=dim
  }
}

// Sample the same repeating volume as WebGL, with linear filtering on each axis.
let grain
function sample(x,y,z){
  const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z)
  x-=i;y-=j;z-=k
  const a=i&63,b=(i+1)&63,c=(j&63)<<6,d=((j+1)&63)<<6
  const e=(k&63)<<12,f=((k+1)&63)<<12
  const lo=(grain[e+c+a]*(1-x)+grain[e+c+b]*x)*(1-y)+(grain[e+d+a]*(1-x)+grain[e+d+b]*x)*y
  const hi=(grain[f+c+a]*(1-x)+grain[f+c+b]*x)*(1-y)+(grain[f+d+a]*(1-x)+grain[f+d+b]*x)*y
  return (lo+(hi-lo)*z)/255-.5
}

// Recover model coordinates from depth once per fully covered output pixel.
// Keep silhouettes and narrow vessels untouched. Fade out subpixel frequencies.
function textureSurface(image,depth,view,item,region){
  const type=tissue(item),chest=item.key==='chest'
  const {width:w,height:h,data:pixels}=image
  const sx=2/(w*view.extent[0]),sy=-2/(h*view.extent[1])
  const scale=1/Math.max(sx,-sy)
  if(scale<300||type===5||type===6)return
  grain??=grainVolume()
  const [left,top]=region.lo,[right,bottom]=region.hi
  const m=view.rot,o=view.center,stride=2*(right-left)
  // Convert normalized shader frequencies to the 64-voxel texture grid.
  const low=3.8*64,mid=12*64,high=34*64
  const capsule=type===8||type===9
  const strength=grainStrength(type)
  const coarse=(capsule?.105:.14)*step(300,700,scale)
  const fine=(type===3?.25:capsule?.048:.11)*step(900,1900,scale)
  // Use the WebGL muscle pattern only when the strands are large enough
  // to resolve. Choose the direction per article to avoid a visible seam.
  const strands=type===2?.29*step(1150,2700,scale):0
  const pores=(type===3?.295:capsule?.035:.095)*step(2400,4900,scale)
  for(let y=top;y<bottom;y++){
    const v=(y-(h-1)*.5)*sy
    for(let x=left,i=(y*w+left)*4,j=(y-top)*stride*2;x<right;x++,i+=4,j+=2){
      if(pixels[i+3]!==255)continue
      const z=(depth[j]+depth[j+1]+depth[j+stride]+depth[j+stride+1])*.25
      if(!Number.isFinite(z))continue
      const u=(x-(w-1)*.5)*sx
      const a=o[0]+u*m[0]+v*m[3]+z*m[6]
      const b=o[1]+u*m[1]+v*m[4]+z*m[7]
      const c=o[2]+u*m[2]+v*m[5]+z*m[8]
      const broad=sample(a*low-.5,b*low-.5,c*low-.5)
      const offset=64*.32*broad-.5
      let variation=coarse*broad
      if(fine)variation+=fine*sample(a*mid+offset,b*mid+offset,c*mid+offset)
      if(pores)variation+=pores*sample(a*high-.5,b*high-.5,c*high-.5)
      if(strands){
        const x=chest?a*2:a*19
        const y=chest?(b-.27*Math.abs(a))*22:b*1.55
        const z=chest?c*9:c*18
        variation+=strands*sample(64*(x+.53*Math.sin(b*37))-.5,64*y-.5,64*(z+.43*Math.cos(b*29))-.5)
      }
      const light=1+variation*strength
      pixels[i]*=light
      pixels[i+1]*=light
      pixels[i+2]*=light
    }
  }
}
