import {metal,bar,box,sin,cos,PI,stone,ivory,trim,warm,dark,round,ring,onCircle,exhibit} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,3.33,0,3.18,7.19,0.42,0.17])
  const shaft=w.detail('shaft',[0,1.01,0.56],[0,1.01,0.56,2.23,2.56,0.31,0.31])
  const bands=w.detail('bands',[0,3.36,0.442],[0,3.36,0.442,1.91,1.67,0.31,0.31])
  const balconies=w.detail('balconies',[0,4.917,0.416],[0,4.917,0.416,2.2,2.51,0.33,-0.21])
  round(w.root,trim,1.153,.197,0,-.103,0,1.036,18)
  const levels=[0,2.688,4.032,5.216,5.974,6.732]
  for(let i=0;i<5;i++){
    const y=levels[i],h=levels[i+1]-y,r=.689-.077*y,q=r-.077*h
    round(shaft,i>=3?ivory:warm,r,h,0,y+h/2,0,q)
    if(i<3)for(let j=0;j<24;j++){
      const a=j*PI/12
      bar(shaft,j%2?warm:metal(0xa74d2c),q*.112,[r*sin(a),y,r*cos(a)],[q*sin(a),y+h,q*cos(a)],i===1||(!i&&j%2)?4:10)
    }
    for(const f of [.29,.69]){
      const b=r+(q-r)*f
      round(bands,i>=3?warm:dark,b*1.119,.117,0,y+h*f,0)
      for(const d of [-1,1])ring(bands,trim,b*1.119,y+h*f+.064*d,.014)
      onCircle(bands,32,b*1.119,g=>box(g,trim,.026,.063,.017,0,y+h*f,0))
    }
    round(balconies,stone,q+.143,.083,0,y+h,0)
    ring(balconies,warm,q+.113,y+h+.119,.028)
    onCircle(balconies,24,q+.114,g=>{
      box(g,warm,.028,.137,.031,0,y+h+.072,0)
      bar(g,trim,.041,[0,y+h-.219,-.124],[0,y+h-.042,0])
    })
  }
  return w
}
