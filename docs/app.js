import { mountJourney } from './journeys.js'
import { startLibrary, icon, syncSaves, remember, searchDialog } from './library.js'
import { ui, language, languages } from './locale.js'
import { A, anatomy, database, section, sections, current, urlFor } from './sections.js'

const $ = selector => document.querySelector(selector)
const $$ = selector => [...document.querySelectorAll(selector)]
const stage=$('#stage'),pop=$('#dialog'),article=$('#article')
function setPressed(el,value){
  el.setAttribute('aria-pressed',String(value))
  if(el.id==='spin'){
    const state=$('#playbackState')
    const text=anatomy?(value?ui.rotating:ui.rotationPaused):(value?ui.playing:ui.paused)
    if(state.textContent!==text)state.textContent=text
  }
}
const label=(selector,text)=> {const el=$(selector); el.title=text; el.setAttribute('aria-label',text)}
let player, focus='', toast, returnLabel, returnControl
let copyToast
function dismissCopy(){
  if(copyToast&&toast===copyToast){
    clearTimeout(toast)
    $('#message').hidden=true
  }
  copyToast=undefined
}
function notice(text){
  const m=$('#message')
  m.textContent=text
  m.hidden=false
  clearTimeout(toast)
  toast=setTimeout(()=>m.hidden=true,3400)
  return toast
}

const creator=`<footer class="creator" lang="en">
  <span>Created by <strong>Kostyantyn Pshenychnyy</strong></span>
  <span class="profiles">
    <a href="https://github.com/pshenok" target="_blank" rel="noopener noreferrer">GitHub</a>
    <a href="https://www.linkedin.com/in/k-pshenychnyy/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
  </span>
</footer>`

function init(){
  document.documentElement.lang=ui.lang
  document.title=current?.title?current.title+' — Wiki3D':ui.site
  document.querySelector('meta[name=description]').content=ui.description
  document.body.dataset.section=section
  for(const el of $$('[data-i]'))el.outerHTML=icon(el.dataset.i)
  if(Object.keys(languages).length>1){
    const select=document.createElement('select')
    select.setAttribute('aria-label',ui.language)
    for(const [k,locale] of Object.entries(languages))select.add(new Option(locale.name,k,false,k===language))
    select.onchange=()=>{
      try{localStorage.setItem('wiki3d-locale',select.value)}catch{}
      const url=new URL(location.href)
      url.searchParams.set('lang',select.value)
      location.assign(url)
    }
    $('.right').prepend(select)
  }
  label('#search',ui.discover.search)
  label('#help',ui.help)
  label('[data-close]',ui.close)
  startLibrary(notice)
  if(!section){
    $('#library .shelf').insertAdjacentHTML('beforeend',creator)
    return
  }
  stage.hidden=false
  if(!anatomy){stage.classList.add('scene');$('#space').classList.add('pending')}
  for(const [selector,key] of Object.entries({'#zin':'zoomIn','#zout':'zoomOut','#reset':'reset','#expand':'fullScreen','#tags':'labels','#context':'context'}))label(selector,ui[key])
  for(const [selector,key] of Object.entries({'#layers':'layers','#model':'canvas','.tools':'controls'}))$(selector).setAttribute('aria-label',ui[key])
  $('#space').setAttribute('aria-label',current.title)
  $('#layers').hidden=!anatomy
  $('#info').hidden=anatomy
  $('#fit').hidden=!anatomy
  $('#catalog span').before(ui.articles)
  $('#catalog span').textContent=Object.keys(A).length
  $('#home').append(ui.home)
  $('.subject').textContent=current.field
  $('h1').textContent=current.title
  for(const [selector,key] of Object.entries({'#layers h2':'layers','#tags span':'labels','#context span':'context'}))$(selector).textContent=ui[key]
  if(!anatomy){
    $('#note').textContent=current.note||''
    if(current.legend)$('#guide').innerHTML=Object.entries(current.legend).map(([k,v])=>'<span><i class="element '+k+'"></i>'+v+'</span>').join('')
  }
}

function visit(path){
  const dest=database[path]
  if(dest.group===section)openPart(dest.id)
  else location.assign(urlFor(dest.group,dest.id))
}
function linkGroup(title,items,cross=false){
  if(!items.length)return ''
  return '<h3>'+title+'</h3><div class="links">'+items.map(k=>{
    const a=database[k]
    const s=sections[a.group]
    const copy=cross?icon(s.icon)+'<span><small>'+s.title+'</small>'+a.name+'</span>':a.name
    return '<button data-path="'+k+'">'+copy+'</button>'
  }).join('')+'</div>'
}
function openPart(key,push=true,state={}){
  if(!Object.hasOwn(A,key))return
  dismissCopy()
  if(pop.open)pop.close()
  // Anatomy rebuilds its labels on return. Keep the original part ID.
  if(!focus){
    returnLabel=document.activeElement.closest('#labels button')?.dataset.key
    returnControl=document.activeElement.closest('#comparePelvis')
  }
  focus=key
  const a=A[key]
  if(push&&location.hash!=='#'+key)history.pushState({...state,key},'',urlFor(section,key))
  document.title=a.name+' — Wiki3D'
  stage.classList.add('reading')
  $('#home').hidden=false
  $('#tags').hidden=true
  article.hidden=false
  const details=a.body
    ? a.body.split('\n\n').map((p,i)=>'<p class="'+(i?'detail':'lead')+'">'+p+'</p>').join('')
    : '<p class="lead">'+a.summary+'</p><h3>'+ui.how+'</h3><p>'+a.detail+'</p><div class="fact"><p>'+a.fact+'</p></div>'
  article.innerHTML='<div class="article-controls"><button class="cat">'+icon('BookOpen')+'<span>'+current.tab+'</span></button><button class="copyLink">'+icon('LinkPart')+'</button><button class="save">'+icon('Bookmark')+'</button><button class="close" aria-label="'+ui.close+'">'+icon('X')+'</button></div>'+
    '<div class="eyebrow">'+a.system+'</div><h2 tabindex="-1">'+a.name+'</h2><div class="latin">'+(a.latin||a.subtitle)+'</div>'+
    details+linkGroup(ui.more,a.links.filter(k=>database[k].group!==section),true)+linkGroup(ui.related,a.links.filter(k=>database[k].group===section))+
    '<div class="src">'+ui.source+' <a href="'+a.url+'" target="_blank" rel="noopener noreferrer">'+a.source+icon('ExternalLink')+'</a></div>'
  mountJourney(article,a.path)
  label('.copyLink',ui.discover.copy)
  const copyButton=$('.copyLink')
  function currentStudy(){
    const {percent,suffix=''}=player?.motionPosition??{}
    const position=(percent??'')+suffix
    // A motion link already includes its study mode (for example, @40-beat).
    const extra=position?'@'+position:(copyButton.dataset.study??'')
    return {percent,extra}
  }
  let copyRequest=0
  copyButton.onclick=async()=>{
    dismissCopy()
    // Clipboard permissions can settle after another step was copied.
    const request=++copyRequest
    const active=()=>request===copyRequest&&copyButton.isConnected&&!article.hidden&&!pop.open
    const {percent,extra}=currentStudy()
    const link=new URL(urlFor(section,key),location.href).href+extra
    try{
      await navigator.clipboard.writeText(link)
      if(!active())return
      copyToast=notice(percent==null?ui.discover.copied:'Link copied. Opens paused at '+percent+'%.')
    }catch{
      if(!active())return
      modal(percent==null?ui.discover.copy:'Copy link to this animation at '+percent+'%','<div class="copyFallback"><label>'+ui.discover.selectLink+'<input type="text" readonly></label></div>')
      const input=$('.copyFallback input')
      input.value=link
      input.focus()
      input.select()
    }
  }
  $('.save').dataset.save=a.path
  $('.article-controls .close').onclick=()=>home()
  $('.cat').onclick=()=>catalog('section')
  for(const b of $$('.links button'))b.onclick=()=>visit(b.dataset.path)
  syncSaves()
  remember(a.path)
  player?.select(focus)
  // Save the view at departure so Back restores the chosen region or
  // paused demonstration. Leave modified clicks and new tabs alone.
  const lesson=article.querySelector('.lesson-link')
  // A direct article URL renders before the anatomy module adds its
  // lesson link. Delegate so the first visit also saves the comparison.
  article.onclick=event=>{
    const lesson=event.target.closest('a.lesson-link')
    if(!lesson)return
    if(event.defaultPrevented||event.button||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
    const hash='#'+encodeURIComponent(key)+currentStudy().extra
    // Remember where a tapped link sat in the article. The controls
    // above it can change height when the lesson restores a paused view.
    // Keyboard and assistive activation return focus to the link instead.
    const lessonOffset=event.detail===0?null:lesson.offsetTop-article.scrollTop
    history.replaceState({...history.state,returnLesson:lesson.href,lessonOffset},'',hash)
    // A step hosted by this same article replaces its comparison controls.
    // Give End the same way back to the saved layers as browser Back.
    if(lesson.hash.startsWith('#'+key+'@')){
      event.preventDefault()
      history.pushState({localLesson:lesson.hash},'',lesson.href)
      openPart(key,false)
    }
  }
  article.scrollTop=0
  // Keyboard users returning to the comparison can continue with the next organ.
  const organ=key==='pelvis'&&history.state?.pelvicView?.returnOrgan
  const restoreLink=lesson&&lesson.href===state.previousURL&&history.state?.returnLesson===lesson.href
  const offset=history.state?.lessonOffset
  if(restoreLink&&Number.isFinite(offset)){
    article.scrollTop=lesson.offsetTop-offset
    // The phone may have rotated while the animation was open.
    const rect=lesson.getBoundingClientRect()
    if(rect.top<article.querySelector('.article-controls').getBoundingClientRect().bottom||
       rect.bottom>article.getBoundingClientRect().bottom)lesson.scrollIntoView({block:'center'})
  }
  const button=restoreLink&&offset==null?lesson:organ&&$$('.pelvic-key button').find(el=>el.dataset.organ===organ)
  if(button&&button.getClientRects().length){
    button.focus({preventScroll:true})
    button.scrollIntoView({block:'nearest'})
  }else article.querySelector('h2').focus({preventScroll:true})
}
function home(push=true){
  dismissCopy()
  if(pop.open)pop.close()
  const active=document.activeElement
  const restore=focus&&(article.contains(active)||active===$('#home')||active===document.body)
  focus=''
  remember(section)
  $('#home').hidden=article.hidden=true
  $('#tags').hidden=false
  stage.classList.remove('reading')
  document.title=current?.title?current.title+' — Wiki3D':ui.site
  if(push&&location.hash)history.pushState(null,'',urlFor(section))
  player?.select('')
  if(restore){
    const label=returnControl||returnLabel&&$$('#labels button').find(el=>el.dataset.key===returnLabel)
    const target=label&&label.getClientRects().length?label:$('#model')
    target.focus({preventScroll:true})
  }
  returnLabel=returnControl=undefined
}
function route(event){
  if(!section)return
  const hash=location.hash.slice(1)
  const id=anatomy?hash.split('@',1)[0]:hash
  if(Object.hasOwn(A,id))openPart(id,false,{previousURL:event?.oldURL})
  else home(false)
}
function modal(title,markup){
  $('#dialogTitle').textContent=title
  $('#modalContent').innerHTML=markup
  pop.showModal()
}

function catalog(type){searchDialog(type,visit,type==='section'?player?.shortcuts:undefined)}
function help(){
  modal(ui.help,'<section class="help">'+ui.tips.map((s,i)=>'<p class="hint">'+icon(['Hand','MousePointerClick','PersonStanding'][i])+s+'</p>').join('')+
    '<h3>'+ui.keys+'</h3><p>'+ui.keyboard+'</p><p>'+(anatomy?ui.lessonKeys:ui.modelKeys)+'</p><h3>'+ui.about+'</h3><p>'+ui.aboutText+'</p>'+
    '<h3>'+ui.credits+'</h3>'+ui.creditLines.map(p=>'<small>'+p+'</small>').join('')+creator+'</section>')
  for(const a of $$('.help a')){a.target='_blank';a.rel='noopener noreferrer'}
}
function screenButton(){
  const on=document.fullscreenElement||document.documentElement.classList.contains('immersive')
  $('#expand').innerHTML=icon(on?'Minimize':'Maximize')
  label('#expand',on?ui.exit:ui.fullScreen)
  player?.size()
}
$('#expand').onclick=async()=>{
  try{
    if(document.fullscreenElement){await document.exitFullscreen();return}
    if(document.documentElement.requestFullscreen&&!document.documentElement.classList.contains('immersive')){await document.documentElement.requestFullscreen();return}
  }catch{}
  document.documentElement.classList.toggle('immersive')
  screenButton()
}
document.addEventListener('fullscreenchange',screenButton)
$('#search').onclick=()=>catalog('search')
$('#catalog').onclick=()=>catalog('section')
$('#home').onclick=()=>{
  if(!anatomy)player?.toggleWhole()
  else home()
}
$('#help').onclick=help
$('[data-close]').onclick=()=>pop.close()
pop.onclick=e=>{const b=pop.getBoundingClientRect();if(e.target===pop&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))pop.close()}
window.addEventListener('hashchange',route)
window.addEventListener('pageshow',e=>{if(e.persisted&&pop.open)pop.close()})
// Describe the current state on focus and announce changes while operating the model.
$('#space').addEventListener('focusin',e=>{
  if(e.target.id==='model')$('#playbackState').setAttribute('aria-live','polite')
})
$('#space').addEventListener('focusout',e=>{
  if(e.target.id==='model')$('#playbackState').setAttribute('aria-live','off')
})
// Drag handlers prevent the browser's default focus change.
$('#space').addEventListener('pointerdown',e=>{
  if(e.button===0&&e.isPrimary&&!e.target.closest('#labels'))$('#model').focus({preventScroll:true})
})
window.addEventListener('keydown',e=>{
  if(pop.open||e.isComposing||e.metaKey||e.ctrlKey||e.altKey)return
  if(e.shiftKey&&e.target===$('#model')&&e.key.startsWith('Arrow')){
    e.preventDefault()
    const dx=e.key==='ArrowRight'?24:e.key==='ArrowLeft'?-24:0
    const dy=e.key==='ArrowDown'?24:e.key==='ArrowUp'?-24:0
    player?.pan(dx,dy)
    return
  }
  if(!e.shiftKey&&e.target===$('#model')){
    const control=e.key===' '?$('#spin'):e.key==='.'?$('#step'):null
    if(control){
      e.preventDefault()
      if(!e.repeat)control.click()
      return
    }
  }
  if(e.key==='Escape'&&document.documentElement.classList.contains('immersive'))$('#expand').click()
  else if(e.key==='Escape'&&focus)home()
  else if(e.key==='/'){e.preventDefault();catalog('search')}
  else player?.keyboard(e)
})
init()
route()
if(section)try{
  const api=anatomy?await import('./human.js'):await import('./viewer.js')
  player=await api.mount({$, $$, openPart, icon, notice, setPressed})
  const canvas=$('#model')
  const instructions=[ui.canvas,ui.panKey,anatomy?ui.rotateKey:ui.playKey]
  if($('#step')){
    canvas.setAttribute('aria-keyshortcuts',canvas.getAttribute('aria-keyshortcuts')+' .')
    instructions.push(ui.stepKey)
  }
  canvas.setAttribute('aria-label',instructions.join(' '))
  player.select(focus)
}catch(error){
  console.error(error)
  $('#space').classList.remove('pending')
  notice(ui.error)
}
