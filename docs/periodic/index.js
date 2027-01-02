import {bar,box,group,bead} from '../lib/forms.js'
import {brass,steel,dark,charcoal} from '../gears/parts.js'
import {blue,cyan,ivory} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

const rows=[['Li','Be','B','C','N','O','F','Ne'],['Na','Mg','Al','Si','P','S','Cl','Ar']]
const interval=1.65
export function state(t){
  const q=t/interval%8,j=Math.floor(q+.5)%8
  const lift=.64+.36*Math.cos(2*Math.PI*q)
  return {j,lift,valence:j+1,pair:rows.map(row=>row[j]),numbers:[j+3,j+11]}
}
// Small raised element symbols. Each pair of digits marks a point on a tile.
const strokes={
  L:'090050',B:'00094958564505 4554514000',C:'591908011050',N:'00095059',
  O:'104051584919080110',F:'000959 0545',M:'0009255950',A:'003950 1444',
  S:'59190806154554514000',P:'00094958564505',
  i:'2025 2728',l:'2920',e:'035355461605011050',a:'0516465550 531302011050',
  g:'5646160502124253 56514010',r:'0005 03154656'
}
function symbol(p,name,x,y,z,unit){
  const letters=group(p,null,x,y,z)
  const start=-(name.length*7-2)/2
  for(let j=0;j<name.length;j++){
    for(const line of strokes[name[j]].split(' ')){
      let prev
      for(let k=0;k<line.length;k+=2){
        const point=[(start+j*7+Number(line[k]))*unit,(Number(line[k+1])-4.5)*unit,0]
        if(prev)bar(letters,ivory,.587*unit,prev,point,7)
        prev=point
      }
    }
  }
  return letters
}

export function create(){
  const w=exhibit([0,.06,0,8.01,5.04,.063,.125])
  w.interval=interval
  const second=w.detail('second',[-2.43,2.23,.19],[0,-.185,0,8.02,4.87,.04,.07])
  const third=w.detail('third',[3.74,-2.14,.04],[0,-.39,0,8.02,4.92,-.04,.06])
  const outer=w.detail('outer',[1.91,2.27,.19],[0,1.29,0,5.26,2.43,-.11,.16])
  const tiles=[],badges=[],dots=[]
  for(let i=0;i<2;i++){
    const p=i?third:second,y=i?-1.68:-.65,x=i?1.34:-1.34,accent=i?blue:cyan
    box(p,charcoal,7.66,.99,.2,0,y,-.155)
    box(p,accent,.112,.949,.15,i?3.74:-3.74,y,0)
    const badge=group(outer,null,x,1.27,0)
    box(badge,dark,2.32,2.12,.23,0,0,0)
    box(badge,accent,2.28,.105,.097,0,1,.12)
    for(let n=0;n<8;n++){
      const a=(n-3.5)*.868+(n<2?-.185:.101)
      const tile=group(p,null,a,y,0)
      const face=box(tile,dark,.795,.862,.22)
      symbol(tile,rows[i][n],0,0,.13,.05)
      tile.name='tile'+i+'-'+n
      tiles.push({tile,face,accent,n})
      const name=symbol(badge,rows[i][n],0,.437,.17,.084)
      name.name=rows[i][n]
      badges.push({n,name})
      const dx=(n%4-1.5)*.504,dy=n<4?-.209:-.728
      bead(badge,steel,.15,dx,dy,.097,12)
      const dot=bead(badge,brass,.181,dx,dy,.203,16)
      dot.name='dot'+i+'-'+n
      dots.push({dot,n})
    }
  }
  w.motion.push((t,id)=>{
    const {j,lift,valence}=state(t)
    second.visible=third.visible=id!=='outer'
    for(const {tile,n,accent,face} of tiles){
      face.material=n===j?accent:dark
      tile.position.z=n===j?.34*lift:0
    }
    for(const {n,name} of badges)name.visible=n===j
    for(const {dot,n} of dots){
      dot.visible=n<valence
      dot.position.z=.18+.072*lift
    }
  })
  w.update()
  return w
}
