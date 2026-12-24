// Orthographic Canvas 2D renderer for the solar module. The same meshes drive
// both renderers, including the tilt, daylight direction, orbit and hit tests.
const pi=Math.PI,tau=2*pi
const clamp=x=>Math.max(0,Math.min(1,x))
const mix=(a,b,t)=>a+(b-a)*t
function smooth(a,b,x){
  const u=clamp((x-a)/(b-a))
  return u*u*(3-2*u)
}

// A periodic equirectangular noise field shared by the procedural atmospheres.
function noiseField(w,h){
  let seed=8445
  const map=new Float32Array(w*h)
  let amplitude=.53
  for(let cols=16;cols<=w;cols*=2,amplitude*=.65){
    const rows=cols/2
    const grid=Float32Array.from({length:cols*(rows+1)},()=>{
      seed=Math.imul(1664525,seed)+1013904223|0
      return (seed/2147483648)*amplitude
    })
    for(let j=0,n=0;j<h;j++){
      const y=j*rows/h,b=(y|0)*cols,ty=smooth(0,1,y%1)
      for(let i=0;i<w;i++,n++){
        const x=i*cols/w,a=b+(x|0),c=b+(((x|0)+1)&(cols-1)),tx=smooth(0,1,x%1)
        map[n]+=mix(mix(grid[a],grid[c],tx),mix(grid[a+cols],grid[c+cols],tx),ty)
      }
    }
  }
  return map
}

// Generate each map on first use. Nearby views use a denser sampling grid.
function paint(k,w,field,land){
  const h=w/2,mask=w*h-1,rgb=new Uint8ClampedArray(w*h*3)
  for(let y=0,n=0;y<h;y++){
    const lat=pi*((y+.5)/h-.5)
    const pole=Math.abs(lat)
    for(let x=0;x<w;x++,n++){
      const lng=tau*((x+.5)/w-.5)
      const v=field[n],detail=field[((y*5+32)%h)*w+((x*5)&(w-1))]
      const fine=field[(((y*19)%h)*w+x*19)&mask]
      const swirl=field[(((y*3+(v*31|0))*w+x+(detail*18|0)))&mask]
      let a,b,c
      if(k===0){
        const t=clamp(.58+v*.36+swirl*.49+.26*detail+.36*fine)
        a=255;b=72+159*t;c=6+t*t*120
      }else if(k===1){
        const l=153+51*v+48*detail+40*fine
        a=l*1.05;b=l;c=l*.97
      }else if(k===2){
        const cloud=clamp(.58+.79*swirl+.4*v+.2*detail)
        a=189+66*cloud;b=104+138*cloud;c=53+149*cloud
      }else if(k===3){
        const solid=land[(y*1024/h|0)*2048+(x*2048/w|0)]
        const d=(1-smooth(.06,.29,Math.abs(pole+v*.19-.43)))*.95
        const mountain=v*36+detail*22+fine*23
        a=solid?69+145*d+mountain:9
        b=solid?126+59*d+mountain:60+34*detail
        c=solid?66+59*d+mountain:136+40*detail
        const veil=Math.max(smooth(1.13,1.39,pole+v*.25),.92*smooth(-.02,.49,swirl+.32*detail+fine*.16+.14*Math.cos(12*lat)))
        a=mix(a,244,veil);b=mix(b,248,veil);c=mix(c,255,veil)
      }else if(k===4){
        const dust=smooth(-.36,.14,v+.42*detail)
        const m=29*detail+12*fine+14*v
        const cap=smooth(1.29,1.43,pole+.25*v)
        a=mix(104+129*dust+m,249,cap)
        b=mix(57+63*dust+m,232,cap)
        c=mix(37+33*dust+m,220,cap)
      }else{
        const spot=Math.sqrt(25*(lng-.31)**2+103*(lat+.36)**2)+.14*detail
        let r=lat+.028*swirl+.012*detail+.007*fine+.012*v
        if(k===5)r+=(lat+.36)*.84*(1-smooth(.59,1.55,spot))
        const bands=Math.sin(16*r+.6)+.51*Math.sin(39*r)+.28*Math.sin(81*r-1)+.19*Math.sin(177*r)
        const striation=swirl*19+detail*11+fine*7
        if(k===5){
          const tan=clamp(.38+.18*bands+.55*(1-smooth(.057,.145,Math.abs(Math.abs(r)-.235)))-.31*(1-smooth(.09,.14,Math.abs(r)))-.012*striation)
          const polar=smooth(.6,1.43,pole)
          a=mix(255-102*tan,135,polar)+striation
          b=mix(241-153*tan,115,polar)+striation
          c=mix(211-151*tan,103,polar)+striation
          if(spot<1.33){
            const f=1-smooth(.77,1.02,spot),q=1-smooth(.99,1.33,spot),s=Math.sin(spot*13)*17+striation
            a=mix(a,246-36*f+s,q);b=mix(b,215-141*f+s,q);c=mix(c,180-149*f+s,q)
          }
        }else if(k===6){
          const t=clamp(.25+.16*bands+.3*pole-.14*(1-smooth(.16,.23,Math.abs(r))))
          const m=.4*striation-47*smooth(.67,1.45,pole)
          a=255-88*t+m;b=242-128*t+m;c=191-115*t+.51*m
        }else if(k===7){
          const t=smooth(.31,1.24,pole),m=5*bands+.27*striation
          a=116+81*t+m;b=210+35*t+m;c=222+19*t+m
        }else{
          const m=9*bands+.54*striation+69*smooth(.56,.86,swirl+.17*detail)*(1-smooth(.22,.47,Math.abs(pole-.49)))-31*(1-smooth(.74,1.26,spot))
          a=51+m;b=121+m;c=215+m
        }
      }
      rgb[n*3]=a;rgb[n*3+1]=b;rgb[n*3+2]=c
    }
  }
  if(k===1||k===4)impactBasins(rgb,w,k===1?490:106)
  return rgb
}

// Scatter impact basins of different ages. Stretch their longitude towards
// the poles so the projected rims remain circular on the finished sphere.
function impactBasins(rgb,w,count){
  const h=w/2
  let seed=4097
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
  for(let i=0;i<count;i++){
    const cx=w*random(),cy=h*(.085+.83*random())
    const r=w*(.0016+.013*random()**6),aspect=Math.sin(cy*pi/h)
    const strength=.27+.73*random()
    const reach=1.34*r
    for(let y=Math.ceil(cy-reach);y<=cy+reach;y++){
      for(let x=Math.ceil(cx-reach/aspect);x<=cx+reach/aspect;x++){
        const px=(x-cx)*aspect/r,py=(y-cy)/r
        const q=Math.sqrt(px*px+py*py)
        if(q>1.32)continue
        const rim=1-smooth(.039,.27,Math.abs(q-.94))
        const pit=1-smooth(.48,.94,q)
        const delta=strength*((32+14*(py+px))*rim-(22+49*(px+py))*pit)
        const n=3*(y*w+(x&(w-1)))
        rgb[n]+=delta
        rgb[n+1]+=delta
        rgb[n+2]+=delta
      }
    }
  }
}

const air=[[0,0,0],[46,51,60],[153,120,74],[67,173,255],[114,82,57],[110,96,76],[105,94,85],[105,166,180],[62,128,215]]

// Orthographic ray–sphere intersection, inverse rotation into texture space,
// diffuse illumination with atmospheric rim and Saturn's moving ring shadow.
function raster(image,k,basis,light,tex,w){
  const d=image.width,pixels=image.data,r=d*.5
  const [lx,ly,lz]=light
  const [a,b,c,,e,f,g,,i,j,l]=basis
  const solarY=lx*e+ly*f+lz*g
  const rim=air[k],h=w/2
  for(let row=0;row<d;row++){
    const y=1-(row+.5)/r
    const maxX=Math.sqrt(1-y*y)
    const start=Math.max(0,Math.ceil(r*(1-maxX)-.5))
    for(let col=start,idx=4*(row*d+start);col<d-start;col++,idx+=4){
      const x=(col+.5)/r-1
      const z=Math.sqrt(Math.max(0,1-x*x-y*y))
      const px=a*x+b*y+c*z,py=e*x+f*y+g*z,pz=i*x+j*y+l*z
      const u=((Math.atan2(px,pz)/tau+.5)*w)|0
      const v=((Math.asin(Math.max(-1,Math.min(1,py)))/pi+.5)*h)|0
      const index=((u&(w-1))+Math.min(v,h-1)*w)*3
      const edge=(1-z)**3
      if(k===0){
        pixels[idx]=255
        pixels[idx+1]=tex[index+1]*(.77+.23*z)+75*edge
        pixels[idx+2]=tex[index+2]*(.65+.35*z)+48*edge
      }else{
        const dot=x*lx+y*ly+z*lz
        const day=smooth(-.18,.24,dot)
        let fill=.35+.52*Math.sqrt(Math.max(0,dot))+.16*day+.069*Math.max(0,-.55*x+.61*y+.46*z)
        if(k===6&&py*solarY<0){
          const t=-py/solarY,rad=Math.sqrt(Math.max(0,1+t*t+2*dot*t))
          if(rad>1.54&&rad<1.93)fill*=.52
          if(rad>1.99&&rad<2.28)fill*=.68
        }
        const spec=k===3?101*Math.pow(Math.max(0,2*dot*z-lz),34):0
        const scatter=edge*(.4+.54*day)
        pixels[idx]=tex[index]*fill+scatter*rim[0]+spec
        pixels[idx+1]=tex[index+1]*fill+scatter*rim[1]+spec
        pixels[idx+2]=tex[index+2]*fill+scatter*rim[2]+spec
      }
      pixels[idx+3]=Math.min(255,255*r*z*z)
    }
  }
}

function ringHalf(ctx,x,y,r,m,front,ice){
  const nx=m[4],ny=-m[5],nz=m[6]
  const length=Math.hypot(nx,ny)||1
  const angle=Math.atan2(ny/length,nx/length)-pi/2
  const start=(nz>=0)===front?pi:0
  ctx.save()
  ctx.translate(x,y);ctx.rotate(angle);ctx.scale(r,r*Math.max(.008,Math.abs(nz)))
  const gradient=ctx.createRadialGradient(0,0,1.17,0,0,2.34)
  for(let i=0;i<=234;i++){
    const p=1.17+i/200
    const ripple=.064*Math.sin(65*p)+.07*Math.sin(136*p)+.085*Math.sin(390*p)+.04*Math.cos(791*p)
    const tint=Math.round(195+36*Math.cos(p*11)+ripple*192)
    const band=(center,width)=>Math.abs(p-center)<width
    if(ice){
      const alpha=band(1.99,.018)?.58:band(1.92,.013)?.47:band(1.76,.009)||band(1.8,.009)?.3:0
      gradient.addColorStop(i/234,'rgba(191,221,237,'+alpha+')')
    }else{
      const opacity=band(1.38,.145)?.27:band(1.735,.174)?.94:band(2.206,.009)?.19:band(2.124,.146)?.79:band(2.32,.01)?.52:0
      gradient.addColorStop(i/234,'rgba('+tint+','+(tint-16)+','+(tint-39)+','+clamp(opacity*(.96+ripple))+')')
    }
  }
  ctx.fillStyle=gradient
  ctx.beginPath()
  ctx.arc(0,0,2.34,start,start+pi)
  ctx.arc(0,0,1.17,start+pi,start,true)
  ctx.closePath();ctx.fill()
  ctx.restore()
}

function halo(ctx,x,y,r){
  const gradient=ctx.createRadialGradient(x,y,r*.89,x,y,r*4.12)
  for(const [u,color] of [[0,'#ffd462ff'],[.039,'#ffae31f0'],[.076,'#ff7619bb'],[.17,'#ff630d57'],[.46,'#fa531018'],[1,'#ff590000']]){
    gradient.addColorStop(u,color)
  }
  ctx.fillStyle=gradient
  ctx.fillRect(x-r*4.12,y-r*4.12,r*8.24,r*8.24)
}

export function software(canvas,scene,camera){
  const ctx=canvas.getContext('2d'),textures=new Map(),fields=new Map()
  const scratch=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(1,1):document.createElement('canvas')
  scratch.width=scratch.height=620
  const temp=scratch.getContext('2d')
  const mv=camera.matrixWorldInverse.clone(),mvp=mv.clone()
  const buffers=new Map()
  function setSize(width,height){
    canvas.width=width;canvas.height=height
  }
  function render(scene,camera){
    const w=canvas.width,h=canvas.height
    ctx.clearRect(0,0,w,h)
    const objects=[]
    scene.traverseVisible(obj=>{
      if(!obj.geometry)return
      mv.multiplyMatrices(camera.matrixWorldInverse,obj.matrixWorld)
      mvp.multiplyMatrices(camera.projectionMatrix,mv)
      const e=mvp.elements
      const uniforms=obj.material?.uniforms
      if(uniforms?.kind){
        const kind=uniforms.kind.value
        const sun=uniforms.uSun.value.clone().transformDirection(camera.matrixWorldInverse)
        const basis=mv.clone().extractRotation(mv).elements
        const radius=mv.elements[0]**2+mv.elements[1]**2+mv.elements[2]**2
        objects.push({x:(1+e[12])*w/2,y:(1-e[13])*h/2,z:e[14],kind,basis,sun:sun.toArray(),
          r:Math.sqrt(radius)*camera.projectionMatrix.elements[0]*w/2,land:uniforms.terrain.value.image.data})
      }else if(obj.isLineLoop||obj.isPoints){
        const attr=obj.geometry.attributes.position.array
        const points=obj.isPoints
        ctx.beginPath()
        if(points)ctx.fillStyle='rgba(203,190,176,.49)'
        else{ctx.strokeStyle='rgba(159,183,214,'+obj.material.opacity+')';ctx.lineWidth=1}
        for(let i=0;i<attr.length;i+=3){
          const x=attr[i],y=attr[i+1],z=attr[i+2]
          const a=(1+e[0]*x+e[4]*y+e[8]*z+e[12])*w/2
          const b=(1-e[1]*x-e[5]*y-e[9]*z-e[13])*h/2
          if(points)ctx.fillRect(a,b,1.35,1.35)
          else if(i)ctx.lineTo(a,b)
          else ctx.moveTo(a,b)
        }
        if(!points){ctx.closePath();ctx.stroke()}
      }
    })
    objects.sort((a,b)=>b.z-a.z)
    for(const {x,y,r,kind:k,basis:m,sun,land} of objects){
      const rings=k===6||k===7
      if(k===0)halo(ctx,x,y,r)
      if(rings)ringHalf(ctx,x,y,r,m,false,k===7)
      const res=r>62?1024:256,key=k*2048+res
      if(!fields.has(res))fields.set(res,noiseField(res,res/2))
      if(!textures.has(key))textures.set(key,paint(k,res,fields.get(res),land))
      const d=Math.max(32,Math.min(620,16*Math.ceil(r/8)))
      if(!buffers.has(d)){
        if(buffers.size>=10)buffers.delete(buffers.keys().next().value)
        buffers.set(d,temp.createImageData(d,d))
      }
      const image=buffers.get(d)
      raster(image,k,m,sun,textures.get(key),res)
      // Leave a clean gutter for bilinear filtering when drawing a smaller
      // globe from the same backing canvas used by the previous one.
      temp.clearRect(0,d,d+1,1)
      temp.clearRect(d,0,1,d)
      temp.putImageData(image,0,0)
      ctx.drawImage(scratch,0,0,d,d,x-r,y-r,2*r,2*r)
      if(rings)ringHalf(ctx,x,y,r,m,true,k===7)
    }
  }
  return {setSize,render}
}
