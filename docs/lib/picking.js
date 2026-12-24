// Meshes can move between article groups or disappear during playback.
// Resolve the current parent chain only for actual ray hits.
export function picker(targets){
  const groups=new Map(),meshes=new Set()
  for(const [id,target] of Object.entries(targets)){
    groups.set(target,id)
    target.traverse(node=>{if(node.isMesh)meshes.add(node)})
  }
  const candidates=[...meshes]
  return ray=>{
    for(const {object} of ray.intersectObjects(candidates,false)){
      let owner=''
      for(let node=object;node;node=node.parent){
        if(!node.visible){owner='';break}
        if(!owner&&groups.has(node))owner=groups.get(node)
      }
      if(owner)return owner
    }
    return ''
  }
}
