import {bird,ink,white,slate} from '../lib/avian.js'
const {abs}=Math
export function create(){
  const {detail,egg,face,bill,fold,legs,finish}=bird(1.13,0.18)
  const beak=detail('bill',0,1.271,1.924,3.231)
  const head=detail('crest',.214,1.942,.12,2.494)
  const body=detail('band',.546,.015,.546,2.967)
  const blue=0x426380,deep=0x253d59
  egg(body,blue,-.387,-.183,.877,1.363,.977,.718)
  egg(body,white,-.516,.284,.758,1.248,.803,.746)
  egg(body,blue,.041,.304,.893,.483,.974,.163)
  egg(body,white,.482,.223,.85,.39,.888)
  fold(body,-.48,-.694,.741,1.438,.902,blue,deep)
  for(let i=-2;i<=2;i++)egg(body,deep,-1.539,-1.721,.144,.112,.969,.691,.158*i)
  face(head,1.327,.347,.941,blue,deep)
  for(let i=-5;i<=5;i++){
    const q=abs(i)
    egg(head,i%2?blue:deep,2.021-q*.088,-.113,.186,.241,1.037-.076*q,-.202-.047*(i%3),.131*i)
  }
  for(const d of [-1,1])egg(head,white,1.344,.974,.112,.09,.205,.044,d*.687)
  bill(beak,.914,2.012,t=>[1.231-.056*t,.378*(1-t),.409*(1-t),.255*(1-t)],ink,0x3d4d5d)
  legs(body,slate,.329,-1.181,-.23,-1.753)
  return finish()
}
