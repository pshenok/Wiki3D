import {bird,ink,white} from '../lib/avian.js'
const {cos}=Math
export function create(){
  const {detail,group,egg,face,bill,moves,finish}=bird(0.851,0.235)
  const beak=detail('bill',0,1.313,2.034,3.648,1.316)
  const ruby=detail('throat',.183,.52,.986,2.424)
  const wings=detail('wings',1.621,.854,-.214,4.18,.539,.71)
  const green=0x228356
  egg(wings,green,-.211,-.089,.628,.733,1.508,.88)
  egg(wings,white,-.472,.257,.573,.546,1.202,.894)
  face(ruby,1.021,.686,.598,0x15724c,ink)
  egg(ruby,0xd0012b,.581,.899,.529,.478,.462,.649)
  for(const d of [-1,1]){
    egg(ruby,white,1.025,.524,.039,.097,.128,.123,.575*d)
    const g=group(wings,[d*.466,.269,-.05])
    for(let i=0;i<10;i++){
      const l=1.355-.067*i
      const f=egg(g,i%2?0x678485:0x456571,.201,-.731-.067*i,.141,.061,l,0,d*l*.835)
      f.rotation.set(.04,-d*(1.068-.063*i),0)
    }
    egg(g,green,.103,-.312,.336,.126,.851,0,d*.559).rotation.y=-d*1.06
    moves.push((t,id)=>g.rotation.z=d*(.414+(id?0:.321*cos(t*5.9))))
  }
  for(let i=-3;i<=3;i++)egg(wings,i%2?ink:green,-1.603,-1.299,.109,.084,.961,.867,.097*i)
  bill(beak,1.119,2.208,t=>[1.109+.349*t-.103*t**3,.101*(1-.942*t),.102*(1-.97*t)],ink)
  return finish()
}
