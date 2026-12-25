import { sections, database, urlFor } from './sections.js'
import { ui } from './locale.js'
import { icon } from './icons.js'

const t=ui.journeys
const $=sel=>document.querySelector(sel)

// Keep the itinerary independent of translations and the general related links.
// Article IDs double as stable deep links and progress markers.
const itineraries={
  vision:['prism','prism/spectrum','eye/lens','eye/retina','eye/nerve','neuron/axon'],
  wind:['turbine','turbine/blades','turbine/gearbox','gears/planets','turbine/generator','motor/armature'],
  shadow:['eclipse','solar/sun','eclipse/moon','eclipse/umbra','eclipse/penumbra','eclipse/earth'],
  breath:['human','human/lungs','human/heart','molecules/oxygen','cell/mitochondrion'],
  magma:['volcano','earth/mantle','volcano/reservoir','volcano/conduit','volcano/lava','earth/crust'],
  leaf:['plant','solar/sun','plant/chloroplast','molecules/co2','molecules/oxygen'],
  hearing: ["ear","speaker/cone","speaker/air","ear/eardrum","ear/ossicles","ear/cochlea","ear/nerve"],
  flight: ["jet","turbine/blades","jet/fan","jet/compressor","jet/combustor","jet/turbine","jet/nozzle"],
  structure: ["carbon","polyhedra/tetrahedron","shapes/tetrahedral","carbon/diamond","carbon/graphite","carbon/fullerene"],
  light: ["sun","sun/core","sun/radiation","sun/convection","sun/photosphere","moon/sunlight","moon/phases"],
  growth: ["seed","seed/coat","seed/cotyledons","seed/root","seed/shoot","plant/chloroplast"],
  ratios: ["bicycle","bicycle/chainring","bicycle/chain","bicycle/sprocket","clock/gears","clock/minute","clock/hour"],
  counting: ["bits","abacus/places","bits/weights","gates/xor","adder/sum","adder/carry","cpu/alu"],
  arches: ["arena","arch/stones","arch/abutments","aqueduct/arches","arena/arcades","gothic/buttress"],
  pixels: ["rgb","rgb/grid","rgb/elements","rgb/mix","eye/retina"],
  keys: ["piano","piano/key","piano/hammer","piano/string","strings/first","piano/damper"],
  pairs: ["pluto","pluto/charon","pluto/barycenter","pluto/locking","binary/orbits","binary/curve"],
  oxygen: ["alveoli","human/bronchi","alveoli/bronchiole","alveoli/sacs","alveoli/capillaries","alveoli/exchange","blood/red"],
  underground: ["aquifer","watercycle/precipitation","soil/topsoil","aquifer/recharge","aquifer/confining","aquifer/well"],
  probability: ["galton","galton/pegs","galton/path","galton/bins","pascal/edges","pascal/rows","galton/distribution"],
  pollination: ["bee","flower/anther","bee/legs","flower/stigma","flower/style","flower/ovary","seed/coat"],
  carbonchain: ["polymer","alkanes/butane","alkanes/branched","polymer/linear","polymer/branched","polymer/network"],
  lift: ["bascule","bascule/leaf","bascule/counterweight","crane/counterweight","elevator/sheave","elevator/weight"],
  waterpower: ["waterwheel","waterwheel/flume","waterwheel/buckets","waterwheel/axle","belt/driver","belt/belt","belt/driven"],
  bows: ["rainbow","prism/white","refraction/normal","rainbow/entry","rainbow/reflection","rainbow/spectrum"],
  stormcloud: ["storm","watercycle/evaporation","clouds/cumulus","storm/updraft","storm/downdraft","storm/anvil"],
  wings: ["penguin","feather/shaft","feather/vane","owl/wings","penguin/flippers","penguin/feet"],
  measure: ["hourglass","sundial/style","sundial/shadow","hourglass/neck","hourglass/sand","clock/balance"],
  aircraft: ["balloon","balloon/burner","balloon/envelope","airplane/engines","airplane/wings","helicopter/rotor"],
  levers: ["scissors","scissors/handles","scissors/hinge","wheelbarrow/axle","wheelbarrow/load","bascule/pivot"],
  shadows: ["transit", "eclipse/moon", "transit/star", "transit/crossing", "transit/curve", "binary/curve"],
  parity: ["rule90", "gates/xor", "rule90/seed", "rule90/xor", "pascal/parents", "pascal/sum", "rule90/pattern"],
  tinyfruit: ["strawberry", "flower/ovary", "dandelion/achene", "dandelion/pappus", "strawberry/achenes", "strawberry/flesh"],
  turning: ["scotch", "scotch/crank", "scotch/pin", "scotch/yoke", "spring/mass", "spring/energy"],
  imaging: ["pinhole", "pinhole/object", "pinhole/hole", "pinhole/image", "optics/lens", "eye/retina"],
  oceanmoons: ["europa", "europa/ice", "europa/ocean", "enceladus/crust", "enceladus/stripes", "enceladus/jets"],
  workshop: ["micrometer", "vise/handle", "vise/slide", "micrometer/frame", "micrometer/spindle", "micrometer/thimble"],
  paths: ["breadth", "breadth/source", "breadth/queue", "breadth/path", "kruskal/weights", "kruskal/cycle", "kruskal/vertices"],
  bodystrings: ["violin", "violin/strings", "violin/bridge", "guitar/bridge", "guitar/top", "harp/strings", "harp/body"],
  twist: ["torsion", "torsion/staggered", "torsion/eclipsed", "torsion/rotation", "bonds/double", "alkenes/cis", "alkenes/trans"],
  swimmers: ["bluecrab", "bluecrab/paddles", "lobster/fan", "squid/mantle", "scallop/muscle", "manatee/paddle"],
  shutoff: ["ballvalve", "pump/outlet", "checkvalve/seat", "checkvalve/flap", "gatevalve/gate", "ballvalve/bore", "butterflyvalve/disk"],
  sway: ["taipei", "eiffel/legs", "pisa/base", "taipei/mass", "taipei/cables", "taipei/dampers"],
  flux: ["induction", "solenoid/turns", "induction/magnet", "induction/emf", "transformer/core", "transformer/secondary"],
  diodes: ["rectifier", "scope/time", "junction/depletion", "rectifier/diode", "rectifier/output", "charging/storage"],
  gearreduction: ["geartrain", "geartrain/driver", "geartrain/cluster", "geartrain/driven", "wormdrive/worm", "wormdrive/wheel"],
  legload: ["knee", "hip/socket", "hip/head", "knee/femur", "knee/shin", "ankle/talus", "ankle/heel"],
  tailtools: ["stegosaurus", "diplodocus/tail", "stegosaurus/plates", "stegosaurus/spikes", "ankylosaurus/armor", "ankylosaurus/club"],
  sunpower: ["juno", "hubble/arrays", "juno/wings", "voyager/power", "voyager/dish"],
  distanceaxis: ["inertia", "torque/pivot", "torque/arm", "torque/weights", "inertia/sliders", "inertia/spin"],
  wavepaths: ["seismic", "pulses/right", "seismic/compress", "seismic/shear", "tsunami/source", "tsunami/shoal"],
  writteninrock: ["burial", "burial/buried", "rocktypes/sedimentary", "burial/cast", "falls/notch", "burial/exposed"],
  slicematch: ["napkin", "cavalieri/straight", "cavalieri/lean", "napkin/thin", "napkin/middle", "napkin/wide"],
  billshapes: ["spoonbill", "hummingbird/bill", "spoonbill/bill", "flamingo/bill", "pelican/pouch"],
  metalmoves: ["rolling", "forging/billet", "rolling/output", "extrusion/die", "deepdraw/sheet", "stretchform/grips"],
  pressurestory: ["gaslaws", "gasbox/path", "gasbox/walls", "gaslaws/boyle", "gaslaws/fixed"],
  graphorders: ["depthwalk", "breadth/queue", "depthwalk/stack", "traversals/pre", "traversals/mid", "traversals/post"],
  doublecurves: ["saddle", "hyperboloid/rulings", "saddle/first", "saddle/second", "helicoid/line", "helicoid/rim"],
  crystalcity: ["atomium", "atomium/spheres", "atomium/links", "atomium/center", "packing/body", "neighbors/eight"],
  earlyimages: ["magiclantern", "daguerreotype/lens", "daguerreotype/boxwork", "daguerreotype/plate", "magiclantern/lamp", "magiclantern/slide", "magiclantern/barrel"],
  leafwater: ["stoma", "roottip/hairs", "stem/bundles", "leaf/vein", "stoma/guard", "stoma/pore"],
  proteinroute: ["golgistack", "cellcore/nucleolus", "endoplasmic/rough", "endoplasmic/lumen", "golgistack/cis", "golgistack/trans", "cell/membrane"],
  needletoear: ["gramophone", "gramophone/platter", "gramophone/needle", "gramophone/horn", "soundwave/air", "soundwave/marker", "ear/eardrum"],
  wetair: ["lakeeffect", "lakeeffect/water", "lakeeffect/plume", "leewaves/ridge", "leewaves/lens", "valleyfog/pool", "valleyfog/fog"],
  orbitmap: ["orbitplanes", "orbitplanes/low", "orbitplanes/polar", "orbitplanes/fixed", "lagrange/line", "webb/shield"],
  cargopath: ["bulker", "containership/stacks", "bulker/cover", "bulker/hold", "hoppercar/slope", "hoppercar/gates", "haultruck/body"],
  islandwater: ["reefs", "barrierisland/beach", "barrierisland/marsh", "reefs/fringe", "reefs/barrier", "reefs/atoll"],
  reeds: ["bassoon", "saxophone/neck", "bassoon/reed", "bassoon/boot", "flute/head", "flute/pads", "saxophone/keys"]
}
export const routes=Object.entries(itineraries).map(([id,[cover,...steps]])=>({
  id,cover,steps,...t[id],tint:sections[cover].tint
}))
export const featuredRoute=routes[0]
export function stepURL(route,i=0){
  const {group,id}=database[route.steps[i]]
  return urlFor(group)+'&journey='+route.id+'#'+id
}
export function resolveStop(path,query){
  const name=new URLSearchParams(query).get('journey')
  const route=routes.find(r=>r.id===name)
  const i=route?.steps.indexOf(path)??-1
  return i<0?null:{route,i}
}

const local=new Map()
const key=r=>'wiki3d-route-'+r.id
export function progress(r){
  let state=local.get(r.id)
  try{state=JSON.parse(localStorage.getItem(key(r)))??state}catch{}
  const at=r.steps.indexOf(state?.path)
  const done=at>=0&&state?.done===true
  const resume=at>=0&&!done
  return {done,resume,at:resume?at:0,action:done?t.replay:resume?t.resume:t.start}
}
function record(r,i,done=false){
  const state={path:r.steps[i],done}
  local.set(r.id,state)
  try{localStorage.setItem(key(r),JSON.stringify(state))}catch{}
}
const status=(i,r)=>t.stop+' '+(i+1)+' '+t.of+' '+r.steps.length
const statusText=r=>r.steps.length+' '+t.stops
const image=(id)=>'<img src="covers/'+id+'.webp" alt="" loading="lazy" draggable="false">'
const listLink='?view=journeys'
function openDialog(title,html){
  const pop=$('#dialog')
  $('#dialogTitle').textContent=title
  const body=$('#modalContent')
  body.innerHTML=html
  body.scrollTop=0
  if(!pop.open)pop.showModal()
  return body
}
function itinerary(r,here=-1){
  const p=progress(r)
  const parts=r.steps.map((path,i)=>{
    const a=database[path]
    return '<a class="routeStop" href="'+stepURL(r,i)+'" '+(i===here?'aria-current="step"':'')+'>'+
      '<span>'+image(a.group)+'</span><div><small>'+t.stop+' '+(i+1)+' · '+sections[a.group].title+'</small><b>'+a.name+'</b></div>'+
      (here===i?icon('Focus'):'')+'</a>'
  }).join('')
  const copy=ui.discover
  const body=openDialog(r.title,'<section class="journeyPanel"><p>'+r.description+'</p>'+
    '<div class="routeShare">'+
    (here>0?'<button data-stop>'+icon('LinkPart')+copy.copyStop+'</button>':'')+
    '<button>'+icon('LinkPart')+copy.copyJourney+'</button>'+
    '<span id="shareFeedback" role="status"></span>'+
    '<div class="copyFallback" hidden><input type="text" aria-labelledby="shareFeedback" readonly></div></div>'+
    '<div class="routeStops">'+parts+
    '</div><div class="checkNav"><a href="'+listLink+'">'+t.all+'</a>'+
    (here<0?'<a class="primary" href="'+stepURL(r,p.at)+'">'+p.action+'</a>':'<a href="'+stepURL(r)+'">'+t.replay+'</a>')+'</div></section>')
  if(here<0){
    const dialog=$('#dialog')
    const opener=$('[data-toc="'+r.id+'"]')
    const action=body.querySelector('.checkNav .primary')
    // Follow progress from another tab without replacing the open dialog.
    function refreshAction(event){
      if(event.key!==null&&event.key!==key(r))return
      const latest=progress(r)
      action.href=stepURL(r,latest.at)
      action.textContent=latest.action
    }
    window.addEventListener('storage',refreshAction)
    dialog.addEventListener('close',()=>{
      window.removeEventListener('storage',refreshAction)
      if(dialog.open||opener.isConnected)return
      // The catalog may have been rebuilt or filtered since opening.
      const button=$('[data-toc="'+r.id+'"]')
      const target=button||$('#routeStatus')
      target.focus()
    },{once:true})
  }
  const share=body.querySelector('.routeShare')
  const buttons=share.querySelectorAll('button')
  for(const button of buttons)button.onclick=async()=>{
    if(button.hasAttribute('aria-disabled'))return
    const current=button.hasAttribute('data-stop')
    const link=body.querySelector(current?'.routeStop[aria-current]':'.routeStop').href
    for(const b of buttons)b.setAttribute('aria-disabled','true')
    const feedback=share.querySelector('[role="status"]')
    const fallback=share.querySelector('.copyFallback')
    const initialFocus=document.activeElement
    feedback.textContent=''
    fallback.hidden=true
    try{
      await navigator.clipboard.writeText(link)
      feedback.textContent=current?copy.stopCopied:copy.journeyCopied
    }catch{
      if(!share.isConnected||!$('#dialog').open)return
      feedback.textContent=current?copy.selectStop:copy.selectJourney
      const input=fallback.querySelector('input')
      input.value=link
      fallback.hidden=false
      // Clipboard permission can resolve after the reader has tabbed to a stop.
      if(document.activeElement===initialFocus){
        input.focus()
        input.select()
      }
    }finally{
      for(const b of buttons)b.removeAttribute('aria-disabled')
      const active=document.activeElement
      if(share.isConnected&&active!==initialFocus&&body.contains(active)){
        active.scrollIntoView({block:'nearest'})
      }
    }
  }
  body.querySelectorAll('a').forEach(a=>a.onclick=()=>$('#dialog').close())
}
function quiz(r,i){
  const q=r.quiz
  const body=openDialog(t.question,'<section class="journeyPanel"><h3>'+q.ask+'</h3>'+
    q.choices.map(choice=>'<button class="choice"><span></span>'+choice+'</button>').join('')+
    '<div id="feedback" role="status"></div><div class="checkNav"><button id="review">'+t.contents+'</button><a href="'+listLink+'">'+t.all+'</a></div></section>')
  body.querySelector('#review').onclick=()=>itinerary(r,i)
  const choices=[...body.querySelectorAll('.choice')]
  choices.forEach((button,n)=>button.onclick=()=>{
    const yes=n===q.correct
    button.classList.add(yes?'rightAnswer':'wrongAnswer')
    button.querySelector('span').innerHTML=icon(yes?'Check':'X')
    $('#feedback').innerHTML='<strong>'+(yes?t.done:t.retry)+'</strong><p>'+q.hints[n]+'</p>'
    if(!yes)return
    record(r,i,true)
    choices.forEach(b=>b.disabled=true)
    $('#dialogTitle').textContent=r.title
    const next=routes[(routes.indexOf(r)+1)%routes.length]
    body.querySelector('.checkNav').innerHTML='<a href="'+listLink+'">'+t.all+'</a><a class="primary" href="'+stepURL(next,progress(next).at)+'">'+t.onward+'</a>'
    body.querySelector('.primary').focus({preventScroll:true})
    $('#feedback').scrollIntoView({block:'nearest'})
  })
}
export function routeSubjects(route){
  return [...new Set(route.steps.map(path=>sections[database[path].group].category))]
}
export function filterJourneys(subject='',status='',source=routes){
  return source.filter(route=>{
    if(subject&&!routeSubjects(route).includes(subject))return false
    const {done,resume}=progress(route)
    return !status || (done?'done':resume?'resume':'new')===status
  })
}
export function renderJourneys(){
  const lib=$('#library')
  document.title=t.label+' — Wiki3D'
  document.body.classList.add('browsing')
  lib.hidden=false
  const copy=ui.discover
  const query=new URLSearchParams(location.search)
  const subjects=new Set(routes.flatMap(routeSubjects))
  const options=Object.entries(copy.filters).filter(([id])=>subjects.has(id))
  const statuses=[['resume',t.active],['done',t.complete],['new',copy.unseen]]
  const picker=(id,label,items,all)=>'<select id="'+id+'" aria-label="'+label+'"><option value="">'+all+'</option>'+
    items.map(([k,name])=>'<option value="'+k+'">'+name+'</option>').join('')+'</select>'
  lib.innerHTML='<section class="shelf routeShelf"><h1>'+t.label+'</h1><p>'+t.intro+'</p>'+
    '<div class="routeFilters">'+picker('routeSubject',copy.subjects,options,copy.subjectsLink)+
    picker('routeStatus',copy.progress,statuses,copy.allProgress)+'<span role="status" id="routeCount"></span></div>'+
    '<div class="routeEmpty" hidden><p>'+copy.noRoutes+'</p><button>'+copy.resetFilters+'</button></div><ul class="routeGrid"></ul></section>'
  const subject=$('#routeSubject'),state=$('#routeStatus')
  const key=query.get('subject')
  subject.value=subjects.has(key)?key:''
  state.value=statuses.some(([k])=>k===query.get('progress'))?query.get('progress'):''
  function paint(){
    const selected=filterJourneys(subject.value,state.value)
    $('#routeCount').textContent=selected.length+' / '+routes.length
    $('.routeEmpty').hidden=!!selected.length
    $('.routeGrid').innerHTML=selected.map(r=>{
      const p=progress(r)
      const href=stepURL(r,p.at)
      const meta=p.done?icon('Check')+t.complete:p.resume?status(p.at,r):icon('Journey')+statusText(r)
      return '<li class="routeCard" data-cover="'+r.cover+'" style="--tint:'+r.tint+'">'+
        '<a class="routeCover" href="'+href+'" aria-label="'+r.title+'">'+image(r.cover)+'<span>'+meta+'</span></a>'+
        '<div class="routeBody"><h2><a href="'+href+'">'+r.title+'</a></h2><p>'+r.description+'</p>'+
        '<div class="routeNav"><a href="'+href+'">'+p.action+'</a><button data-toc="'+r.id+'">'+icon('List')+t.contents+'</button></div></div></li>'
    }).join('')
    for(const b of lib.querySelectorAll('[data-toc]'))b.onclick=()=>itinerary(routes.find(r=>r.id===b.dataset.toc))
  }
  function apply(){
    for(const [key,input] of [['subject',subject],['progress',state]]){
      if(input.value)query.set(key,input.value)
      else query.delete(key)
    }
    history.replaceState(history.state,'','?'+query)
    paint()
  }
  subject.onchange=state.onchange=apply
  $('.routeEmpty button').onclick=()=>{subject.value=state.value='';apply();subject.focus()}
  paint()
}
export function mountJourney(article,path){
  const cur=resolveStop(path,location.search)
  article.classList.toggle('guided',!!cur)
  if(!cur){
    const recommended=routes.find(r=>r.steps.includes(path))
    if(recommended){
      const a=document.createElement('a')
      a.className='routeLink'
      a.href=stepURL(recommended,progress(recommended).at)
      a.innerHTML=icon('Journey')+'<span><small>'+t.partOf+'</small>'+recommended.title+'</span>'
      article.querySelector('.src').before(a)
    }
    return
  }
  const {route:r,i}=cur
  const p=progress(r)
  if(!p.done||i===0)record(r,i)
  const prev=i?'<a href="'+stepURL(r,i-1)+'">'+t.back+'</a>':''
  const next=i+1<r.steps.length?
    '<a class="primary" href="'+stepURL(r,i+1)+'">'+t.next+'</a>':
    '<button class="primary" id="check">'+t.question+'</button>'
  const guide=document.createElement('div')
  guide.className='observe'
  guide.textContent=r.prompts[i]
  article.querySelector('.latin').after(guide)
  const text=document.createElement('div')
  text.className='guideScroll'
  while(article.firstChild)text.append(article.firstChild)
  article.append(text)
  article.insertAdjacentHTML('beforeend','<nav class="guideBar" aria-label="'+r.title+'">'+
    '<div class="guideProgress"><span style="width:'+(100*(i+1)/r.steps.length)+'%"></span></div>'+
    '<button class="outline" title="'+t.contents+'">'+icon('Journey')+'<span><b>'+r.title+'</b><small>'+status(i,r)+'</small></span></button>'+
    prev+next+'</nav>')
  article.querySelector('.outline').onclick=()=>itinerary(r,i)
  if($('#check'))$('#check').onclick=()=>quiz(r,i)
}
