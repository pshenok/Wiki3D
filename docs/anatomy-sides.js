// Default to one side when the gap between paired structures would leave
// little room for detail. Left and right always refer to the model's body.
export const pairedArticles=new Map([
  ['hands','l'],['feet','l'],['forearm','l'],['humerus','l'],['deltoid','l'],['upperarm','l'],
  ['lungs',''],['kidneys',''],['clavicle',''],['scapula',''],['femur',''],['shin',''],['thigh',''],
  ['calf',''],['ribs',''],['chest',''],['back','']
])

// The five lobes have numeric mesh IDs. Keep the same colour for each
// corresponding lobe on both sides, only in the single-lung study view.
const lobes={
  lobe85:['r','f59884'],lobe86:['r','dc774c'],lobe87:['r','ab5069'],
  lobe88:['l','f59884'],lobe89:['l','ab5069']
}

export function sideView(items,key,selection,inBody){
  const side=pairedArticles.has(key)&&!inBody?selection:''
  if(!side)return {side,parts:items}
  const parts=[]
  for(const d of items){
    if(d.name.endsWith('_'+side))parts.push(d)
    else if(key==='lungs'&&lobes[d.name]?.[0]===side){
      const style=d.style.slice()
      style[1]=lobes[d.name][1]
      parts.push({...d,style})
    }
  }
  return {side,parts}
}
