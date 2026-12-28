// The upstream female fit folds ribs and muscle surfaces back on themselves.
// Fit the undistorted BodyParts3D meshes to the female reference instead.
// Dimensions below are in mm at the viewer's common 1720 mm display height.
// Rows give source and target height, width and depth factors, depth offset
// and lateral shift per side. Interpolate across joints for a continuous fit.
const trunk=[
  [830,868,1,1,-16,0],[910,944,.97,1,-14,0],[1037,1067,.95,.89,-4,0],
  [1128,1147,.9,.79,0,0],[1280,1270,.94,.8,-4,0],[1430,1408,.94,.87,-6,0],
  [1500,1498,.95,.92,1,0],[1542,1550,.98,.91,5,0],[1714,1716,.98,.91,5,0]
]
const leg=[
  [0,0,.79,.83,15,62],[70,77,.79,.83,15,62],[450,498,.96,1,14,38],
  [700,746,1,1,-8,14],[830,868,1,1,-16,0],...trunk.slice(1)
]
const arm=[
  [732,722,.84,.84,-57,0],[884,893,.84,.84,-26,0],[1110,1120,.88,.84,-3,-7],
  [1430,1408,.94,.87,-6,0]
]
function fit(rows,x,y,z){
  let j=1
  while(j<rows.length-1&&y>rows[j][0])j++
  const a=rows[j-1],b=rows[j],t=(y-a[0])/(b[0]-a[0])
  const [,height,width,depth,dz,dx]=a.map((v,i)=>v+t*(b[i]-v))
  const side=Math.sign(x)
  let lateral=Math.abs(x)*width+dx,front=z*depth+dz
  if(rows===arm&&y<1100){
    // Turn both palms inward gradually along the forearm. Use the same
    // axis for bone, tendons and muscle so the wrist stays connected.
    const t=Math.min(1,(1100-y)/216)
    const angle=t*t*(3-2*t)*Math.PI/2,c=Math.cos(angle),s=Math.sin(angle)
    const axis=224-(1-t)*20,center=-10-(1-t)*12
    const u=lateral-axis,v=front-center
    lateral=axis+c*u-s*v
    front=center+s*u+c*v
  }
  return [side*lateral,height,front]
}
export function fitMusculoskeletal(input,source,meshes){
  for(const name of Object.keys(input)){
    // Keep the original pelvic landmarks and respiratory surface.
    if(!['muscles','skeleton'].includes(meshes[name]?.group)||name==='pelvis'||name==='diaphragm')continue
    const rows=/^(hand|forearm|upper_arm|humerus|deltoid)_/.test(name)?arm:
      /^(foot|calf|shin|lower_leg|patella|femur|quadriceps|adductors|hamstrings|gluteal)_/.test(name)?leg:trunk
    const {v,nor}=input[name]=source[name]
    for(let i=0,j=0;i<v.length;i+=3,j+=4){
      const x=v[i]*1000,y=v[i+1]*1000,z=v[i+2]*1000
      const p=fit(rows,x,y,z)
      // Transform normals by the inverse transpose of the local fit.
      const u=fit(rows,x+1,y,z),w=fit(rows,x,y+1,z),r=fit(rows,x,y,z+1)
      const a=u[0]-p[0],b=u[2]-p[2],c=r[0]-p[0],d=r[2]-p[2]
      const det=a*d-b*c
      const nx=(d*nor[j]-b*nor[j+2])/det,nz=(a*nor[j+2]-c*nor[j])/det
      const ny=(nor[j+1]-nx*(w[0]-p[0])-nz*(w[2]-p[2]))/(w[1]-p[1])
      const length=Math.hypot(nx,ny,nz)||1
      for(let k=0;k<3;k++){
        v[i+k]=p[k]*1.62/1720
        nor[j+k]=Math.round(127*[nx,ny,nz][k]/length)
      }
    }
  }
}
