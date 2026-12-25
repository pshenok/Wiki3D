// Default to one side when the gap between paired structures would leave
// little room for detail. Left and right always refer to the model's body.
export const pairedArticles=new Map([
  ['hands','l'],['feet','l'],['forearm','l'],['humerus','l'],['deltoid','l'],['upperarm','l'],
  ['kidneys',''],['clavicle',''],['scapula',''],['femur',''],['shin',''],['thigh',''],
  ['calf',''],['ribs',''],['chest',''],['back','']
])

export function sideView(items,key,selection,inBody){
  const side=pairedArticles.has(key)&&!inBody?selection:''
  return {side,parts:side?items.filter(d=>d.name.endsWith('_'+side)):items}
}
