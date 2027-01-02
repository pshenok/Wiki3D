import {ui,articles,languages,language} from './locale.js'
import {topics,bridges} from './topics.js'
export {bridges}

export const sections=Object.fromEntries(Object.entries(topics).map(([key,[category,icon,tint]])=>{
  const data=ui[key]
  const load=key==='human' ? undefined : ()=>import('./'+key+'/index.js')
  return [key,{tab:data.title,compact:data.title,...data,category,icon,tint,load,articles:articles[key]}]
}))

export const params=new URLSearchParams(globalThis.location?.search)
const selected=params.get('section')
const legacy=!selected&&Object.hasOwn(articles.human,globalThis.location?.hash?.slice(1))
export const section=Object.hasOwn(sections,selected)?selected:legacy?'human':''
export const current=sections[section]
export const anatomy=section==='human'
export const database={}
for(const [group,subject] of Object.entries(sections)){
  for(const [id, a] of Object.entries(subject.articles)){
    const path=group+'/'+id
    database[path]={...a,id,group,path,system:a.system||subject.field,links:a.related.map(other=>group+'/'+other)}
  }
}
for(const [a,b] of bridges) {
  const missing=[a,b].find(path=>!Object.hasOwn(database,path))
  if(missing!==undefined)throw new Error(`Cannot link "${a}" and "${b}": article "${missing}" does not exist.`)
  database[a].links.push(b)
  database[b].links.push(a)
}
export const A = Object.fromEntries(Object.keys(current?.articles||{}).map(id=>[id,database[section+'/'+id]]))
export function urlFor(group,id=''){
  const lang=Object.keys(languages).length>1?'&lang='+encodeURIComponent(language):''
  return '?section='+encodeURIComponent(group)+lang+(id?'#'+encodeURIComponent(id):'')
}
