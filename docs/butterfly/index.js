import {scene,curve,points,TAU,V} from '../lib/organics.js'
const {sin,cos,PI}=Math

// A composite butterfly. Each forewing and hindwing is a curved membrane
// radiating out from a separate attachment on the thorax.
export function create(){
  const {root,targets,part,group,paint,oval,tube,sheet,batch,show,camera}=scene()
  const wings=part('wings',[-2.37,1.43,.28])
  const antennae=part('antennae',[-.74,2.31,.057])
  const mouth=part('proboscis',[.383,1.54,-.16])
  const thorax=part('thorax',[.19,.452,.248])
  const abdomen=part('abdomen',[-.095,-1.29,.112])
  const night=0x101627,midnight=0x293348,cream=0xffefa9
  const cyan=paint(0x18cbe4,{metalness:.29,emissive:0x027f9d,emissiveIntensity:.24})
  const blue=paint(0x145bc1,{metalness:.23,emissive:0x18298c,emissiveIntensity:.25})
  const fans=[]
  for(const s of [-1,1]){
    const wing=group(wings,[s*.196,.13,0])
    fans.push({s,wing})
    for(const fore of [false,true]){
      const tip=curve((fore?
        [[.05,.658],[.899,1.72],[2.15,2.62],[3.44,2.91],[3.82,2.72],[3.551,1.88],[3.284,1.025],[2.634,.403],[1.83,.125],[.44,-.128]]:
        [[.42,.038],[1.692,.337],[2.49,.19],[2.728,-.623],[2.406,-1.48],[1.903,-2.03],[1.15,-2.32],[.633,-2.061],[.407,-1.472],[.127,-.688]]
      ).map(([x,y])=>[x,y,0]))
      const surface=(u,v,d=0)=>{
        const p=tip.getPointAt(u)
        const r=v*(1+.022*cos(56.55*u)*v**5)
        const x=.045+p.x*r
        const y=(fore?.371:-.155)*(1-r)+p.y*r
        const z=(fore?.051:-.062)+.109*sin(PI*v)-.137*v*v*cos(7*u)+.017*sin(57*u)+d
        return [x*s,y,z]
      }
      sheet(wing,96,12,(u,v)=>surface(u,v),night)
      const n=fore?10:9
      for(let j=0;j<n;j++){
        const lo=j/n,hi=(j+1)/n
        const sector=(u,v,d=0)=>{
          const a=lo+(hi-lo)*(.055+.89*u)
          const off=fore?.097*cos(7*a):.055*sin(7*a)
          const r=.067+(.638+.089*sin(u*PI)+off)*v
          return surface(a+.013*sin(PI*v)*sin(6*a),r,d)
        }
        // Turquoise windows, blue edges and dark supporting veins.
        sheet(wing,8,9,(u,v)=>sector(u,v,.022),blue)
        sheet(wing,7,6,(u,v)=>sector(u,v,-.018),0x375981)
        sheet(wing,8,7,(u,v)=>sector(.035+.93*u,v*(.686+.173*sin(u*PI)),.035),cyan)
        tube(wing,points(15,v=>surface(lo+.013*sin(PI*v)*sin(6*lo),v,.031)),t=>.007+.019*(1-t),midnight,16,5)
        for(const f of [.33,.70]){
          const a=lo+f/n
          const q=surface(a,.905,.035)
          const m=oval(wing,q,[.055,.071,.023],fore?0xe3f6ff:0x75dbdd,8)
          m.rotation.z=s*1.58*a
        }
      }
      tube(wing,points(81,u=>surface(u,1)),.013,0x273543,91,5)
      if(!fore){
        for(const a of [.363,.617]){
          const q=surface(a,.747,.041)
          for(const [r,z,c] of [[.236,.021,night],[.194,.046,0xfc8226],[.134,.062,night],[.082,.081,0x4365c6],[.037,.101,cream]]){
            oval(wing,[q[0],q[1],q[2]+z],[r,r,.022],c,14)
          }
        }
      }
    }
    batch(wing)
  }
  // Narrow, segmented abdomen with light lateral markings.
  for(let i=0;i<9;i++){
    const y=-.287-i*.189,r=.214-.117*(i/9)**1.86
    oval(abdomen,[0,y,-.047*i/9],[r,.203-.071*i/9,r],midnight,15)
    for(const s of [-1,1])oval(abdomen,[s*.684*r,y-.062,r*.719-.047*i/9],[.037,.066,.036],i<5?0x67cece:0xe9bf72,7)
  }
  oval(thorax,[0,.346,0],[.339,.716,.294],night,21)
  oval(thorax,[0,1.085,.011],[.279,.245,.25],midnight,19)
  for(const s of [-1,1]){
    oval(thorax,[s*.181,1.125,.077],[.139,.171,.157],0x427787,15)
    oval(thorax,[s*.178,1.194,.224],.034,0xd0f1fa,7)
    const lines=[[s*.158,1.204,.08],[s*.295,1.774,.068],[s*.621,2.196,.066],[s*.958,2.542,.081]]
    tube(antennae,lines,t=>.029-.014*t,0x547783,24,7)
    const club=oval(antennae,lines[3],[.052,.155,.045],0xf5a549,12)
    club.rotation.z=-s*.71
    tube(thorax,[[s*.122,.828,.19],[s*.153,.425,.255],[s*.107,-.006,.222]],.052,0x63bbb9)
    for(let j=0;j<3;j++){
      const y=.724-.308*j
      const path=[[s*.098,y,-.065],[s*.385,y+.218*(1-j),-.423],[s*.754,y+.491*(1-j),-.654],[s*1.02,y+.876*(1-j),-.816]]
      tube(thorax,path,t=>.048-.026*t,midnight,17,6)
      oval(thorax,path[2],.053,0x664c3e,8)
    }
  }
  // A coiled feeding tube below the head. The article view turns to the side.
  const coil=points(77,t=>{
    const r=.282-.205*t,a=-1.51+t*TAU*2.21
    return [.043+.082*t+.254*r*cos(a),1.622+r*sin(a),-.391+r*cos(a)]
  })
  tube(mouth,[[0,1.189,-.122],[.032,1.311,-.317],...coil],t=>.036-.018*t,0xffb444,92,8)
  for(const g of [thorax,antennae,abdomen,mouth])batch(g)
  function update(t=0,id=''){
    show(id,id==='proboscis'||id==='antennae'?['thorax']:[])
    for(const {s,wing} of fans)wing.rotation.y=-s*(.251+.34*sin(1.65*t))
    wings.userData.anchor=V([-2.17,1.48,.11]).applyEuler(fans[0].wing.rotation).add(fans[0].wing.position).toArray()
    root.rotation.z=.083*sin(.43*t)
  }
  const frames={antennae:[0,1.514,.023,3.61,.24,.159],proboscis:[.11,1.375,-.31,1.922,-1.033,-.05],
    thorax:[0,.474,-.27,3.33,.43,-.248],abdomen:[0,-1.032,0,2.347,-.192,.071]}
  function view(id,aspect=1){
    return camera(frames[id]||[0,.168,.19,9.77/Math.min(1.239,Math.max(1,aspect)),.078,-.174])
  }
  update()
  return {root,targets,update,view}
}
