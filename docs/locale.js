import { journeys } from './locales/en/journeys.js'
import * as base from './locales/en/index.js'
import { discover, newTopics } from './locales/en/discover.js'

export const languages={ en:{name:'English'} }
const query=new URLSearchParams(globalThis.location?.search)
let saved
try {saved=localStorage.getItem('wiki3d-locale')}catch{}
const requested=query.get('lang') || saved
export const language=Object.hasOwn(languages,requested) ? requested : 'en'

export function mergeLocale(defaults, fields) {
  if(fields===undefined)return defaults
  if(typeof defaults!=='object'||Array.isArray(defaults))return fields
  const result={}
  for(const [key,value] of Object.entries(defaults))result[key]=mergeLocale(value,fields[key])
  return result
}
const patch=await languages[language].load?.()
const defaults={...base.ui,...newTopics,discover,journeys}
export const ui={...mergeLocale(defaults,patch?.ui),lang:language}
export const human=mergeLocale(base.human,patch?.human)
export const articles=Object.fromEntries(Object.keys(base).filter(k=>k!=='ui').map(id=>[id,mergeLocale(base[id],patch?.[id])]))
