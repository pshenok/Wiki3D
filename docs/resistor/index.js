import {exhibit} from '../lib/exhibit.js'
import {metal,cyl,brass,nickel} from '../lib/digital.js'
import {trim} from '../gears/parts.js'
import {red} from '../lib/electrical.js'
const {PI}=Math
export function create(){
  const w=exhibit([0,0,0,8.98,3.69,.28,.46])
  const body=w.detail('digits',[-1.45,.61,0],[-1,0,0,4.45,3.21,.25,.31])
  const factor=w.detail('factor',[.26,.63,0],[.22,0,0,3.14,2.79,.17,.39])
  const tolerance=w.detail('tolerance',[1.92,.72,0],[2.1,0,0,3.84,2.96,-.31,.36])
  const ceramic=metal(0xffdfa8)
  cyl(body,ceramic,.74,3.24,0,0,0,56,'x')
  for(const s of [-1,1]){
    cyl(body,nickel,.098,2.32,3.21*s,0,0,24,'x')
    cyl(body,ceramic,.884,.82,s*1.83,0,0,56,'x')
    for(const k of [-1,1]){
      const rim=trim(body,ceramic,.758,.122,s*1.83+.403*k,0,0)
      rim.rotation.y=PI/2
    }
    cyl(body,nickel,.286,.4,s*2.21,0,0,32,'x')
  }
  for(const [g,x,color,r] of [[body,-1.82,red,.893],[body,-.73,red,.752],[factor,.24,metal(0x723419),.752],[tolerance,1.84,brass,.893]])
    cyl(g,color,r,.287,x,0,0,56,'x')
  return w
}
