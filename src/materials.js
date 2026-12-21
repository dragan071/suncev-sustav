import * as T from 'three'

// All the photographic maps use sRGB. The display shaders work in display
// space so the contrast curve is the same in the WebGL and offline versions.
const files = import.meta.glob('../assets/maps/*', { eager:true, query:'?url', import:'default' })
export const maps = Object.fromEntries(Object.entries(files).map(([file,url]) =>
  [file.split('/').pop().split('.')[0],url]))
const loader = new T.TextureLoader()
const loaded = new Map()
export let textureVersion=0
export function texture(name) {
  if(!loaded.has(name)) {
    const map=loader.load(maps[name],()=>{textureVersion++})
    map.wrapS=T.RepeatWrapping
    map.anisotropy=name==='rings' ? 1 : 2
    loaded.set(name,map)
  }
  return loaded.get(name)
}
export function shader(values,vertexShader,fragmentShader,opts={}) {
  const uniforms=Object.fromEntries(Object.entries(values).map(([key,value])=>[key,{value}]))
  return new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,...opts})
}

const sphereVertex=`
  varying vec2 vUv;
  varying vec3 N, V, P;
  void main() {
    vUv=uv;
    vec4 p=modelViewMatrix*vec4(position,1.);
    V=-p.xyz;
    N=normalMatrix*normal;
    P=position;
    gl_Position=projectionMatrix*p;
  }`

const surfaceFragment=`
  uniform sampler2D albedo;
  uniform vec4 air;
  uniform vec3 lightDir;
  uniform float fill;
  #ifdef IS_EARTH
    uniform sampler2D clouds,night;
    uniform float drift;
  #endif
  #ifdef IS_SATURN
    uniform vec3 localSun;
    uniform sampler2D rings;
  #endif
  varying vec2 vUv;
  varying vec3 N,V,P;
  void main(){
    vec3 n=normalize(N), v=normalize(V);
    vec3 al=texture2D(albedo,vUv).rgb;
    float facing=max(0.,dot(n,v));
    vec3 l=normalize(lightDir);
    float d=dot(l,n);
    float lit=smoothstep(-.09,.24,d);
    float daylight=pow(max(d,0.),.49);
    // Soft indirect light in the compressed view keeps silhouettes identifiable.
    float shade=mix(.065+.035*facing,.48+.59*daylight,lit);
    shade+=fill*(.13+.095*facing)*(1.-lit);
    vec3 add=vec3(0.);
    float rim=1.-clamp(facing,0.,1.);
    #ifdef IS_EARTH
      vec2 uv=vUv+vec2(drift,0.);
      float c=texture2D(clouds,uv).r;
      float ocean=smoothstep(.02,.18,al.b-al.r);
      float gloss=pow(max(0.,dot(n,normalize(l+v))),80.);
      al=al*mix(1.,.67,texture2D(clouds,uv+vec2(.0016,-.002)).r);
      al=mix(al,vec3(1.),min(1.,pow(c,.8)*1.42));
      add+=gloss*ocean*vec3(.79,.87,1.)*.53*(1.-c);
      vec3 lamps=texture2D(night,vUv).rgb;
      add+=max(vec3(0.),lamps-vec3(.05,.06,.10))*(1.-smoothstep(-.28,.05,d))*(1.-c*.8)*1.4;
    #endif
    #ifdef IS_SATURN
      vec3 surf=P*vec3(1.035,.934,1.035);
      float t=-surf.y/(localSun.y+.00001);
      float r=length((surf+localSun*t).xz);
      float band=texture2D(rings,vec2((r-1.25)/1.14,.5)).a;
      if(t>0. && r>1.25 && r<2.39) shade*=1.-band*.63;
    #endif
    float scattered=(.47*pow(rim,3.)+.47*pow(rim,8.)+.04)*smoothstep(-.29,.54,d);
    vec3 result=al*shade+add+air.rgb*air.w*scattered;
    result+=pow(rim,6.)*vec3(.075,.09,.125)*(1.-lit*.65);
    gl_FragColor=vec4(result,1.);
  }`

const sunFragment=`
  uniform sampler2D albedo;
  uniform float clock;
  varying vec2 vUv;
  varying vec3 N,V;
  void main(){
    float facing=max(dot(normalize(N),normalize(V)),0.);
    vec2 uv=vUv;
    float cells=texture2D(albedo,uv*vec2(3.,2.)+vec2(.00045*clock,.0)).r;
    float fine=texture2D(albedo,uv*vec2(6.,5.)+vec2(0.,.0007*clock)).r;
    float heat=texture2D(albedo,uv+.0015*vec2(cells,fine)).r;
    float h=clamp(.63*heat+.24*cells+.13*fine,0.,1.);
    h=.47+1.39*(h-.47);
    vec3 col=mix(vec3(.87,.177,.006), vec3(1.,.704,.084),smoothstep(-.14,.60,h));
    col+=vec3(.30,.36,.65)*smoothstep(.48,1.,h);
    col+=vec3(.15,.11,.032)*pow(facing,1.8);
    col+=vec3(.09,.37,.18)*pow(1.-facing,4.);
    gl_FragColor=vec4(col,1.);
  }`

export function surface(b) {
  const uniforms={albedo:texture(b.id),lightDir:new T.Vector3(),fill:0,air:new T.Vector4(...(b.air||[0,0,0,0]))}
  const defines={}
  if(b.id==='earth') {
    defines.IS_EARTH=1
    Object.assign(uniforms,{clouds:texture('clouds'),night:texture('night'),drift:0})
  }
  if(b.id==='saturn') {
    defines.IS_SATURN=1
    Object.assign(uniforms,{rings:texture('rings'),localSun:new T.Vector3()})
  }
  if(b.id==='sun') uniforms.clock=0
  return shader(uniforms,sphereVertex,b.id==='sun'?sunFragment:surfaceFragment,{defines})
}

export function atmosphere(b) {
  return shader({lightDir:new T.Vector3(),air:new T.Vector4(...b.air)},sphereVertex,`
    uniform vec3 lightDir;
    uniform vec4 air;
    varying vec3 N,V;
    void main() {
      vec3 n=normalize(N);
      float dotV=abs(dot(n,normalize(V)));
      float light=smoothstep(-.32,.61,dot(n,lightDir));
      float glow=pow(clamp(dotV/.386,0.,1.),4.6)*light;
      gl_FragColor=vec4(air.rgb,glow*air.w*.7);
    }`,{transparent:true,blending:T.AdditiveBlending,side:T.BackSide,depthWrite:false})
}

export function ringMaterial(b) {
  return shader({
    sun:new T.Vector3(), band:texture('rings'), span:new T.Vector2(...b.ring),
    mode:{saturn:0,uranus:1,neptune:2,haumea:3}[b.id]
  },`
    varying vec3 P;
    void main(){
      P=position;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,`
    varying vec3 P;
    uniform sampler2D band;
    uniform vec3 sun;
    uniform vec2 span;
    uniform int mode;
    float stripe(float r, float center,float w) {
      return 1.-smoothstep(w,w+max(.001,fwidth(r)),abs(r-center));
    }
    void main(){
      float r=length(P.xz);
      float t=dot(-P,sun);
      float shadow=t<0.?1.:smoothstep(.923,1.06,length(P+sun*t));
      float k=clamp((r-span.x)/(span.y-span.x),.002,.998);
      vec4 c=texture2D(band,vec2(k,.5));
      c.rgb*=vec3(1.06,1.,.89)*(.62+.38*c.a);
      c.a=pow(c.a,.69);
      if(mode==1) {
        float alpha=.30*stripe(k,.17,.005)+.3*stripe(k,.32,.006)+.49*stripe(k,.46,.008)
          +.36*stripe(k,.69,.003)+.6*stripe(k,.94,.014)+.3*stripe(k,.85,.007);
        c=vec4(.66,.83,.87,alpha*.36);
      }
      if(mode==2) c=vec4(.71,.68,.58,.16*stripe(k,.51,.004)+.19*stripe(k,.98,.004));
      if(mode==3) c=vec4(.9,.83,.75,.51);
      gl_FragColor=vec4(c.rgb*mix(.14,1.,shadow),c.a);
    }`,{transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true})
}

export function corona() {
  const mat=shader({noise:texture('sun'),clock:0,radius:1},`
    varying vec2 pt;
    uniform float radius;
    void main() {
      pt=position.xy*7.;
      vec4 center=modelViewMatrix*vec4(0.,0.,0.,1.);
      float factor=1./sqrt(max(.1,1.-radius*radius/(center.z*center.z)));
      center.xy+=pt*radius*factor;
      gl_Position=projectionMatrix*center;
    }`,`
    varying vec2 pt;
    uniform sampler2D noise;
    uniform float clock;
    void main() {
      float r=length(pt);
      if(r<.99) discard;
      float h=max(0.,r-1.);
      float a=atan(pt.y,pt.x)/6.283185+.5;
      float wide=texture2D(noise,vec2(a,.55+h*.035)).r;
      float ray=texture2D(noise,vec2(a+wide*.001,h*.06+.26)).r;
      vec3 glow=vec3(1.,.315,.052)*.50*exp(-1.6*h)
               +vec3(1.,.27,.062)*.115*exp(-.57*h)
               +vec3(1.,.66,.20)*.67*exp(-h*8.);
      glow*=.74+.58*wide+.17*ray;
      glow+=vec3(1.,.39,.09)*.22*pow(ray,3.)*exp(-h*.8);
      if(h<.5) {
        float u=texture2D(noise,vec2(a*2.-clock*.00025,h*.8+.24)).r;
        float v=texture2D(noise,vec2(a+u*.003+.00046*clock,h*.35+.23+.013*wide)).r;
        float flare=texture2D(noise,vec2(a+v*.001,.47)).r;
        glow+=vec3(1.,.61,.13)*3.2*pow(u*v,1.6)*pow(flare+.45,3.)*exp(-h*15.);
      }
      glow+=vec3(1.,.48,.14)*.043*exp(-abs(pt.y)*17.-h*.64);
      gl_FragColor=vec4(glow*(1.-smoothstep(4.5,7.,r)),1.);
    }`,{transparent:true,blending:T.AdditiveBlending,depthWrite:false})
  const halo=new T.Mesh(new T.PlaneGeometry(2,2),mat)
  halo.frustumCulled=false
  halo.renderOrder=1
  return halo
}
