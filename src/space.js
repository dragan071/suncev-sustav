import * as T from 'three'
import { texture, shader } from './materials.js'
import { TAU } from './orbits.js'

function randomSequence(seed) {
  return () => {
    seed=(Math.imul(1664525,seed)+1013904223)>>>0
    return seed/4294967296
  }
}

export function sky(scene,initialCamera) {
  const reference=initialCamera.quaternion.clone().invert()
  const orientation=new T.Matrix3().setFromMatrix4(new T.Matrix4()
    .makeRotationFromEuler(new T.Euler(-.067,-.345,-.54,'YXZ'))
    .multiply(new T.Matrix4().makeRotationFromQuaternion(reference)))
  const backdrop=new T.Mesh(new T.SphereGeometry(1,48,24),shader(
    {galaxy:texture('sky'),orientation},`
      uniform mat3 orientation;
      varying vec3 dir;
      void main() {
        dir=orientation*position;
        vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position=p.xyww;
      }`,`
      uniform sampler2D galaxy;
      varying vec3 dir;
      void main() {
        vec3 d=normalize(dir);
        vec2 uv=vec2(.5+atan(d.x,-d.z)/6.2831853,.5+asin(d.y)/3.14159265);
        vec3 texel=texture2D(galaxy,uv).rgb;
        float density=dot(texel,vec3(.34,.5,.16));
        vec3 dust=pow(max(0.,density-.044),1.58)*vec3(.20,.26,.405);
        vec3 base=vec3(.006,.011,.026)+vec3(.005,.008,.018)*(1.-abs(d.y));
        gl_FragColor=vec4(base+dust+texel*vec3(.032,.03,.054),1.);
      }`,{depthTest:false,depthWrite:false,side:T.BackSide}))
  backdrop.renderOrder=-1000
  backdrop.frustumCulled=false
  scene.add(backdrop)

  const random=randomSequence(783)
  const count=124000
  const xyz=new Float32Array(count*3),data=new Float32Array(count*3)
  for(let k=0;k<count;k++) {
    const y=random()*2-1
    const a=random()*TAU
    const xz=Math.sqrt(1-y*y)
    xyz.set([xz*Math.cos(a),y,xz*Math.sin(a)],k*3)
    const v=random()**6
    data.set([.66+.88*random()+v**3*1.63,.14+random()*.35+v*.84,random()],3*k)
  }
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.BufferAttribute(xyz,3))
  geom.setAttribute('params',new T.BufferAttribute(data,3))
  const starField=new T.Points(geom,shader({pixel:1},`
    uniform float pixel;
    attribute vec3 params;
    varying vec2 star;
    void main(){
      vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
      gl_Position=p.xyww;
      gl_PointSize=max(1.,params.x*pixel);
      star=params.yz;
    }`,`
    varying vec2 star;
    void main(){
      vec2 p=gl_PointCoord-.5;
      vec3 c=mix(vec3(.55,.72,1.),vec3(1.,.86,.69),star.y);
      gl_FragColor=vec4(c,star.x*exp(-13.*dot(p,p)));
    }`,{blending:T.AdditiveBlending,transparent:true,depthWrite:false}))
  starField.renderOrder=-999
  starField.frustumCulled=false
  scene.add(starField)
  return starField
}

// A representative particle population; individual objects are not ephemerides.
export function belt(outer) {
  const count=outer?11000:19500
  const rand=randomSequence(outer?150:42)
  const xyz=new Float32Array(count*3),attrs=new Float32Array(count*4)
  for(let i=0;i<count;i++){
    const s=(rand()+rand()+rand())/3
    const semimajor=outer?33+16*s:2.03+1.36*s
    xyz.set([semimajor,rand()*TAU,(rand()-.5)*(rand()+.12)*(outer?.28:.10)],3*i)
    attrs.set([rand()**3,rand(),rand(),TAU/(365.25*semimajor**1.5)],4*i)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(xyz,3))
  geo.setAttribute('params',new T.BufferAttribute(attrs,4))
  const material=shader({days:0,actual:0,amount:1,pixel:1,outer:outer?1:0,zoom:1},`
    attribute vec4 params;
    uniform float days,actual,amount,pixel,outer,zoom;
    varying vec4 color;
    void main(){
      float a=position.y+days*params.w;
      float dist=position.x;
      float r=mix(outer>.5?21.+(dist-41.)*.62:8.58+(dist-2.7)*1.18,dist,actual);
      vec3 p=r*vec3(cos(a),position.z,-sin(a));
      vec4 pos=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*pos;
      float f=clamp(zoom/max(-pos.z,.1),.47,3.);
      gl_PointSize=max(1.,(.53+params.x*1.51)*pixel*f);
      color=vec4(mix(vec3(.45,.49,.61),vec3(.95,.82,.66),params.y),amount*(.15+params.z*.55)*min(1.,f));
    }`,`
      varying vec4 color;
      void main(){
        vec2 p=gl_PointCoord-.5;
        gl_FragColor=vec4(color.rgb,color.a*(1.-smoothstep(.015,.33,dot(p,p))));
      }`,{transparent:true,depthWrite:false})
  const particles=new T.Points(geo,material)
  particles.frustumCulled=false
  particles.renderOrder=-20
  return particles
}

export function orbitLine(b) {
  const segments=b.parent?192:768
  const verts=new T.BufferAttribute(new Float32Array((segments+1)*3),3)
  const progress=new Float32Array(segments+1)
  for(let i=0;i<=segments;i++) progress[i]=i/segments
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',verts)
  geom.setAttribute('progress',new T.BufferAttribute(progress,1))
  const material=shader({opacity:1,planet:b.type==='planet'?1:0},`
    attribute float progress;
    varying float arc;
    void main() {
      arc=progress;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,`
    varying float arc;
    uniform float opacity,planet;
    void main(){
      float light=planet*pow(1.-arc,6.);
      vec3 tint=mix(vec3(.50,.57,.70),vec3(.8,.86,.94),light);
      gl_FragColor=vec4(tint,opacity*(1.+light*.8));
    }`,{transparent:true,depthWrite:false})
  const line=new T.Line(geom,material)
  line.frustumCulled=false
  line.renderOrder=-10
  const v=new T.Vector3()
  line.update=(path,center,opacity)=>{
    material.uniforms.opacity.value=opacity
    if(center) line.position.copy(center)
    for(let i=0;i<=segments;i++){
      path.at(path.E-TAU*i/segments,v)
      verts.setXYZ(i,v.x,v.y,v.z)
    }
    verts.needsUpdate=true
  }
  return line
}
