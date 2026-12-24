import {box,tau,stone,trim,warm,dark,slate,round,onCircle,exhibit} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,1.02,0,7.27,6.46,0.24,0.92])
  const bench=w.detail('bench',[-2.4,0.36,0.6],[-1.83,0.61,0.36,4.7,3.61,-0.1,0.86])
  const vaults=w.detail('vaults',[1.04,0.23,0.13],[0,0.38,0,4.34,3.29,0.27,1.17])
  const posts=w.detail('posts',[-1.39,1.51,-1.36],[0,1,0,5.4,4.6,0.35,0.58])
  round(bench,trim,3.35,.26,0,-.14,0)
  round(bench,stone,2.96,.082,0,0,0)
  onCircle(bench,54,3.099,(g,i,a)=>{
    if(a<.65||a>tau-.65)return
    box(g,trim,.379,1.43,.35,0,.72,0)
    box(g,stone,.357,.13,.38,0,1.45,0)
    box(g,warm,.337,.37,.521,0,.22,-.41)
    if(i%2===0)box(g,dark,.254,.345,.04,0,.921,-.186)
  })
  for(const s of [-1,1]){
    for(const v of [-1,1]){
      const x=s*1.46,z=v*1.37
      round(posts,slate,.279,.13,x,.12,z)
      round(posts,dark,.159,2.1,x,1.21,z,.142,14)
      box(vaults,warm,.138,.28,1.447,s*.956+v*.335,.161,0)
      box(vaults,warm,.81,.28,.12,s*.956,.16,v*.772)
    }
    box(vaults,dark,.571,.03,1.48,s*.956,.06,0)
  }
  round(vaults,warm,.37,.19,0,.12,.02)
  round(vaults,slate,.283,.211,0,.12,.02)
  return w
}
