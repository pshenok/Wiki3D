import { sections, params, section, database, urlFor, bridges } from './sections.js'
import { ui } from './locale.js'
import { featured as featuredTopics } from './topics.js'
import { routes, featuredRoute, stepURL, progress, renderJourneys } from './journeys.js'
const featured=[featuredRoute.id,...featuredTopics]
import { icon } from './icons.js'
export { icon }
const text=ui.discover
const $=sel=>document.querySelector(sel)
const glyphs={paleo:'Fossil',electronics:'Pulse',life:'Leaf',earth:'Globe',tech:'Box',space:'Orbit',physics:'Atom',chem:'Flask',math:'Prism',arch:'Temple',digital:'Chip',music:'Instrument',objects:'Lightbulb',wildlife:'Paw',tools:'Wrench',transport:'Bus',weather:'Cloud'}
const tabs={explore:'Compass',journeys:'Journey',saved:'Bookmark',recent:'History'}
const topics=Object.keys(sections)
const counts=key=>Object.keys(sections[key].articles).length
const total=key=>counts(key)+' '+(counts(key)===1?text.part:text.parts)
const target=path=>urlFor(...path.split('/'))
const topic=path=>path.split('/')[0]
const keyFor={saved:'wiki3d-saves',recent:'wiki3d-recent'}
const mode=section?'':(['journeys','recent','saved'].includes(params.get('view'))?params.get('view'):'explore')
const read=(key,backup=null,storage='localStorage')=>{
  try{return JSON.parse(window[storage].getItem(key))??backup}catch{return backup}
}
function write(key,value,storage='localStorage'){
  try{window[storage].setItem(key,JSON.stringify(value));return true}catch{return false}
}
const valid=entry=>Object.hasOwn(sections,entry)||Object.hasOwn(database,entry)
function readList(key){
  const legacy=key==='saved'?read('forma-1',[]):[]
  const items=read(keyFor[key],Array.isArray(legacy)?legacy.map(id=>'human/'+id):[])
  return Array.isArray(items)?[...new Set(items.filter(v=>typeof v==='string'&&valid(v)))]:[]
}
const shelf={saved:readList('saved'),recent:readList('recent')}
const isSaved=path=>shelf.saved.includes(path)
let showMessage=()=>{}
function change(kind,list){
  shelf[kind]=list
  if(!write(keyFor[kind],list))showMessage(ui.temporary)
}
export function remember(path){
  const group=topic(path)
  change('recent',[path,...shelf.recent.filter(k=>topic(k)!==group)].slice(0,60))
}
export function syncSaves(){
  for(const el of document.querySelectorAll('[data-save]')){
    const path=el.dataset.save
    const value=isSaved(path)
    const title=database[path]?.name||sections[path]?.title
    el.setAttribute('aria-pressed',String(value))
    el.setAttribute('aria-label',(value?ui.remove:ui.save)+' · '+title)
    el.title=value?ui.remove:ui.save
  }
}
function pin(path,css=''){
  return '<button data-save="'+path+'" class="pin '+css+'">'+icon('Bookmark')+'</button>'
}
function focusSaved(index,selector='.pin'){
  const tiles=$('#tiles').children
  const tile=tiles[Math.min(index,tiles.length-1)]
  const next=tile?tile.querySelector(selector):$('#nothing a')
  next.focus({preventScroll:true})
  next.scrollIntoView({block:'nearest'})
}
function offerUndo(path,index){
  $('#undoSave')?.remove()
  const bar=document.createElement('div')
  bar.id='undoSave'
  bar.dataset.index=index
  const title=database[path]?.name||sections[path].title
  bar.innerHTML='<span></span><button class="undo"></button><button class="dismiss">'+icon('X')+'</button>'
  const undo=bar.querySelector('.undo'),dismiss=bar.querySelector('.dismiss')
  bar.querySelector('span').textContent=text.removed+' · '+title
  undo.textContent=text.undo
  undo.setAttribute('aria-label',text.undo+' · '+title)
  dismiss.setAttribute('aria-label',ui.close)
  function finish(restore){
    bar.remove()
    if(restore&&!isSaved(path)){
      const saved=shelf.saved.slice()
      saved.splice(index,0,path)
      change('saved',saved)
      paint()
    }
    focusSaved(index)
  }
  undo.onclick=()=>finish(true)
  dismiss.onclick=()=>finish(false)
  $('#library').after(bar)
  undo.focus({preventScroll:true})
}
function setup(){
  const returnUrl=read('wiki3d-from',null,'sessionStorage')
  const browseLink=section&&returnUrl&&/^\?(?:category|view|sort|limit|feature|lang)=/.test(returnUrl)?'?'+new URLSearchParams(returnUrl):'./'
  $('#topnav').setAttribute('aria-label',ui.subjects)
  $('#topnav').innerHTML=Object.entries(tabs).map(([id,glyph])=>'<a id="nav-'+id+'" '+(id===mode?'aria-current="page" ':'')+'href="'+(id==='explore'?browseLink:'?view='+id)+'" aria-label="'+text[id]+'">'+icon(glyph)+'<span>'+text[id]+'</span></a>').join('')
  $('#search span').textContent=text.search
  const short=document.createElement('small')
  short.textContent=text.shortSearch
  $('#search').append(short)
  $('.brand').href='./'
  if(section){
    const button=$('#pin')
    button.innerHTML=icon('Bookmark')
    button.dataset.save=section
    button.className='pin'
    const related=$('#relatedTopics')
    related.title=related.ariaLabel=text.nextTopic
    related.onclick=()=>searchDialog('related')
  }
  document.addEventListener('click',event=>{
    const b=event.target.closest('[data-save]')
    if(!b)return
    const path=b.dataset.save
    const index=shelf.saved.indexOf(path)
    change('saved',index>=0?shelf.saved.filter(item=>item!==path):[path,...shelf.saved])
    if(mode==='saved'){
      paint()
      if(index>=0)offerUndo(path,index)
    }else syncSaves()
  })
  const sync=event=>{
    const saved=readList('saved')
    const previous=shelf.saved
    shelf.saved=saved
    // Outside Saved, bookmarking only changes the buttons. Keep focused links in place.
    if(mode!=='saved'&&(event?.key===keyFor.saved||event?.key==='forma-1')){
      syncSaves()
      return
    }
    shelf.recent=readList('recent')
    if(mode==='saved'){
      // Opening a model in another tab updates Recent, not the saved cards.
      if(saved.length===previous.length&&saved.every((path,i)=>path===previous[i]))return
      const active=document.activeElement
      const tile=active.closest('#tiles .tile')
      const path=tile?.querySelector('.pin').dataset.save
      const newIndex=saved.indexOf(path)
      if(newIndex>=limit){
        limit=Math.ceil((newIndex+1)/batch)*batch
        updateURL()
      }
      const undo=active.closest('#undoSave')
      const empty=active.matches('#nothing a')
      $('#undoSave')?.remove()
      paint()
      if(tile){
        const index=newIndex>=0?newIndex:previous.indexOf(path)
        focusSaved(index,active.matches('.itemLink')?'.itemLink':'.pin')
      }else if(undo)focusSaved(Number(undo.dataset.index))
      else if(empty)focusSaved(0,'.itemLink')
      else if(active===$('#loadMore')&&active.hidden)focusSaved(saved.length-1,'.itemLink')
      return
    }
    if(mode==='recent')paint()
    if(mode==='journeys')renderJourneys()
    if(mode==='explore'){if(slide===0)feature(0);paint()}
    syncSaves()
  }
  window.addEventListener('storage',sync)
  window.addEventListener('pageshow',e=>{if(e.persisted)sync()})
  syncSaves()
}
let category=Object.hasOwn(text.filters,params.get('category'))?params.get('category'):''
let sort=['name','size'].includes(params.get('sort'))?params.get('sort'):''
let layout=read('wiki3d-view')==='list'?'list':'grid'
let slide=Math.max(0,featured.indexOf(params.get('feature')))
const batch=20
let limit=Math.max(batch,Math.min(mode==='explore'?topics.length:shelf[mode]?.length||0,Math.trunc(Number(params.get('limit')))||0))
const filters=['',...Object.keys(text.filters).filter(id=>topics.some(k=>sections[k].category===id))]
function updateURL(){
  const state=mode==='explore'?{category,sort,feature:slide?featured[slide]:''}:{}
  for(const [key,value] of Object.entries({...state,limit:limit>batch?limit:''})){
    if(value)params.set(key,value);else params.delete(key)
  }
  history.replaceState(history.state,'',params.size?'?'+params:location.pathname)
}
function cover(k){
  return '<img draggable="false" alt="" decoding="async" loading="lazy" src="covers/'+k+'.webp">'
}
function card(path){
  const k=topic(path),a=database[path],s=sections[k]
  return '<li class="tile" data-topic="'+k+'" style="--tint:'+s.tint+'">'+
    '<a class="itemLink" href="'+target(path)+'"><div class="art">'+cover(k)+'</div>'+
    '<div class="tilecopy"><h3>'+(a?.name||s.title)+'</h3><p>'+(a?s.title:s.field)+'<i></i>'+(a?text.part:total(k))+'</p></div></a>'+pin(path)+'</li>'
}
function paint(){
  let records=mode==='explore'?topics.filter(k=>!category||sections[k].category===category):shelf[mode].slice()
  if(mode==='explore'){
    const unseen=records.filter(id=>!shelf.recent.some(entry=>topic(entry)===id))
    const pool=unseen.length?unseen:records.filter(id=>id!==topic(shelf.recent[0]||''))
    const bag=pool.length?pool:records
    $('#random').href=urlFor(bag[Math.floor(Math.random()*bag.length)])
  }
  if(mode==='explore'&&sort==='name')records.sort((a,b)=>sections[a].title.localeCompare(sections[b].title,ui.lang))
  if(mode==='explore'&&sort==='size')records.sort((a,b)=>counts(b)-counts(a))
  $('#num').textContent=records.length
  $('#tiles').className=layout
  $('#tiles').innerHTML=records.slice(0,limit).map(card).join('')
  $('#tiles').hidden=!records.length
  $('#loadMore').hidden=limit>=records.length
  $('#loadMore').textContent=text.more+' ('+Math.min(batch,Math.max(0,records.length-limit))+')'
  $('#nothing').hidden=!!records.length
  if($('#erase'))$('#erase').hidden=!records.length
  if(!records.length)$('#nothing').innerHTML=icon(tabs[mode])+'<h2>'+(mode==='saved'?text.emptySaved:text.emptySeen)+'</h2><p>'+(mode==='saved'?text.addSaved:text.emptyText)+'</p><a class="primary" href="./">'+text.back+'</a>'
  for(const b of document.querySelectorAll('[data-category]'))b.setAttribute('aria-pressed',String(category===b.dataset.category))
  for(const b of document.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',String(layout===b.dataset.view))
  syncSaves()
}
function starfield(canvas){
  const ctx=canvas.getContext('2d')
  const w=canvas.width=2112,h=canvas.height=800
  let seed=941
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296
  for(let i=0;i<4600;i++){
    const x=rand()*w,y=rand()*h,r=.32+rand()**8*1.45
    const lum=(.18+rand()*.77)*Math.min(.92,x/w*1.6+.045)
    if(r>1.39){
      const g=ctx.createRadialGradient(x,y,0,x,y,13)
      g.addColorStop(0,'rgba(133,193,254,'+lum*.7+')')
      g.addColorStop(1,'rgba(114,186,255,0)')
      ctx.fillStyle=g;ctx.fillRect(x-13,y-13,26,26)
    }
    ctx.fillStyle='rgba('+(rand()>.93?'255,231,200':'217,234,255')+','+lum+')'
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
  }
}
function feature(n){
  slide=(n+featured.length)%featured.length
  const entry=featured[slide],hero=$('#feature')
  const route=entry===featuredRoute.id?featuredRoute:null
  const k=route?route.cover:entry,s=sections[k],p=route&&progress(route)
  const action=route?icon('Journey')+p.action:icon('Box')+text.try
  const caption=route?ui.journeys.guide+' · '+route.steps.length+' '+ui.journeys.stops:icon('Sparkles')+text.hero
  const desc=route?route.description:text.featureText[k]
  const title=route?route.title:s.title
  const href=route?stepURL(route,p.at):urlFor(k)
  hero.dataset.topic=k
  hero.style.setProperty('--tint',s.tint)
  $('#focusTopic').innerHTML='<a href="'+href+'" class="featureLink"><span class="featureArt"><img fetchpriority="high" src="covers/'+k+'.webp" alt=""></span>'+
    '<div class="headline"><div class="kicker">'+caption+'</div><h2>'+title+'</h2>'+
    '<p>'+desc+'</p><div class="primary">'+action+'</div></div></a>'
  for(const [i,button] of [...$('#dots').children].entries())button.setAttribute('aria-current',String(i===slide))
  updateURL()
}
function buildHero(){
  $('#feature').innerHTML='<canvas class="universe" aria-hidden="true"></canvas><div id="focusTopic" aria-live="polite"></div>'+
    '<div class="pager"><div id="dots">'+featured.map(k=>'<button aria-label="'+(sections[k]?.title||featuredRoute.title)+'"></button>').join('')+
    '</div><button id="prev" aria-label="'+text.prev+'">'+icon('ChevronLeft')+'</button><button id="next" aria-label="'+text.next+'">'+icon('Next')+'</button></div>'
  starfield($('.universe'))
  $('#next').onclick=()=>feature(slide+1)
  $('#prev').onclick=()=>feature(slide-1)
  for(const [i,b] of [...$('#dots').children].entries())b.onclick=()=>feature(i)
  let start,swiping=false
  $('#feature').addEventListener('touchstart',e=>{start=e.touches[0];swiping=false},{passive:true})
  $('#feature').addEventListener('touchend',e=>{
    if(!start)return
    const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY
    if(Math.abs(dx)>48&&Math.abs(dx)>1.4*Math.abs(dy)){swiping=true;feature(slide+(dx<0?1:-1))}
  },{passive:true})
  $('#feature').addEventListener('click',e=>{if(swiping){swiping=false;e.preventDefault()}},true)
  feature(slide)
}
function render(){
  const library=$('#library'),all=mode==='explore'
  document.body.classList.add('browsing')
  document.title=all?ui.site:text[mode]+' — Wiki3D'
  library.hidden=false
  library.innerHTML='<div class="shelf">'+(all?'<section id="feature" aria-label="'+text.hero+'"></section>':'')+
    '<section id="topics"><div class="shelfTitle"><h1>'+(all?'<span class="wideTitle">'+text.browse+'</span><span class="smallTitle">'+text.topics+'</span>':text[mode])+'<span id="num"></span></h1>'+
    (all?'<a id="random" aria-label="'+text.surprise+'" title="'+text.surprise+'">'+icon('Shuffle')+'<span>'+text.surprise+'</span></a><label id="sort">'+icon('Sort')+'<span></span><select aria-label="'+text.sort+'"><option value="">'+text.defaultOrder+'</option><option value="name">'+text.aToZ+'</option><option value="size">'+text.bySize+'</option></select></label>':'')+
    (mode==='recent'?'<button id="erase">'+text.clear+'</button>':'')+
    '<div id="display">'+['grid','list'].map(view=>'<button data-view="'+view+'" aria-label="'+text[view]+'" title="'+text[view]+'">'+icon(view==='grid'?'Grid':'List')+'</button>').join('')+'</div></div>'+
    (all?'<div class="filterwrap"><div id="filters" role="group" aria-label="'+text.subjects+'">'+filters.map(id=>'<button data-category="'+id+'">'+(id?icon(glyphs[id]||'Box')+text.filters[id]:text.all)+'</button>').join('')+'</div><button id="subjects" aria-haspopup="dialog" aria-label="'+text.jump+'" title="'+text.jump+'" hidden>'+icon('Next')+'</button></div>':'')+
    '<ul id="tiles"></ul><div id="nothing" hidden></div><button id="loadMore">'+text.more+'</button></section></div>'
  if(all){
    buildHero()
    const selector=$('#sort select')
    selector.value=sort
    const syncSort=()=>$('#sort span').textContent=selector.selectedOptions[0].textContent
    syncSort()
    selector.onchange=()=>{sort=selector.value;syncSort();updateURL();paint()}
    const row=$('#filters'), trigger=$('#subjects')
    // Offer a full list on any screen where the subject chips overflow.
    const measure=()=>{
      const inset=parseFloat(getComputedStyle(row).paddingLeft)
      const last=row.lastElementChild
      trigger.hidden=last.offsetLeft+last.offsetWidth+inset<=row.parentElement.clientWidth+1
    }
    new ResizeObserver(measure).observe(row.parentElement)
    document.fonts.ready.then(measure)
    trigger.onclick=()=>{
      const pop=$('#dialog')
      $('#dialogTitle').textContent=text.jump
      $('#modalContent').innerHTML='<div class="subjectIndex">'+filters.map(id=>{
        const count=topics.filter(k=>!id||sections[k].category===id).length
        return '<button aria-pressed="'+(category===id)+'">'+icon(id?glyphs[id]||'Box':'Grid')+(id?text.filters[id]:text.all)+'<span>'+count+'</span></button>'
      }).join('')+'</div>'
      pop.querySelectorAll('.subjectIndex button').forEach((button,i)=>{
        button.onclick=()=>{pop.close();row.children[i].click()}
      })
      pop.showModal()
    }
    for(const b of document.querySelectorAll('[data-category]')){
      const center=()=>$('#filters').scrollTo({left:b.offsetLeft-($('#filters').clientWidth-b.offsetWidth)/2,behavior:'instant'})
      b.onclick=()=>{
        category=b.dataset.category;limit=batch;updateURL();paint();center()
        const top=library.getBoundingClientRect().top-$('#topics').getBoundingClientRect().top
        if(top>0)library.scrollTop-=top+14
      }
      if(category&&category===b.dataset.category)center()
    }
  }
  for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>{
    layout=b.dataset.view;write('wiki3d-view',layout);paint()
  }
  if($('#erase'))$('#erase').onclick=()=>{change('recent',[]);paint()}
  $('#loadMore').onclick=()=>{
    const previous=limit
    limit+=batch
    updateURL()
    paint()
    const first=$('#tiles').children[previous]
    if(first){
      first.querySelector('a').focus({preventScroll:true})
      first.scrollIntoView({block:'nearest'})
    }
  }
  paint()
  const memo=read('wiki3d-position',{},'sessionStorage')
  if(memo.url===location.search&&document.referrer.startsWith(location.origin))library.scrollTop=Number(memo.y)||0
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href*="section="]')
    if(a){
      write('wiki3d-position',{url:location.search,y:library.scrollTop},'sessionStorage')
      write('wiki3d-from',all?location.search:'','sessionStorage')
    }
  },true)
}
export function startLibrary(notice){
  showMessage=notice
  setup()
  if(mode==='journeys')renderJourneys()
  else if(!section)render()
}


// Match labels and formulas first. Also let readers find the object by the words
// in its article, without making the user scroll past the entire article index.
export const fold=s=>s.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f'’]/g,'').replace(/[-‐–—\s]+/g,' ').trim()

const humanTitles=new Set(topics.map(k=>fold(sections[k].title)).filter(title=>title.startsWith('human ')))
const journeyTitles=new Set(routes.map(r=>fold(r.title)))
// Keep decimal points and formula symbols while accepting pasted titles and questions.
const locationQuestion=/^(?:where is|where are|wheres) (.+?)(?: located)?$/
function searchTerm(raw){
  const phrase=fold(raw).replace(/[“”"«»?!]|\.(?= |$)/g,'').trim()
  if(!phrase)return raw.trim()
  if(ui.lang!=='en')return phrase
  // “How do we hear?” matches “How we hear”. Keep other questions intact.
  const title=phrase.replace(/^(how|why) do /,'$1 ')
  if(journeyTitles.has(title))return title
  const question=phrase.match(/^how (?:does|do) (.+) work$/)||
    phrase.match(/^(?:what is|what are|whats) (.+)$/)||
    phrase.match(locationQuestion)
  const subject=question?question[1].replace(/^(?:a|an|the) /,''):phrase
  const part=subject.replace(/^(?:my|our|your) /,'')
  if(part!==subject){
    // “My eyes” refers to the human eye even when an animal has an exact “Eyes” label.
    const human='human '+(singularTopic(part)||part)
    if(humanTitles.has(human))return human
  }
  return part
}
const irregularTopicPlurals=new Map([['octopuses','octopus'],['teeth','tooth'],['leaves','leaf']])
// Try singular forms against model names and IDs. Keep the original query
// for exact matches, article text and formulas.
function singularTopic(query){
  if(ui.lang!=='en')return ''
  const irregular=irregularTopicPlurals.get(query)
  if(irregular)return irregular
  if(!/[a-z]{3}s$/.test(query)||/(ss|us|is)$/.test(query))return ''
  if(/[^aeiou]ies$/.test(query))return query.slice(0,-3)+'y'
  if(/(ch|sh|ss|x|o)es$/.test(query))return query.slice(0,-2)
  return query.slice(0,-1)
}
// Human articles often name a pair or a group. Match a single member
// without stemming Latin endings such as pancreas or humerus.
const singlePart=new Map([
  ['arteries','artery'],['ovaries','ovary'],['bronchi','bronchus'],
  ['lungs','lung'],['kidneys','kidney'],['ribs','rib'],['veins','vein']
])
// Short labels on the body can differ from their article headings.
// Keep ambiguous labels local unless the reader asks about their body.
const bodyLabels=new Map(Object.entries(ui.short).map(([id,label])=>[id,fold(label)]))
// A child may ask about a whole limb, or just the end of one.
// Only expand these regions in the body catalog or a personal query.
const bodyRegions=new Map([
  ['arm',['upperarm','forearm']],['lower arm',['forearm']],
  ['leg',['thigh','shin','calf']],['upper leg',['thigh']],['lower leg',['shin','calf']],
  ['finger',['hands']],['toe',['feet']],['calf muscle',['calf']]
])
const bodyPlurals=new Map([['feet','foot'],['toes','toe'],['calves','calf']])
function humanPart(row,query,singular,bodyContext){
  if(ui.lang!=='en'||!row.a||row.k!=='human')return false
  if(row.name===query||row.name===singular||singlePart.get(row.name)===query)return true
  if(row.a.id==='calf'&&query==='calves')return true
  if(!bodyContext)return false
  const label=bodyLabels.get(row.a.id)
  const part=bodyPlurals.get(query)||singular||query
  if(bodyRegions.get(part)?.includes(row.a.id))return true
  return label===query||label===part||part==='intestine'&&row.name.endsWith(' intestine')
}
let index
function getIndex(){
  if(index)return index
  const collator=new Intl.Collator(ui.lang)
  return index=[...topics,...Object.keys(database)].map(path=>{
    const k=topic(path),a=database[path],s=sections[k]
    const title=a?.name||s.title
    const fields=a?[a.system,a.subtitle,a.latin,s.title,k==='human'?ui.short[a.id]:'']:[s.field,text.filters[s.category],s.keywords]
    return {path,k,a,title,name:fold(title),lead:fold((a?.subtitle||'').split('·')[0]),tags:fold(fields.join(' ')),body:a?fold([a.summary,a.detail,a.fact,a.body].join(' ')):''}
  }).sort((a,b)=>collator.compare(a.title,b.title)||collator.compare(sections[a.k].title,sections[b.k].title))
}
// Alphabetize the text index once. Keep equal-score results in that order
// so search only needs to sort a handful of relevance levels per keystroke.
export function matches(raw,scope='',kind=''){
  const query=searchTerm(raw)
  const singular=singularTopic(query)
  const locate=ui.lang==='en'&&locationQuestion.test(fold(raw))
  const personal=ui.lang==='en'&&/\b(?:my|our|your) /.test(fold(raw))
  const words=query.split(/\s+/).filter(Boolean)
  const buckets=new Map()
  for(const row of getIndex()){
    const {a,k,tags,name,body}=row
    if(scope&&(!a||k!==scope))continue
    if(kind==='topics'&&a||kind==='articles'&&!a)continue
    let rank=0
    if(query){
      // A bare “ovary” still finds the flower article by exact title.
      // “My ovary” asks for the corresponding human structure.
      const part=humanPart(row,query,singular,personal||scope==='human')
      if(part&&personal)rank=105
      else if(name===query)rank=100
      else if(part)rank=90
      else if(!a&&k===query)rank=95
      else if(!a&&singular&&(name===singular||k===singular))rank=92
      else if(name.startsWith(query))rank=85
      else if(!a&&singular&&name.endsWith(' '+singular))rank=80
      else if(name.includes(query))rank=70
      // A short article label such as CO₂ precedes incidental keyword matches.
      else if(row.lead===query)rank=68
      else if(tags.startsWith(query))rank=65
      else if(tags.includes(query))rank=55
      else if(words.every(w=>name.includes(w)||tags.includes(w)))rank=48
      else if(query.length>2&&words.every(w=>name.includes(w)||tags.includes(w)||body.includes(w)))rank=15
      else continue
    }
    if(!a)rank++
    if(!buckets.has(rank))buckets.set(rank,[])
    buckets.get(rank).push(locate&&k==='human'&&a?{...row,locate:true}:row)
  }
  return [].concat(...[...buckets.keys()].sort((a,b)=>b-a).map(key=>buckets.get(key)))
}
// Keep lesson results in the local catalog so a title search elsewhere
// still leads to the same article. Match whole word starts, including
// partial input, without treating "arm" as a match for "forearm".
export function motionMatches(raw,shortcuts){
  const query=fold(raw)
  if(query.length<2)return []
  const words=query.split(/\s+/)
  return shortcuts.flatMap(({label,terms,subject},motion)=>{
    const tags=fold(label+' '+terms+' 3D').split(/\s+/)
    // Avoid flooding short searches such as "an" with every animation.
    if(query.length>=4)tags.push('animations','movements')
    return words.every(word=>tags.some(tag=>tag.startsWith(word)))?[{title:label,subject,motion}]:[]
  })
}

export function searchDialog(type='search',visit,shortcuts=[],initialQuery=''){
  const local=type==='section',related=type==='related'
  const pop=$('#dialog')
  const heading=local?currentName():related?text.nextTopic:ui.search
  function currentName(){return sections[section].title}
  $('#dialogTitle').textContent=heading
  let recommended=[]
  if(related){
    for(const [a,b] of bridges){
      if(topic(a)===section)recommended.push(topic(b))
      if(topic(b)===section)recommended.push(topic(a))
    }
    recommended=[...new Set(recommended)]
  }
  $('#modalContent').innerHTML=(related?'':'<label class="inputBox">'+icon('Search')+
    '<input id="query" autocomplete="off" spellcheck="false" aria-label="'+ui.search+'" placeholder="'+(local?ui.search:text.searchHint)+'"><button id="clearSearch" hidden aria-label="'+text.clearSearch+'">'+icon('X')+'</button></label>')+
    (!related&&!local?'<div class="kinds">'+[['',text.allResults],['topics',text.topics],['articles',ui.articles],['journeys',text.journeys]].map(([k,name])=>'<button data-kind="'+k+'">'+name+'</button>').join('')+'</div>':'')+
    (related?'':'<div id="searchStatus" role="status" aria-atomic="true"></div>')+
    '<div id="results"></div>'
  let bar
  if(shortcuts.length){
    bar=document.createElement('div')
    bar.className='motionShortcuts'
    bar.setAttribute('role','group')
    bar.setAttribute('aria-label','Explore movement in 3D')
    for(const {label,start} of shortcuts){
      const button=document.createElement('button')
      button.innerHTML=icon('Play')
      button.append(label)
      button.onclick=start
      bar.append(button)
    }
  }
  const input=$('#query'), list=$('#results'), status=$('#searchStatus')
  if(input)input.value=initialQuery
  let pos=-1,filter='',loadMore,resultCount=0
  // Rotation can rewrap every row above the keyboard selection. Leave a
  // manually scrolled list alone until the next arrow key.
  let navigating=false
  for(const event of ['wheel','pointerdown'])list.addEventListener(event,()=>{navigating=false},{passive:true})
  const resize=new ResizeObserver(()=>{
    if(!list.isConnected||!pop.open)return
    const selecting=navigating&&document.activeElement===input
    const row=list.querySelector(selecting?'.chosen':':focus')
    row?.scrollIntoView({block:'nearest'})
  })
  resize.observe(list)
  pop.addEventListener('close',()=>resize.disconnect(),{once:true})
  // Arrow keys keep focus in the input. Include the subject to distinguish identical titles.
  function announce(){
    if(!status)return
    const row=list.querySelector('.chosen')
    const message=row
      ? [row.querySelector('b').textContent,row.querySelector('small').textContent,
         (pos+1)+' '+ui.journeys.of+' '+resultCount].join(', ')
      : resultCount?text.matches+' '+resultCount
      : local?text.noLocalResult+'. '+text.searchAllHint:text.noResult
    if(status.textContent!==message)status.textContent=message
  }
  function refresh(){
    navigating=false
    let show=24
    loadMore=null
    const q=input?.value||''
    const items=related?recommended.map(id=>getIndex().find(i=>i.path===id)):filter==='journeys'?[]:matches(q,local?section:'',filter)
    if(!local&&!related&&(filter==='journeys'||(!filter&&q.trim()))){
      const term=searchTerm(q)
      const words=term.split(/\s+/)
      const extras=routes.filter(r=>{
        const fields=fold(r.title+' '+r.description+' '+r.steps.map(path=>database[path].name).join(' '))
        return words.every(w=>fields.includes(w))
      }).map(r=>({journey:r,k:r.cover,title:r.title}))
      const first=extras.filter(({title})=>fold(title).startsWith(term))
      items.unshift(...first)
      items.push(...extras.filter(row=>!first.includes(row)))
    }
    if(bar){
      const lessons=motionMatches(q,shortcuts)
      // Keep a matching article title first as the reader types.
      const term=searchTerm(q)
      const first=items.length&&(items[0].name.startsWith(term)||humanPart(items[0],term,singularTopic(term),local))?1:0
      items.splice(first,0,...lessons)
    }
    if(input)$('#clearSearch').hidden=!input.value
    for(const b of pop.querySelectorAll('[data-kind]'))b.setAttribute('aria-pressed',String(b.dataset.kind===filter))
    pos=q&&items.length?0:-1
    function renderRow({a,k,path,title,journey,motion,subject,locate},i){
      if(motion!==undefined)return '<button class="result'+(pos===i?' chosen':'')+'" data-motion="'+motion+'">'+
        '<span class="badge" style="--tint:'+sections[section].tint+'">'+cover(section)+'</span>'+
        '<span><b>'+title+'</b><small>3D animation · '+subject+'</small></span>'+icon('Play')+'</button>'
      const s=sections[k]
      if(journey)return '<a class="result'+(pos===i?' chosen':'')+'" href="'+stepURL(journey,progress(journey).at)+'"><span class="badge" style="--tint:'+s.tint+'">'+cover(k)+'</span><span><b>'+title+'</b><small>'+text.journeys+' · '+journey.steps.length+' '+ui.journeys.stops+'</small></span>'+icon('Journey')+'</a>'
      if(k==='human'&&a&&a.id==='calf')title=ui.short.calf+' ('+title+')'
      return '<a class="result'+(pos===i?' chosen':'')+'" href="'+target(path)+(locate?'@body':'')+'" data-path="'+path+'"><span class="badge" style="--tint:'+s.tint+'">'+cover(k)+'</span><span><b>'+title+'</b><small>'+(a?s.title+' · '+(locate?ui.context:a.subtitle||a.system):s.field+' · '+total(k))+'</small></span>'+(isSaved(path)?icon('BookmarkCheck'):a?'':icon('Box'))+'</a>'
    }
    list.innerHTML=items.slice(0,show).map(renderRow).join('')
    if(!items.length){
      const action=local?'<button class="primary">'+icon('Search')+text.search+'</button>':'<p>'+text.hint+'</p>'
      list.innerHTML='<div class="empty"><h3>'+(local?text.noLocalResult:text.noResult)+'</h3>'+action+'</div>'
      if(local)list.querySelector('button').onclick=()=>searchDialog('search',visit,[],q)
    }
    if(items.length>show){
      const moreButton=document.createElement('button')
      moreButton.className='moreMatches'
      function updateCount(){
        moreButton.textContent=text.more+' ('+(items.length-show)+')'
      }
      loadMore=()=>{
        const start=show
        show+=24
        const html=items.slice(start,show).map((item,i)=>renderRow(item,start+i)).join('')
        moreButton.insertAdjacentHTML('beforebegin',html)
        if(show>=items.length){moreButton.remove();loadMore=null}
        else updateCount()
        return list.querySelectorAll('.result')[start]
      }
      moreButton.onclick=()=>{
        const next=loadMore()
        list.querySelector('.chosen')?.classList.remove('chosen')
        pos=-1
        if(status)status.textContent=''
        next.focus({preventScroll:true})
        next.scrollIntoView({block:'nearest'})
      }
      updateCount()
      list.append(moreButton)
    }
    if(bar&&!q.trim())list.prepend(bar)
    list.scrollTop=0
    resultCount=items.length
    announce()
  }
  for(const b of pop.querySelectorAll('[data-kind]'))b.onclick=()=>{filter=b.dataset.kind;refresh();input.focus()}
  list.onclick=e=>{
    const lesson=e.target.closest('[data-motion]')
    if(lesson)return shortcuts[lesson.dataset.motion].start()
    const a=e.target.closest('[data-path]')
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
    if(!a){if(e.target.closest('a'))pop.close();return}
    const path=a.dataset.path
    if(visit&&topic(path)===section&&database[path]){e.preventDefault();visit(path,a.hash.endsWith('@body'))}
    else pop.close()
  }
  refresh()
  if(!pop.open)pop.showModal()
  if(!input)return
  input.focus()
  $('#clearSearch').onclick=()=>{input.value='';refresh();input.focus()}
  input.oninput=()=>{refresh()}
  input.onkeydown=e=>{
    if(e.isComposing||!['ArrowDown','ArrowUp','Enter'].includes(e.key))return
    e.preventDefault()
    if(e.key==='Enter'&&e.repeat)return
    const rows=list.getElementsByClassName('result')
    if(e.key==='ArrowDown'&&pos===rows.length-1)loadMore?.()
    if(!rows.length){
      if(local&&e.key==='Enter')list.querySelector('.empty button').click()
      return
    }
    if(e.key==='Enter'){rows[Math.max(0,pos)].click();return}
    pos=Math.max(0,Math.min(rows.length-1,pos+(e.key==='ArrowDown'?1:-1)))
    list.querySelector('.chosen')?.classList.remove('chosen')
    rows[pos].classList.add('chosen')
    navigating=true
    rows[pos].scrollIntoView({block:'nearest'})
    announce()
  }
}
