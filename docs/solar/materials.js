import * as T from '../lib/three.module.min.js'
import continents from './land.js'

// Convert coastlines into a mask once. Scan along latitude lines to make the
// module portable to environments without an HTML canvas or image decoder.
export function earthMask() {
  const w=2048,h=1024, mask=new Uint8Array(w*h)
  const rows=Array.from({length:h},()=>[])
  for (const path of continents){
    for(let i=2;i<path.length;i+=2){
      const x=path[i-2],y=path[i-1],u=path[i],v=path[i+1]
      for(let j=Math.min(y,v);j<Math.max(y,v);j++){
        rows[j].push(Math.round(x+(j+.5-y)*(u-x)/(v-y)))
      }
    }
  }
  rows.forEach((row,j)=>{
    row.sort((a,b)=>a-b)
    for(let i=0;i+1<row.length;i+=2)mask.fill(255,w*j+row[i],w*j+row[i+1])
  })
  const tex=new T.DataTexture(mask,w,h,T.RedFormat)
  tex.wrapS=T.RepeatWrapping
  tex.magFilter=T.LinearFilter
  tex.minFilter=T.LinearMipmapLinearFilter
  tex.generateMipmaps=true
  tex.needsUpdate=true
  return tex
}

export function materials() {
  const land=earthMask()
  let seed=5689
  const noise=new T.DataTexture(Uint8Array.from({length:256*256},()=>{
    seed=Math.imul(seed,1664525)+1013904223|0
    return seed>>>24
  }),256,256,T.RedFormat)
  noise.magFilter=noise.minFilter=T.LinearFilter
  noise.wrapS=noise.wrapT=T.RepeatWrapping
  noise.needsUpdate=true

  function surface(kind,sun) {
    return new T.ShaderMaterial({
      uniforms:{kind:{value:kind}, uSun:{value:sun}, terrain:{value:land}, grain:{value:noise}},
      vertexShader:`
        varying vec3 P,N,L,S;
        uniform vec3 uSun;
        void main(){
          P=position;
          N=normalMatrix*normal;
          L=mat3(viewMatrix)*uSun;
          S=uSun*mat3(modelMatrix);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        varying vec3 P,N,L,S;
        uniform sampler2D grain,terrain;
        uniform int kind;
        // Smooth, seamless noise on the sphere. Textures are authored directly
        // in display sRGB. A second noise field distorts the atmospheric bands.
        float cell(vec3 p){
          vec3 i=floor(p);
          vec3 f=fract(p);
          f=f*f*(3.-2.*f);
          vec2 uv=(i.xy+vec2(57.,113.)*i.z+f.xy+.5)/256.;
          return mix(texture2D(grain,uv).r,texture2D(grain,uv+vec2(57.,113.)/256.).r,f.z);
        }
        float clouds(vec3 p) {
          float t=.0;
          float a=.47;
          for(int i=0;i<6;i++){
            t+=a*(cell(p)-.5);
            p=p.yzx*2.09+vec3(2.,19.,7.);
            a*=.56;
          }
          return t;
        }
        float stripe(float p,float c,float w,float soft){
          return 1.-smoothstep(w,w+soft,abs(p-c));
        }
        float crater(vec3 p,float f){
          // Voronoi-based circular basins with a bright raised rim.
          vec3 q=floor(p*f), c=fract(p*f)-.5;
          vec3 shift=vec3(cell(q),cell(q+51.),cell(q+8.))-.5;
          float r=length(c-shift*.22)/(.15+cell(q+81.)*.22);
          return .085*stripe(r,.94,.04,.2)-.082*(1.-smoothstep(.48,.91,r));
        }
        void main(){
          vec3 n=normalize(N),p=normalize(P),l=normalize(L),s=normalize(S);
          float face=max(n.z,0.);
          float edge=pow(1.-face,3.);
          float light=dot(l,n);
          float lat=asin(p.y);
          float v=clouds(p*6.);
          float detail=clouds(p*55.);
          vec3 col, air=vec3(.16,.19,.25);
          float glint=0.;
          if(kind==0) {
            float flow=clouds(p*22.+v*.88);
            float granules=cell(270.*p)-.5;
            float t=.55+1.6*flow+.86*detail+v*.72+.22*granules;
            vec3 c=mix(vec3(1.,.29,.014),vec3(1.,.87,.29),smoothstep(-.1,.81,t));
            c+=vec3(.0,.13,.43)*smoothstep(.7,1.1,t);
            c*=vec3(1.,.76,.58)+vec3(.0,.24,.42)*pow(face,.6);
            c+=vec3(.1,.35,.2)*edge;
            gl_FragColor=vec4(c,1.);
            return;
          }else if(kind==1){
            float albedo=.61+.78*v+.54*detail+.14*(cell(330.*p)-.5);
            albedo+=crater(p,4.)+crater(p,10.)+crater(p,24.)+crater(p,70.);
            col=vec3(1.03,.97,.93)*albedo;
          }else if(kind==2){
            vec3 q=p;
            q.y+=.25*v+.25*p.x*p.z;
            float amber=.5+clouds(q*vec3(3.,19.,3.))*1.5+.52*v+.22*detail;
            col=mix(vec3(.76,.42,.15),vec3(1.,.97,.79),clamp(amber,0.,1.));
            air=vec3(.64,.47,.24);
          }else if(kind==3){
            float lo=atan(p.x,p.z);
            vec2 coord=vec2(lo/6.2831853,lat/3.14159265)+.5;
            float continent=texture2D(terrain,coord).r;
            float desert=stripe(abs(lat)+v*.41,.43,.059,.23)*(.86+.36*detail);
            vec3 ground=mix(vec3(.16,.42,.20),vec3(.91,.73,.44),desert);
            ground+=vec3(.32,.27,.22)*(v+detail+.22);
            vec3 sea=vec3(.025,.24,.53)+vec3(.025,.19,.25)*v;
            sea+=vec3(.0,.24,.21)*texture2D(terrain,coord,3.).r;
            col=mix(sea,ground,continent);
            col=mix(col,vec3(.88,.95,.98),smoothstep(1.16,1.38,abs(lat)+v*.45));
            vec3 q=p*vec3(6.,11.,6.);
            float wisps=clouds(q+v*1.3)+detail*.39+.04*cos(12.*lat);
            float veil=smoothstep(-.046,.20,wisps)*.93;
            col=mix(col,vec3(.98,.99,1.),veil);
            air=vec3(.26,.66,1.);
            glint=.46*pow(max(0.,dot(reflect(-l,n),vec3(0.,0.,1.))),34.)*(1.-continent)*(1.-veil);
          }else if(kind==4){
            float oxide=smoothstep(-.16,.07,v+.42*detail);
            col=mix(vec3(.37,.19,.14),vec3(.91,.48,.25),oxide);
            col+=v*.34+detail*.32+crater(p,17.)*.5+crater(p,60.)*.69;
            col=mix(col,vec3(.94,.88,.79),smoothstep(1.23,1.37,abs(lat)+.5*v));
            air=vec3(.49,.28,.19);
          }else{
            float spot=length((p-vec3(.29,-.36,.886))*vec3(4.9,10.,4.9));
            float eddy=clouds(p*vec3(8.,22.,8.)+v*1.5);
            float y=lat+.084*eddy+.027*v+.015*detail;
            if(kind==5) y+=(lat+.37)*.9*(1.-smoothstep(.62,1.6,spot));
            float bands=sin(16.*y+.6)+.51*sin(39.*y)+.28*sin(81.*y-1.)+.19*sin(177.*y);
            float fine=clouds(p*vec3(4.,63.,4.)+v)*.36+.24*eddy+.12*detail;
            if(kind==5){
              float equator=stripe(y,0.,.105,.038);
              float belts=stripe(y,.246,.063,.085)+stripe(y,-.236,.071,.069);
              float brown=clamp(.34+.18*bands-.3*equator+.53*belts+fine*1.05,0.,1.);
              col=mix(vec3(1.,.94,.81),vec3(.64,.33,.18),brown);
              col+=fine*.86;
              col=mix(col,vec3(.49,.43,.4)+fine+.069*bands,smoothstep(.66,1.39,abs(y)));
              spot+=.27*eddy;
              col=mix(col,vec3(.97,.87,.69),1.-smoothstep(1.,1.26,spot));
              col=mix(col,vec3(.82,.30,.13)+.093*sin(spot*13.)+fine,1.-smoothstep(.78,1.07,spot));
              air=vec3(.39,.36,.31);
            }else if(kind==6){
              float hue=clamp(.31+.15*bands+.3*abs(y)+fine*.41-.15*stripe(y,0.,.18,.025),0.,1.);
              col=mix(vec3(1.,.94,.74),vec3(.64,.45,.26),hue);
              col=mix(col,vec3(.48,.46,.40),smoothstep(.69,1.46,abs(y)))+fine*.13;
              if(p.y*s.y<0.) {
                float r=length(p-p.y*s/s.y);
                float shadow=stripe(r,1.734,.169,.018)+.72*stripe(r,2.13,.147,.02);
                col*=1.-.54*shadow;
              }
              air=vec3(.38,.34,.31);
            }else if(kind==7){
              col=mix(vec3(.49,.84,.89),vec3(.79,.95,.96),smoothstep(.39,1.19,abs(y)));
              col+=.019*bands+.124*fine;
              air=vec3(.39,.67,.73);
            }else{
              col=vec3(.19,.47,.84)+vec3(.034,.041,.042)*bands+fine*.31;
              col+=.39*smoothstep(.22,.37,eddy+.19*detail)*stripe(abs(y),.46,.26,.19);
              col=mix(col,vec3(.10,.27,.54),.43*(1.-smoothstep(.74,1.26,spot)));
              air=vec3(.22,.47,.86);
            }
          }
          // Retain a small amount of fill so every object remains identifiable.
          float day=smoothstep(-.18,.24,light);
          float diffuse=pow(max(light,.0),.43);
          float fill=.32+.092*max(0.,dot(n,vec3(-.55,.61,.46)));
          vec3 color=col*(fill+.51*diffuse+.17*day)+glint;
          color+=air*edge*(.3+.56*day);
          gl_FragColor=vec4(color,1.);
        }`
    })
  }
  return surface
}

// Both near and far sides are rendered. Ray–sphere distance from the sunlit
// side of the rings gives Saturn a moving shadow as the planet orbits.
export function rings(uranus,sun){
  const mesh=new T.Mesh(new T.RingGeometry(1.17,2.34,192),new T.ShaderMaterial({
    uniforms:{uSun:{value:sun},ice:{value:uranus}},
    side:T.DoubleSide,transparent:true,depthWrite:false,
    vertexShader:`
      uniform vec3 uSun;
      varying vec3 P,S;
      void main(){
        P=position; S=uSun*mat3(modelMatrix);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(P,1.);
      }`,
    fragmentShader:`
      varying vec3 P,S;
      uniform bool ice;
      float band(float x,float w,float e){return 1.-smoothstep(w,w+e,abs(x));}
      void main(){
        float r=length(P);
        vec3 s=normalize(S);
        float shade=smoothstep(.92,1.03,length(P-min(0.,dot(P,s))*s));
        float ripple=.08*sin(65.*r)+.07*sin(136.*r)+.09*sin(390.*r)+.045*cos(791.*r);
        float trans=.29*band(r-1.38,.143,.026)+.94*band(r-1.737,.173,.02)+.74*band(r-2.123,.145,.023);
        trans*=1.-.75*band(r-2.206,.005,.005);
        trans+=.46*band(r-2.319,.006,.006);
        vec3 col=mix(vec3(.74,.64,.52),vec3(1.,.945,.85),.55+.44*cos(r*11.));
        if(ice){
          col=vec3(.68,.82,.89);
          trans=.51*band(r-1.987,.008,.015)+.39*band(r-1.91,.005,.01)+.27*band(r-1.74,.006,.008)+.24*band(r-1.78,.005,.01);
        }
        gl_FragColor=vec4((col+ripple)*(.21+.79*shade),trans*(.96+ripple*.64));
      }`
  }))
  mesh.rotation.x=-Math.PI/2
  return mesh
}

export function corona(radius){
  const glow=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{size:{value:radius*4.1}},
    vertexShader:`
      uniform float size;
      varying vec2 coord;
      void main(){
        coord=position.xy*4.1;
        gl_Position=projectionMatrix*(modelViewMatrix*vec4(0.,0.,0.,1.)+vec4(position.xy*size,0.,0.));
      }`,
    fragmentShader:`
      varying vec2 coord;
      void main(){
        float r=max(0.,length(coord)-1.);
        float a=atan(coord.y,coord.x);
        float w=1.+.051*sin(a*19.)+.08*cos(a*29.)+.12*sin(a*91.)+.07*sin(a*61.);
        vec3 c=vec3(1.,.65,.2)*exp(-r*17.)+vec3(1.,.42,.047)*.74*exp(-r*4.)*w+vec3(.54,.177,.045)*exp(-r*1.15)*w;
        gl_FragColor=vec4(c,1.-smoothstep(2.,3.,r));
      }`
  }))
  glow.frustumCulled=false
  glow.raycast=()=>{}
  return glow
}
