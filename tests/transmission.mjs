import assert from 'node:assert/strict'
import * as T from '../docs/lib/three.module.min.js'
const v=(o,a=[0,0,0])=>new T.Vector3(...a).applyMatrix4(o.matrixWorld)
const close=(a,b,name)=>assert(Math.abs(a-b)<1e-7,name+' '+a+' vs '+b)
const rules={
 rack({rack,shaft}){close(rack.position.x,1.28*shaft.rotation.z,'rack travel')},
 cam({disc,follower}){close(v(disc,[.52,0,0]).y+1.12,follower.position.y,'cam lift')},
 robot({gripper}){close(v(gripper,[0,-1,0]).y-v(gripper).y,-1,'gripper vertical axis')},
 bascule({leaf,counterweight}){close(leaf.rotation.z,-counterweight.rotation.z,'balanced leaves')},
 geneva({driver,pin,slots}){
   close(v(pin).distanceTo(v(driver)),1.4,'driver pin radius')
   if(v(pin).distanceTo(v(slots))<2.364) {
     const p=v(pin).sub(v(slots))
     close(Math.sin(3*(Math.atan2(p.y,p.x)-slots.children[0].rotation.z)),0,'slot angle')
   }
 },
 linkage({crank,rocker,coupler}){
   close(v(crank,[.96,0,0]).distanceTo(v(coupler)),0,'crank pin')
   close(v(coupler,[3.97,0,0]).distanceTo(v(rocker,[2.55,0,0])),0,'rocker pin')
 },
 ferris({cabins,rim}){
   for(const g of cabins.children){
    close(v(g).distanceTo(v(rim)),2.97,'cabin pivot radius')
    close(v(g,[0,-1,0]).y-v(g).y,-1,'cabin upright')
   }
 },
 elevator({car,weight,sheave}){
   close(car.position.y+weight.position.y,0,'rope length')
   close(car.position.y+sheave.children[0].rotation.z*1.106,0,'no-slip sheave')
 },
 locomotive({rods}){
   const links=rods.children
   for(let i=0;i<4;i+=2){
     const cross=v(links[i+1],[3.036,0,0])
     const pin=v(links[i],[.974,0,0])
     close(cross.x,pin.x,'piston linkage x')
     close(cross.y,pin.y,'piston linkage y')
   }
 }
}
for(const [id,f] of Object.entries(rules)){
 const {create}=await import('../docs/'+id+'/index.js')
 const state=create()
 for(let i=0;i<201;i++){
   state.update(i/10)
   state.root.updateMatrixWorld(true)
   f(state.targets)
 }
 console.log(id,'motion OK')
}
