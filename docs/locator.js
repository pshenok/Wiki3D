// Molecule label anchors sit below the atoms to leave bonds visible.
export function locatePart(point,section,target,camera){
  if(section==='molecules')point.setFromMatrixPosition(target.matrixWorld)
  else point.fromArray(target.userData.anchor||[0,0,0]).applyMatrix4(target.matrixWorld)
  return point.project(camera)
}

// Short portrait views have room for a caption under Overview.
// Leave the full centre column free for the cervical vertebrae.
export function spineSideCaption(w,h){
  if(w<300||w>760||h<165||h>240)return null
  return {x:w*.21,y:h*.46,width:Math.min(132,w*.36)}
}

// Keep the caption still as the part moves. Only the leader and ring track it.
export function createLocator(space,radiusFor=()=>9){
  let radius=9
  const el=document.createElement('div')
  el.className='locator'
  el.hidden=true
  el.setAttribute('aria-hidden','true')
  // Outline the same geometry on bright and dark surfaces without blurring the canvas.
  el.innerHTML='<svg><use href="#locator-mark"/><g id="locator-mark"><line/><circle r="9"/></g></svg><span></span>'
  // During counting the highlight already identifies the part. Put its
  // number inside the ring so a long leader never crosses the other arms.
  let badge
  function setNumber(number){
    if(number!=null&&!badge){
      badge=document.createElementNS('http://www.w3.org/2000/svg','text')
      badge.setAttribute('text-anchor','middle')
      badge.setAttribute('dy','.35em')
      badge.style.cssText='fill:#ffdf88;stroke:none;font-weight:700;font-size:13px'
      el.querySelector('svg').append(badge)
    }
    if(badge){
      line.style.visibility=number==null?'':'hidden'
      badge.textContent=number??''
      ring.style.fill=number==null?'':'#091729'
    }
  }
  select.setNumber=setNumber
  const stage=space.parentElement
  stage.append(el)
  const label=el.querySelector('span'),line=el.querySelector('line'),ring=el.querySelector('circle')
  let fullName,shortName
  let lastX,lastY
  let width,height,cx,cy,halfWidth,halfHeight,tooTall
  function select(name,color=''){
    el.style.setProperty('--locator-color',color)
    label.textContent=name
    fullName=name
    shortName=''
    label.style.overflowWrap=''
    el.hidden=true
    width=0
  }
  function pointAt(x,y,w,h,vertical=false){
    el.hidden=!(x>=0&&x<=w&&y>=0&&y<=h)
    if(el.hidden)return
    const nextRadius=radiusFor()
    if(nextRadius===radius&&x===lastX&&y===lastY&&w===width&&h===height)return
    if(nextRadius!==radius){
      radius=nextRadius
      ring.setAttribute('r',radius)
    }
    lastX=x
    lastY=y
    if(w!==width||h!==height){
      width=w
      height=h
      const home=document.querySelector('#home').getBoundingClientRect()
      const box=space.getBoundingClientRect()
      const parent=stage.getBoundingClientRect()
      // The viewer reserves a strip above the canvas for the caption.
      el.style.left=(box.left-parent.left)+'px'
      el.style.top=(box.top-parent.top)+'px'
      el.style.width=w+'px'
      el.style.height=h+'px'
      const tools=stage.querySelector('.tools').getBoundingClientRect()
      const left=home.right-box.left+6
      const right=(tools.left>home.right?Math.min(box.right,tools.left):box.right)-box.left-6
      cx=Math.max(w/2,(left+right)/2)
      if(vertical&&w/2-left>=125)cx=w/2
      cy=home.top-box.top+home.height/2
      const side=shortName?spineSideCaption(w,h):null
      if(side){cx=side.x;cy=side.y}
      label.style.left=cx+'px'
      label.style.top=cy+'px'
      const available=side?.width??Math.max(0,Math.min(250,2*(cx-left),2*(right-cx)))
      label.hidden=false
      // Use the matching plain-language region name when the longest
      // word would split beside Overview. Recheck on orientation changes.
      if(shortName){
        label.textContent=fullName
        label.style.maxWidth='none'
        label.style.width='min-content'
        if(label.offsetWidth>available)label.textContent=shortName
        label.style.width=''
      }
      label.style.maxWidth=available+'px'
      halfWidth=label.offsetWidth/2
      halfHeight=label.offsetHeight/2
      tooTall=halfHeight>home.top-parent.top+home.height/2-2||!!shortName&&label.scrollWidth>label.clientWidth
    }
    // A vertical leader can pass between paired structures. Keep its start
    // inside the caption as the target rotates away from the centre.
    const reach=vertical?Math.max(0,halfWidth-12):0
    const startX=Math.max(cx-reach,Math.min(cx+reach,x))
    const dx=startX-x,dy=cy-y,d=Math.hypot(dx,dy)
    // Never cover the selected point, even when it passes under the caption.
    label.hidden=tooTall||Math.abs(dy)<halfHeight+14&&Math.abs(cx-x)<halfWidth+14
    line.style.display=label.hidden?'none':''
    line.setAttribute('x1',startX)
    line.setAttribute('y1',cy)
    line.setAttribute('x2',x+radius*dx/(d||1))
    line.setAttribute('y2',y+radius*dy/(d||1))
    ring.setAttribute('cx',x)
    ring.setAttribute('cy',y)
    if(badge?.textContent)badge.setAttribute('transform',`translate(${x} ${y})`)
  }
  // Button and keyboard zoom have no pointer position. Use the visible
  // ring, or let the camera fall back to its default when off screen.
  function zoomOrigin(left=0,top=0){
    return el.hidden?[]:[lastX-left,lastY-top]
  }
  function selectRegion(name,compact,color){
    select(name,color)
    shortName=compact
    label.style.overflowWrap='normal'
  }
  return {select,selectRegion,pointAt,zoomOrigin}
}
