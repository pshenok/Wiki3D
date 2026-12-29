import {bar,bead,box,metal,frosted,grape} from '../lib/forms.js'
import {brass,dark,steel,trim} from '../gears/parts.js'
import {red,ivory,cyan,arrow} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

const interval=2.08
const blend=(a,b,v)=>a+(b-a)*v*v*(3-2*v)
function point(track,q){
  const i=Math.min(track.length-2,Math.floor(q)),f=q-i
  return track[i].map((a,j)=>blend(a,track[i+1][j],f))
}
export function state(t){
  const q=(Math.round(t/interval*1e9)/1e9)%5
  const methane=point([[-2.928,1.599],[-1.44,1.599],[.981,1.599],[2.912,1.599],[2.912,1.599],[2.912,1.599]],q)
  const pairs=[0,1].map(j=>{
    const y=.504-j*.879
    const capture=[-1.427,y],loaded=[.91,y]
    const start=[-1.427,-1.178-j*.8]
    const ring=point([start,capture,loaded,[.91,start[1]],[-.632,start[1]],start],q)
    const end=[2.912,y]
    const gas=point([[-2.928,y],capture,loaded,end,end,end],q)
    return {ring,gas}
  })
  return {methane,pairs,loaded:q>=1&&q<=2}
}
export function create(){
  const w=exhibit([0,-.142,0,7.536,5.441,.093,.147])
  w.interval=interval
  const feed=w.detail('feed',[-2.973,2.006,0],[-.07,.655,0,7.373,3.138,.148,.119])
  const amine=w.detail('amine',[-1.386,-2.442,0],[-.196,-.524,0,6.922,4.331,-.065,.124])
  const release=w.detail('release',[3.45,1.977,0],[0,-.058,0,7.411,5.439,.023,.103])
  const shade=frosted(0x4cddca,.162),glass=frosted(0x739bdf,.143)
  box(feed,glass,1.049,2.985,1.043,-2.938,.587,0)
  box(release,glass,1.077,.952,1.043,2.912,1.599,0)
  box(release,glass,1.077,1.879,1.043,2.912,.061,0)
  for(const [p,x,levels] of [[feed,-2.938,[-.927,2.121]],[release,2.912,[-.927,1.04,2.121]]]){
    for(const y of levels)box(p,steel,1.142,.076,1.095,x,y,0)
  }
  for(const x of [-1.427,.91]){
    const p=x<0?amine:release
    box(p,shade,1.109,3.29,.73,x,-.705,-.097)
    box(p,dark,1.153,.112,.934,x,.993,0)
    box(p,dark,1.153,.112,.934,x,-2.441,0)
  }
  bar(feed,brass,.054,[-2.929,1.599,-.25],[2.912,1.599,-.25])
  const methane=bead(feed,brass,.229,0,0,0,22)
  methane.name='methane'
  const line=(p,mat,x,y,sign)=>{
    const a=arrow(p,mat,.697,.056)
    a.position.set(x,y,.056)
    a.rotation.z=-sign*Math.PI/2
  }
  line(feed,ivory,-.377,1.599,1)
  const pairs=[0,1].map(j=>{
    const y=.504-j*.879
    bar(amine,steel,.027,[-2.929,y,-.287],[2.912,y,-.287])
    line(amine,ivory,-.692,y,1)
    line(amine,cyan,.377,-1.178-j*.8,-1)
    const ring=trim(amine,cyan,.313,.068,0,0,0,28)
    ring.name='solution'+j
    const tag=j?box(amine,red,.318,.318,.242):bead(amine,metal(grape),.211,0,0,0,22)
    if(j)tag.rotation.z=Math.PI/4
    tag.name='acid'+j
    return {ring,tag}
  })
  for(const y of [-.65,-1.147,-1.646])line(release,red,2.261,y,-1)
  w.motion.push(t=>{
    const s=state(t)
    methane.position.set(...s.methane,.411)
    pairs.forEach(({ring,tag},j)=>{
      ring.position.set(...s.pairs[j].ring,.428)
      tag.position.set(...s.pairs[j].gas,.441)
    })
  })
  w.update()
  return w
}
