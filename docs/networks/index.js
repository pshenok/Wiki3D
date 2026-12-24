import {bead,cyl,brass,nickel,circuit,lead} from '../lib/digital.js'
import {red,blue,amber,resistor,sign} from '../lib/electrical.js'
export function create(){
  const w=circuit(9.64,5.16,0,.25,.32)
  const chain=w.detail('series',[-2.64,1.31,.31],[-2.54,0,0,4.67,4.71,.41,.29])
  const fork=w.detail('parallel',[2.25,1.38,.35],[2.24,0,0,4.62,4.38,-.26,.27])
  const nodes=w.detail('nodes',[4.05,.04,.3],[2.32,.11,0,4.61,4.32,.51,.35])
  for(const s of [-1,1]){
    resistor(chain,-2.45,1.33*s)
    resistor(fork,2.45,1.33*s)
    lead(chain,[[-3.5,1.33*s],[-4.04,1.33*s],[-4.04,.42*s]],nickel,.061,.18)
    lead(fork,[[1.4,1.33*s],[.854,1.33*s],[.854,0]],nickel,.061,.18)
    lead(fork,[[3.5,1.33*s],[4.046,1.33*s],[4.046,0]],nickel,.061,.18)
    const x=2.45+1.596*s
    for(const [g,a,b] of [[chain,-4.04,.42*s],[nodes,x,0]]){
      cyl(g,s>0?red:blue,.22,.29,a,b,.187)
      cyl(g,brass,.126,.32,a,b,.19)
    }
    sign(chain,-3.42,.42*s,.18,s>0)
    sign(nodes,x-.551*s,0,.18,s>0)
  }
  lead(chain,[[-1.4,1.33],[-.795,1.33],[-.795,-1.33],[-1.4,-1.33]],nickel,.061,.18)
  for(let j=0;j<5;j++){
    const a=bead(chain,amber,.084),b=bead(fork,amber,.084),c=bead(fork,amber,.084)
    w.motion.push(t=>{
      a.position.set(-.795,1.33-2.66*((t*.29+j/5)%1),.295)
      const x=4.04-3.18*((t*.58+j/5)%1)
      b.position.set(x,1.33,.487)
      c.position.set(x,-1.33,.487)
    })
  }
  return w
}
