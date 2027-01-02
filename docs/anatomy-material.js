import {grainStrength} from './anatomy-light.js'

export const fragment=`
in vec3 N;
in vec3 p;
in float ambient;
in float z;
uniform vec3 color;
uniform float alpha;
uniform int style;
uniform float hover;
uniform int tissue;
uniform bool paintedBone;
uniform int pass;
uniform highp sampler3D grain;
uniform highp sampler2D depths;
uniform vec2 extent;
out vec4 frag;
float sat(float a){return clamp(a,0.,1.);}
float noise(vec2 pos) {
 vec3 t=fract(vec3(pos.xyx)*.1031);t+=dot(t,t.yzx+33.33);return fract((t.x+t.y)*t.z);
}
// Orthographic depth maps linearly back to meters. Compare samples with
// the local tangent plane so slanted surfaces do not shadow themselves.
float contact(vec3 normal){
  if(pass!=2)return 1.;
  vec2 pixels=vec2(textureSize(depths,0));
  float scale=0.5*pixels.x*extent.x;
  float radius=clamp(.012*scale,4.,38.);
  float angle=6.283185*noise(gl_FragCoord.xy);
  vec2 ray=vec2(cos(angle),sin(angle));
  float shade=0.;
  for(int i=0;i<16;i++){
    float f=(float(i)+.5)/16.;
    vec2 delta=round(ray*(1.+f*f*radius));
    float sampleZ=texture(depths,(gl_FragCoord.xy+delta)/pixels).r;
    vec3 diff=vec3(delta,(gl_FragCoord.z-sampleZ)*scale/.39);
    float dist=max(.1,length(diff));
    shade+=max(0.,(dot(normal,diff)-.29)/dist-.065)*(1.-smoothstep(radius*.62,2.3*radius,dist));
    ray=mat2(-.73737,.67549,-.67549,-.73737)*ray;
  }
  return exp(-.125*shade);
}

void main(){
 if(pass==1){frag=vec4(0.);return;}

 vec3 n=normalize(N);
 float f=1.-abs(n.z);
 float rim=f*f;
 float L=dot(n,normalize(vec3(-.56,.82,.55)));
 float side=sat(dot(n,normalize(vec3(.95,.21,-.46))));
 float lower=sat(dot(n,normalize(vec3(.9,-.35,.2))));
 float h=sat(dot(n,normalize(vec3(-.49,.58,.83))));
 float h2=sat(dot(n,normalize(vec3(.8,.4,.5))));
 float occ=sat(ambient);
 float a=alpha;
 float front=smoothstep(-.08,.09,z);
 // Fade the front wall over the thorax, keeping the lateral rib contours.
 float window=1.-smoothstep(.64,1.13,length((p.xy-vec2(0.,1.295))/vec2(.156,.207)));
 if(style==2||style==4||style==5)a*=1.-.84*window*smoothstep(-.012,.053,p.z);
 vec3 c=color;
 if(style==8){
   float face=smoothstep(-.02,.055,p.z)*(1.-smoothstep(1.59,1.643,p.y));
   float shine=pow(h,19.)+.65*pow(h2,21.);
   c=vec3(.04,.17,.31)+vec3(.21,.46,.59)*sat(.18+L)+vec3(.20,.26,.33)*shine+vec3(.27,.53,.61)*rim+vec3(.32,.40,.45)*side;
   c*=.35+.65*occ;
   c=mix(c,vec3(.25,.56,.73),.085);
   a*=(.038+rim*.64+.18*shine+face*.49);
 }else if(style==4){
   a*=1.-smoothstep(1.48,1.54,p.y);

   float face=smoothstep(1.46,1.56,p.y)*(1.-smoothstep(1.58,1.66,p.y))*smoothstep(-.04,.06,p.z);
   float depth=sat(.9+z*1.3);
   c=vec3(.048,.28,.57)+vec3(.18,.42,.46)*sat(L*.7+.2)+vec3(.50,.41,.17)*pow(f,3.)+vec3(.34,.42,.6)*pow(h2,16.);
   c*=.27+.73*occ; c+=vec3(.15,.28,.31)*side;
   a*=depth*(.085+rim*.91+.25*pow(h,14.)+.21*pow(h2,27.)+face*(.36+.19*sat(L)));
 }else if(style==5){
   c*=vec3(.38,.64,.88)+sat(L)*.48+rim*.43;
   a*= (.065+.47*rim+.18*pow(h,12.))*occ;
 }else if(style==2){
   float face=smoothstep(1.48,1.57,p.y)*(1.-smoothstep(1.59,1.63,p.y));
   c*=vec3(.55,.68,.87)*(.6+.7*sat(L+.3))+.28*rim;
   c+=vec3(.3)*pow(h,12.);
   a*= (.075+.33*rim+.13*sat(L)+face*.11)*(.55+.45*occ);
 }else{
   bool bone=tissue==1;
   bool capsule=tissue==8||tissue==9;
   bool muscle=tissue==2;
   bool vessel=tissue==5||tissue==6;
   bool stomach=tissue==10;
   bool intestine=tissue==11;
   float broad=texture(grain,p*3.8).r-.5;
   float pores=texture(grain,p*34.).r-.5;
   float detail=texture(grain,p*12.+.32*broad).r-.5;
   if(tissue==13)pores*=.32;
   float variation=.14*broad+.11*detail+.095*pores;
   // Fine variations belong to the surface and stay put during rotation.
   vec2 micro=vec2(dFdx(pores),dFdy(pores));
   if(stomach||intestine)micro*=.28;
   vec3 coat=normalize(n-vec3(micro*(bone?.13:capsule?.07:.24),0.));
   h=sat(dot(coat,normalize(vec3(-.49,.58,.83))));
   h2=sat(dot(coat,normalize(vec3(.8,.4,.5))));
   float gloss=.98;
   if(bone){
     // Keep the lesson's turquoise and gold distinct from ivory even
     // on thin bones. Retain the same grain, highlights and shadows.
     if(!paintedBone)c=mix(c,vec3(.94,.88,.75),.42);
     variation*=${grainStrength(1)};
     gloss=.21;
   }else if(muscle){
     vec3 axis=vec3(p.x*19.,p.y*1.55,p.z*18.);
     if(p.y>1.226&&p.y<1.415&&abs(p.x)<.173&&p.z>.058){
       axis=vec3(p.x*2.,(p.y-.27*abs(p.x))*22.,p.z*9.);
     }
     float strands=texture(grain,axis+vec3(.53*sin(p.y*37.),0.,.43*cos(p.y*29.))).r-.5;
     variation+=.29*strands;
     gloss=.71;
   }else if(intestine){
     variation*=${grainStrength(11)};
     c*=vec3(.93,.86,.94);
     gloss=.42;
   }else if(stomach){
     variation*=${grainStrength(10)};
     c*=vec3(.95,.84,.87);
     gloss=.48;
   }else if(tissue==3){
     variation+=.14*detail+.2*pores;
     c=mix(c,vec3(.82,.39,.42),.16);
     gloss=.47;
   }else if(tissue==13){
     // Suggest a lobulated surface with broad, model-space tonal changes.
     // Leave the shape and small projecting branches to the source mesh.
     variation=.32*broad+.065*detail+.125*pores;
     c*=vec3(.93,.91,1.21);
     gloss=.42;
   }else if(tissue==4){
     c=mix(c,vec3(.94,.69,.57),.34);
     gloss=.71;
   }else if(tissue==5){
     c=vec3(1.,.62,.33);
   }else if(capsule){
     // A smoother capsule over dark, warm tissue. Keep the large
     // contours legible without a granular highlight on every ridge.
     variation=.105*broad+.048*detail+.035*pores;
     c*=vec3(.87,.89,.83);
     gloss=.82;
   }else if(tissue==7){
     variation+=.23*texture(grain,p*vec3(23.,3.,14.)+broad).r-.115;
     c*=vec3(.88,.76,.83);
   }
   c*=1.+variation*(vessel?.22:1.);
   float cavity=contact(n);
   float shadow=mix(.21,1.,pow(occ,.92))*cavity;
   float wrap=sat((L+.36)/1.36);
   vec3 key=vec3(1.04,.954,.87)*wrap;
   vec3 fill=vec3(.21,.24,.31)+vec3(.16,.21,.27)*lower;
   vec3 bounce=(bone?vec3(.052,.041,.029):vec3(.128,.029,.017))*sat(.75-L);
   vec3 diffuse=c*(key+fill+bounce);
   vec3 scatter=bone?vec3(.41,.26,.17):vec3(.48,.125,.095);
   diffuse*=mix(scatter,vec3(1.),shadow);
   float sheen=.155*pow(h,15.)+.33*pow(h,104.)+.12*pow(h2,48.);
   if(tissue==13){
     float band=sat(dot(coat,normalize(vec3(-.12,.32,.94))));
     sheen+=.43*pow(band,12.)+.33*pow(band,64.);
     diffuse+=vec3(.07,.042,.026)*shadow*sat(-L);
   }
   if(capsule)sheen=.22*pow(h,12.)+.21*pow(h,76.)+.15*pow(h2,26.);
   // A second, lower reflection follows the rounded renal surface
   // as it turns, leaving the inward-facing notch in shade.
   if(tissue==9){
     float softbox=sat(dot(coat,normalize(vec3(-.41,.22,.885))));
     sheen+=.18*pow(softbox,20.)+.29*pow(softbox,112.);
   }
   vec3 reflected=vec3(1.,.92,.83)*gloss*sheen*(1.+(capsule?.18:.68)*pores);
   vec3 edge=vec3(.29,.42,.56)*side*side+vec3(.09,.13,.16)*rim;
   if(stomach){
     // A broad reflection with a narrow core follows the convex wall.
     // A low, diffuse reflection separates the underside from the
     // inner bend while the organ turns.
     float underside=sat(dot(coat,normalize(vec3(.08,-.94,.33))));
     reflected+=vec3(.155,.086,.079)*pow(underside,12.);
     float wall=sat(dot(coat,normalize(vec3(.29,.27,.918))));
     reflected+=vec3(1.,.94,.93)*(.11*pow(wall,20.)+.29*pow(wall,128.));
   }
   if(intestine){
     // A soft strip of light traces each bend. Darken the creases
     // between overlapping loops without drawing outlines on the mesh.
     float strip=sat(dot(coat,normalize(vec3(.36,.28,.89))));
     reflected+=vec3(1.,.93,.91)*(.17*pow(strip,14.)+.18*pow(strip,66.));
     diffuse*=.70+.30*shadow;
   }
   c=diffuse+(reflected+edge)*shadow;
   if(style==3)c*=.87+.13*front;
   if(style==7){
     float d=length((p-vec3(.017,1.303,.055))*vec3(1.1,1.4,.65));
     a*=.20+.80*smoothstep(.049,.110,d);
   }
   vec3 excess=max(c-.81,vec3(0.));
   c=min(c,vec3(.81))+.19*excess/(.19+excess);
 }
 // Match the active label. Concentrate colour near the silhouette so
 // folds and tissue shading remain visible through the highlight.
 if(hover==2.){
   // Keep the organ's legend colour and lift the edge facing away from us.
   c=mix(c,color,.25)+.12*color+vec3(.045+.30*rim);
   a=max(a,.72);
 }else if(hover>0.){
   float light=.36+.62*max(c.r,max(c.g,c.b))+.32*rim;
   c=mix(c,vec3(.09,.94,1.)*light,.68+.24*rim);
   a=max(a,.70);
 }
 frag=vec4(c,sat(a));
}
`
