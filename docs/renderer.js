import {male,female,prostateBytes} from './reference-data.js'
import {jawSurface,studyJaw} from './jaw.js'
import {rounds,subdivide,femaleBrainSurface} from './anatomy-surface.js'
import {contacts,texture,tissue,smoothArch,alignArchRims} from './anatomy-light.js'
import { meshes, vertex, fragment } from './model.js'
import { MeshoptDecoder } from './lib/meshopt.js'
import { human as articles } from './locale.js'
const data = Object.entries(meshes).map(([name,obj])=>({...obj,name}))
// Keep the full-resolution teaching meshes and their animation coordinates
// independent of the body used for the overview and In body views.
function reference(records){
  return Object.entries(records).map(([name,d])=>{
    let base=meshes[name]
    if(!base){
      const style=d.key==='mammary'?[1,d.color,.28,4]:[1,d.color,1,0]
      base={group:'organs',styles:{all:style,organs:style}}
    }
    return {...base,...d,name,referenceGeo:{}}
  })
}
const prostate=reference(male),femaleParts=reference(female)
const maleParts=[...data,...prostate]
const extra=[...prostate,...femaleParts.filter(d=>!meshes[d.name])]
const catalog=[...data,...extra]
export function referenceFor(key){
  if(key==='prostate')return 'male'
  if(extra.some(d=>d.key===key))return 'female'
}
const colors = {}
function rgb(hex) {
  return colors[hex] ||= [0,2,4].map(i=>parseInt(hex.substring(i,i+2),16)/255)
}
function webgl(canvas, gl) {
  const program=gl.createProgram()
  for(const [type, code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const shader=gl.createShader(type)
    gl.shaderSource(shader,'#version 300 es\nprecision highp float;\nprecision highp int;\n'+code)
    gl.compileShader(shader)
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader))
    gl.attachShader(program,shader)
  }
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  const u={}
  for(const name of ['rot','center','extent','alpha','color','style','pulse','stretch','hover','tissue','paintedBone','pass','grain','depths'])u[name]=gl.getUniformLocation(program,name)
  const shadows=contacts(gl)
  texture(gl)
  gl.uniform1i(u.grain,1)
  gl.uniform1i(u.depths,0)
  const animated=new Map()
  const originals=new Map()
  const restPos=gl.getAttribLocation(program,'restPos')
  function upload(d) {
    d.vao = gl.createVertexArray()
    gl.bindVertexArray(d.vao)
    d.vertexBuffer=gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER,d.vertexBuffer)
    gl.bufferData(gl.ARRAY_BUFFER,d.vertices,d.dynamic?gl.DYNAMIC_DRAW:gl.STATIC_DRAW)
    for (const [key,n,offset] of [['pos',3,0],['normal',3,12],['ao',1,24]]) {
      const loc=gl.getAttribLocation(program,key)
      gl.enableVertexAttribArray(loc)
      gl.vertexAttribPointer(loc,n,gl.FLOAT,false,28,offset)
    }
    // Sample the grain in the rest pose so it follows the tissue. Most
    // movements reuse the original mesh. Refined surfaces need their own
    // matching coordinates, uploaded once for the lifetime of the lesson.
    if(d.rest){
      const original=originals.get(d.rest)
      if(original)gl.bindBuffer(gl.ARRAY_BUFFER,original)
      else{
        d.restBuffer=gl.createBuffer()
        gl.bindBuffer(gl.ARRAY_BUFFER,d.restBuffer)
        gl.bufferData(gl.ARRAY_BUFFER,d.rest,gl.STATIC_DRAW)
      }
    }
    gl.enableVertexAttribArray(restPos)
    gl.vertexAttribPointer(restPos,3,gl.FLOAT,false,28,0)
    d.indexBuffer=gl.createBuffer()
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,d.indexBuffer)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,d.indices,gl.STATIC_DRAW)
  }
  for(const d of data){
    upload(d)
    originals.set(d.vertices,d.vertexBuffer)
  }
  gl.enable(gl.DEPTH_TEST)
  gl.enable(gl.CULL_FACE)
  gl.enable(gl.BLEND)
  gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
  gl.clearColor(0,0,0,0)
  return {draw(items,v,moving=false) {
    gl.viewport(0,0,canvas.width,canvas.height)
    gl.depthMask(true)
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    const r=v.rot
    gl.uniformMatrix3fv(u.rot,false,[r[0],r[3],r[6],r[1],r[4],r[7],r[2],r[5],r[8]])
    gl.uniform3fv(u.center,v.center)
    gl.uniform2fv(u.extent,v.extent)
    // A demonstration owns its buffers until the reader leaves it.
    // Reuse the pose for both passes and while rotating a paused model.
    for(const [item,geo] of animated){
      if(items.includes(item))continue
      gl.deleteVertexArray(geo.vao)
      gl.deleteBuffer(geo.vertexBuffer)
      if(geo.restBuffer)gl.deleteBuffer(geo.restBuffer)
      gl.deleteBuffer(geo.indexBuffer)
      animated.delete(item)
    }
    for(const d of items)if(d.dynamic){
      let geo=animated.get(d)
      if(!geo){
        geo={dynamic:true,rest:d.rest,vertices:d.vertices,indices:d.indices,pose:d.pose}
        upload(geo)
        animated.set(d,geo)
      // The upper dental arch owns a lesson-only index buffer but
      // shares its fixed vertices with the rest pose throughout.
      }else if(geo.pose!==d.pose&&d.vertices!==d.rest){
        gl.bindBuffer(gl.ARRAY_BUFFER,geo.vertexBuffer)
        gl.bufferSubData(gl.ARRAY_BUFFER,0,d.vertices)
        geo.pose=d.pose
      }
      d.previewGeo=geo
    }
    // Clip only muscle fragments. Bones stay visible in gaps on either
    // side. Use the same boundary for the depth and color passes.
    const boundary=Math.floor(canvas.width*(v.splitAt??.5))
    if(v.split)gl.scissor(boundary,0,canvas.width-boundary,canvas.height)
    function drawParts(depthOnly,shellOnly=false){
      let shellReady=false
      for(const d of items){
        const [id,col,alpha,order]=d.style
        if(shellOnly?!d.frontShell:depthOnly&&order)continue
        // The teeth, jaw and cranium form one translucent layer.
        // Compare their depths before blending any of them over the brain.
        if(!depthOnly&&d.frontShell&&!shellReady){
          gl.colorMask(false,false,false,false)
          gl.uniform1i(u.pass,1)
          drawParts(true,true)
          gl.uniform1i(u.pass,ready?2:0)
          gl.colorMask(true,true,true,true)
          shellReady=true
        }
        gl.depthMask(shellOnly||!order)
        gl.uniform1i(u.tissue,tissue(d))
        if(!depthOnly){
          if(d.group==='skeleton')gl.uniform1i(u.paintedBone,d.paintedBone?1:0)
          gl.uniform1i(u.style,id)
          gl.uniform1f(u.alpha,alpha)
          gl.uniform3fv(u.color,rgb(col))
          gl.uniform1f(u.hover,d.hover)
        }
        gl.uniform1f(u.pulse,d.pulse)
        if(d.stretch)gl.uniform3fv(u.stretch,d.stretch)
        else gl.uniform3f(u.stretch,1,1,0)
        const geo=d.previewGeo||d.referenceGeo||byName.get(d.name)
        if(!geo.vao)upload(geo)
        gl.bindVertexArray(geo.vao)
        // Offset only the depth of the cutaway along the viewing axis.
        // Orthographic projection keeps the screen coordinates unchanged.
        if(d.depthBias){
          const c=v.center,b=d.depthBias
          gl.uniform3f(u.center,c[0]-b*r[6],c[1]-b*r[7],c[2]-b*r[8])
        }
        const clip=v.split&&d.group==='muscles'
        if(clip)gl.enable(gl.SCISSOR_TEST)
        const type=geo.indices instanceof Uint32Array?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT
        if(!depthOnly&&d.frontShell)gl.depthFunc(gl.EQUAL)
        gl.drawElements(gl.TRIANGLES,geo.indices.length,type,0)
        if(!depthOnly&&d.frontShell)gl.depthFunc(gl.LESS)
        if(clip)gl.disable(gl.SCISSOR_TEST)
        if(d.depthBias)gl.uniform3fv(u.center,v.center)
      }
    }
    gl.uniform1i(u.pass,1)
    const ready=!moving&&shadows(canvas.width,canvas.height,()=>drawParts(true))
    gl.uniform1i(u.pass,ready?2:0)
    drawParts(false)
    gl.bindVertexArray(null)
  }}
}
// Software rotation only. Copy the retained vertices from the decoded
// reference so shared edges and normals match the stationary model.
export function motionGeometry(part,file){
  const [start,n,size,count]=part.motion
  const lookup=new DataView(file,start,2*n)
  const vertices=new Float32Array(n*7)
  for(let i=0;i<n;i++){
    const offset=7*lookup.getUint16(2*i,true)
    if(offset>=part.vertices.length)throw Error('Invalid motion vertex')
    vertices.set(part.vertices.subarray(offset,offset+7),i*7)
  }
  const indices=new Uint16Array(count)
  MeshoptDecoder.decodeIndexBuffer(new Uint8Array(indices.buffer),count,2,new Uint8Array(file,start+2*n,size))
  return {vertices,indices}
}
let previews,previewRequest,prefetched=false
function referenceDetail(items,moving){
  // Give the first drag a chance to use the light meshes. On metered
  // connections with data saving enabled, wait for actual movement.
  if(!previewRequest&&(moving||(!prefetched&&!globalThis.navigator?.connection?.saveData))){
    prefetched=true
    previewRequest=fetch('./female-lite.bin',{priority:moving?'auto':'low'}).then(async response=>{
      if(!response.ok)throw Error(response.status)
      const file=await response.arrayBuffer()
      const ready=new Map()
      for(const part of femaleParts)if(part.motion)ready.set(part.name,motionGeometry(part,file))
      previews=ready
    }).catch(()=>{
      // Allow one on-demand retry without issuing requests every frame.
      if(!moving)previewRequest=null
    })
  }
  if(!moving||!previews)return items
  return items.map(d=>d.motion?{...d,...previews.get(d.name)}:d)
}
let femaleRequest
export function loadFemale(){
  return femaleRequest??=load(false,'female',femaleParts).catch(error=>{
    femaleRequest=null
    throw error
  })
}
async function load(lite=false,name=lite?'lite':'model',parts=data) {
  const [file]=await Promise.all([fetch('./'+name+'.bin').then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}),MeshoptDecoder.ready])
  decodeParts(parts,file,lite)
}
export function decodeParts(parts,file,lite=false){
  for (const d of parts) {
    const [start,vsize,isize,n,m]=lite?d.lite:d.bytes
    const block=new Uint8Array(12*n), ids=new Uint8Array(2*m)
    MeshoptDecoder.decodeVertexBuffer(block,n,12,new Uint8Array(file,start,vsize))
    MeshoptDecoder.decodeIndexBuffer(ids,m,2,new Uint8Array(file,start+vsize,isize))
    const buf=new DataView(block.buffer)
    const out=new Float32Array(n*7)
    for(let k=0, j=0;k<block.length;k+=12,j+=7) {
      out[j]=buf.getInt16(k,true)/36000
      out[j+1]=buf.getInt16(k+2,true)/36000+.86
      out[j+2]=buf.getInt16(k+4,true)/36000
      out[j+3]=buf.getInt8(k+6)/127
      out[j+4]=buf.getInt8(k+7)/127
      out[j+5]=buf.getInt8(k+8)/127
      out[j+6]=block[k+9]/255
    }
    if(d.name==='arch')smoothArch(out)
    const target=lite?(d.preview={}):d
    target.vertices=out
    target.indices=new Uint16Array(ids.buffer)
    if(d.referenceGeo)Object.assign(d.referenceGeo,{vertices:target.vertices,indices:target.indices})
  }
}
export function transform(yaw,pitch){
  const a=Math.cos(yaw), b=Math.sin(yaw), c=Math.cos(pitch), d=Math.sin(pitch)
  return [a,0,b, b*d,c,-a*d, -b*c,d,a*c]
}
export function project(p,{rot:r,center:q},s,x,y) {
  let a=p[0]-q[0],b=p[1]-q[1],c=p[2]-q[2]
  return [x+s*(a*r[0]+b*r[1]+c*r[2]),y-s*(a*r[3]+b*r[4]+c*r[5])]
}
// Explicit study views may combine structures from several articles.
export function bounds(key,source) {
  const parts=source??catalog.filter(d=>Array.isArray(key)?key.includes(d.key):d.key===key||key==='skull'&&d.key==='mandible'||key==='heart'&&d.styles.heart)
  const mid=[],size=[]
  for(let axis=0;axis<3;axis++) {
    const lo=Math.min(...parts.map(d=>d.min[axis]))
    const hi=Math.max(...parts.map(d=>d.max[axis]))
    mid.push((hi+lo)/2)
    size.push(hi-lo)
  }
  return {mid,size}
}
// A bounding box can center on empty space between paired structures.
// Snap the preferred label position to the selected anatomy once per view.
export function surfacePoint(items,key,preferred){
  // For a single selected side, aim at the front of that reference's
  // mesh. The midpoint of both sides pulls the ring to the inner edge.
  if(!preferred){
    const part=items.length===1&&items[0].key===key?items[0]:null
    preferred=part?.min&&part.max
      ?[(part.min[0]+part.max[0])/2,(part.min[1]+part.max[1])/2,part.max[2]]
      :bounds(key).mid
  }
  let best=Infinity,vertices,index
  for(const part of items){
    if(part.key!==key||!part.vertices)continue
    const v=part.vertices
    for(let i=0;i<v.length;i+=7){
      const d=(v[i]-preferred[0])**2+(v[i+1]-preferred[1])**2+(v[i+2]-preferred[2])**2
      if(d<best){
        best=d
        vertices=v
        index=i
      }
    }
  }
  return vertices?.subarray(index,index+3)
}
export function articleLayer(key) {
  const group=catalog.find(x=>x.key===key).group
  if(key==='diaphragm')return 'organs'
  return group
}
export function sceneParts(layer,key,inBody=false,sex='male') {
  const q=[]
  const reference=referenceFor(key)??sex
  for (const d of reference==='female'?femaleParts:maleParts) {
    let style=d.styles[layer]
    if(key==='heart'&&d.styles.heart&&!inBody){
      q.push({...d,surfaceKey:key,style:d.styles.heart,hover:0,pulse:0})
      continue
    }
    // The cerebellum has its own article. Include it in the whole brain
    // using the current body's mesh before fading the surrounding anatomy.
    const active=d.key===key || (inBody && key==='brain' && d.key==='cerebellum') ||
      (key==='skull' && d.key==='mandible') || (key==='heart' && d.name==='coronary_arteries')
    if(key) {
      if(active){
        const [id,col]=d.styles[articleLayer(key)]||[1,d.color]
        style=[id===7?1:id,col,1,0]
      }else if(inBody){
        if(!style && d.group==='skeleton')style=d.styles.all
        if(!style)continue
        const [id,col,a,o]=style
        style=[id,col,a*(d.group==='skin'?.58:id===2?.45:.095),o+1]
      }else continue
    }
    if(style)q.push({...d,style,hover:0,pulse:0})
  }
  return q.sort((a,b)=>a.style[3]-b.style[3])
}
const byName=new Map(data.map(d=>[d.name,d]))
export async function renderer(canvas,forceCPU=false) {
  // A truncated transfer can leave the first meshes decoded on retry.
  if(!data.at(-1).vertices)await load()
  if(!prostate[0].vertices)decodeParts(prostate,prostateBytes.buffer)
  let engine
  // Keep both sides of a paired organ, but never accumulate a whole tour
  // of subdivided meshes. Rotation and in-body toggles reuse the last set.
  const surfaces=new Map()
  let surfaceKey
  function selectSurface(key){
    if(key===surfaceKey)return
    if(gpu)for(const geo of surfaces.values()){
      gl.deleteVertexArray(geo.vao)
      gl.deleteBuffer(geo.vertexBuffer)
      gl.deleteBuffer(geo.indexBuffer)
    }
    surfaces.clear()
    surfaceKey=key
  }
  const gl=!forceCPU?canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true,premultipliedAlpha:true}):null
  const info=gl?.getExtension('WEBGL_debug_renderer_info')
  const emulated=info&&/SwiftShader|llvmpipe|Software Rasterizer/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))
  if(gl&&!emulated){
    try{engine=webgl(canvas,gl)}catch(err){console.error(err)}
  }
  const gpu=!!engine
  let preview=false
  if(!gpu){
    const {software}=await import('./software.js')
    if(gl){
      const alt=canvas.cloneNode()
      canvas.replaceWith(alt)
      canvas=alt
    }
    engine=software(canvas)
  }
  if(data.at(-1).preview)preview=true
  else load(true).then(()=>{preview=true}).catch(()=>{})
  const hiddenColon=d=>d.key==='colon'&&d.cutaway&&d.style[2]===0
  function restore(){
    surfaces.clear()
    for(const d of [...prostate,...femaleParts])d.referenceGeo.vao=null
    for(const d of data)if(d.preview)d.preview.vao=null
    engine=webgl(canvas,gl)
  }
  return {gpu,canvas,restore,draw(items,view,moving){
    // Keep both organs in the camera bounds and slider state, but skip
    // subdivision, shading and rasterization of the fully hidden colon.
    if(items[0]?.key==='small'&&items.some(hiddenColon))items=items.filter(d=>!hiddenColon(d))
    if(gpu&&gl.isContextLost())return
    // Refine only the isolated female brain. Preserve the source folds
    // during rotation and reuse the same surfaces across opacity changes.
    const brainKey=items[0]?.surfaceKey??items[0]?.key
    if(items[0]?.referenceGeo&&(brainKey==='brain'||brainKey==='cerebellum')&&
       items.every(d=>(d.surfaceKey??d.key)===brainKey)){
      selectSurface('female-brain')
      return engine.draw(items.map(d=>{
        const jaw=d.name==='mandible'
        if(!jaw&&(moving||!rounds(d)))return d
        if(!surfaces.has(d.name))surfaces.set(d.name,jaw?jawSurface(d):femaleBrainSurface(d))
        const geo=surfaces.get(d.name)
        return gpu?{...d,previewGeo:geo}:{...d,...geo}
      }),view,moving)
    }
    // Match the isolated jaw to the opening frame of Move jaw. Keep
    // the two references separate even when changing via a shared link.
    // The isolated brain overlay also needs the jaw without the hyoid.
    // Keep its surface beside the brain cache while the slider moves.
    const jaw=studyJaw(items)
    if(jaw){
      const refineBrain=jaw.surfaceKey==='brain'
      const key=jaw.referenceGeo?'female-jaw':'male-jaw'
      selectSurface(refineBrain?'brain':key)
      if(!surfaces.has(key))surfaces.set(key,jawSurface(jaw))
      const geo=surfaces.get(key)
      items=items.map(d=>d!==jaw?d:gpu?{...d,previewGeo:geo}:{...d,...geo})
      if(!refineBrain)return engine.draw(items,view,moving)
    }
    // A moving surface owns its vertex positions and may have no static
    // counterpart. Retire the close-up before drawing the demonstration.
    // Only refine the two foreground organs. Reuse the same surfaces
    // after a drag, and keep software rotation on the light body meshes.
    if(items[0]?.surfaceKey==='female-intestines'){
      if(moving)return engine.draw(gpu?items:referenceDetail(items,true),view,true)
      selectSurface('female-intestines')
      return engine.draw(items.map(d=>{
        if(d.surfaceKey!=='female-intestines')return d
        if(!surfaces.has(d.name))surfaces.set(d.name,subdivide(d))
        const geo=surfaces.get(d.name)
        return gpu?{...d,previewGeo:geo}:{...d,...geo}
      }),view,false)
    }
    // In body views put the active organ first. Detect the female scene
    // by its motion records even when the selected organ has no preview.
    const largeReference=items.length>10&&items.some(d=>d.motion)
    const spineDetail=items[0]?.surfaceKey==='spine'&&items[0].referenceGeo
    if(largeReference||items.some(d=>d.dynamic)||items[0]?.referenceGeo&&!spineDetail&&!referenceFor(items[0].key)){
      selectSurface(null)
      if(!gpu&&largeReference)items=referenceDetail(items,moving)
      return engine.draw(items,view,moving)
    }
    const light=moving&&preview&&items.length>10
    // Only isolated articles use the extra surface. Picking, overview,
    // in-body context and the source data retain their original geometry.
    // Reuse the smooth airways and diaphragm on pauses and both holds.
    if((moving||view.breathing)&&items[0]?.surfaceKey==='breathing')return engine.draw(items,view,moving)
    // Refine the heart between the lungs only when the heartbeat and camera are still.
    if((moving||view.beating)&&items.some(d=>d.cutaway&&d.key==='lungs'))return engine.draw(items,view,moving)
    const key=items[0]?.surfaceKey??items[0]?.key
    if(moving&&['intestines','biliary','airways','urinary','spine'].includes(items[0]?.surfaceKey))return engine.draw(items,view,moving)
    if(moving&&key==='ribs'&&items.every(d=>d.key==='ribs'))return engine.draw(items,view,moving)
    const dense=key==='brain'||key==='lungs'||key==='liver'
    // Keep the original pelvic and tubular meshes during software rotation.
    // Thin tubes cover few pixels but need many triangles at full detail.
    const pelvicStudy=key==='pelvis-female'||key==='pelvis-male'
    // The bowel loops already have over 8,000 source triangles each.
    // Reuse the refined surface as soon as the camera stops.
    const softwarePreview=!gpu&&(pelvicStudy||key==='uterus'||key==='tubes'||
      key==='bronchi'||key==='trachea'||key==='aorta'||key==='small'||key==='colon')
    const close=!(moving&&(dense||softwarePreview))&&items.some(rounds)&&items.every(d=>(d.surfaceKey??d.key)===key)
    if(!light&&!close)return engine.draw(items,view,moving)
    // Both references use the same region names but different vertices.
    if(close)selectSurface(spineDetail?'female-spine':key)
    engine.draw(items.map(d=>{
      // Mixed scenes must not pick a preview from the other reference.
      if(d.referenceGeo&&!close)return d
      const source=d.referenceGeo?d:byName.get(d.name)
      let geo=source.preview
      if(close){
        const levels=rounds(d,view)
        if(!levels)return d
        geo=surfaces.get(d.name)
        if(!geo){
          geo=subdivide(source)
          if(levels===2)geo=subdivide(geo,.000125)
          if(d.name==='arch')alignArchRims(geo)
          surfaces.set(d.name,geo)
        }
      }
      return gpu?{...d,previewGeo:geo}:{...d,...geo}
    }),view,moving)
  }}
}
// Orthographic ray test in object space. Only candidate bounds need triangle tests.
export function pick(items,v,x,y,layer) {
  const r=v.rot,o=v.center.map((val,k)=>val+x*r[k]+y*r[k+3]),dir=r.slice(6)
  if(v.split&&x*v.extent[0]<2*(v.splitAt??.5)-1)items=items.filter(d=>d.group!=='muscles')
  // In the vessels layer, bones are translucent landmarks. Let a visible
  // vessel or the heart win first, then pick a bone in the gaps.
  return nearest(items,o,dir,layer,false)||
    (layer==='vessels'||layer==='pelvic'?nearest(items,o,dir,layer,true):'')
}
function nearest(items,o,dir,layer,background) {
  let best=-Infinity,winner=''
  outer:for(const part of items) {
    if(!articles[part.key])continue
    // In a pelvic comparison the translucent bladder is a landmark.
    // Reach the solid organs through it and ignore the surrounding bones.
    if(layer==='pelvic'&&(part.group==='skeleton'||part.group==='skin'||(part.key==='bladder')!==background))continue
    if(layer==='vessels'&&(part.group==='skeleton')!==background)continue
    if(layer==='all'&&part.group==='muscles')continue
    let start=-2,end=2
    for(let k=0;k<3;k++){
      const d=dir[k]
      // A parallel ray on a box face stays on that face at every depth.
      if(d===0){
        if(o[k]<part.min[k]||o[k]>part.max[k])continue outer
        continue
      }
      const m=(part.min[k]-o[k])/d, M=(part.max[k]-o[k])/d
      start=Math.max(start,Math.min(m,M));end=Math.min(end,Math.max(m,M))
      if(start>end)continue outer
    }
    const penalty=layer==='all' ? part.group==='skeleton'?.42:part.group==='vessels'?.16:0 : 0
    if(end-penalty<best)continue
    const V=part.vertices,I=part.indices,[dx,dy,dz]=dir
    for(let j=0;j<I.length;j+=3) {
      const a=I[j]*7,b=I[j+1]*7,c=I[j+2]*7
      const ax=V[a],ay=V[a+1],az=V[a+2]
      const bx=V[b]-ax,by=V[b+1]-ay,bz=V[b+2]-az,cx=V[c]-ax,cy=V[c+1]-ay,cz=V[c+2]-az
      const px=dy*cz-dz*cy,py=dz*cx-dx*cz,pz=dx*cy-dy*cx
      const det=bx*px+by*py+bz*pz
      if(Math.abs(det)<1e-12)continue
      const tx=o[0]-ax,ty=o[1]-ay,tz=o[2]-az
      const u=(tx*px+ty*py+tz*pz)/det
      if(u<0||u>1)continue
      const qx=ty*bz-tz*by,qy=tz*bx-tx*bz,qz=tx*by-ty*bx
      const w=(dx*qx+dy*qy+dz*qz)/det
      if(w<0||w+u>1)continue
      const t=(cx*qx+cy*qy+cz*qz)/det-penalty
      if(t>best){best=t;winner=layer==='parts'?part.name:part.key}
    }
  }
  return winner
}
