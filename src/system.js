import * as T from 'three'
import { bodies, byId } from './catalog.js'
import { positions, viewVector, radiusOf } from './orbits.js'
import { surface, atmosphere, ringMaterial, corona, textureVersion } from './materials.js'
import { sky, belt, orbitLine } from './space.js'

const clamp=T.MathUtils.clamp
const blend=T.MathUtils.lerp
const smooth=T.MathUtils.smoothstep
const initial={az:3.842,el:.405,roll:-.196}
const portrait={az:3.54,el:.347,roll:-1.43}
const halfFov=Math.tan(Math.PI/12)
const noMotion=matchMedia('(prefers-reduced-motion: reduce)')
const sphereHigh=new T.SphereGeometry(1,128,80)
const sphereMedium=new T.SphereGeometry(1,64,40)
const sphereLow=new T.SphereGeometry(1,24,16)

function model(b,scene,labels,onSelect) {
  const group=new T.Group()
  const sphere=new T.Mesh(sphereMedium,surface(b))
  sphere.scale.set(...(b.shape||[1,1,1]))
  group.add(sphere)
  let air,ring
  if(b.air) {
    air=new T.Mesh(sphereMedium,atmosphere(b))
    air.scale.copy(sphere.scale).multiplyScalar(1.067)
    group.add(air)
  }
  if(b.ring) {
    const geo=new T.RingGeometry(...b.ring,256,1)
    geo.rotateX(-Math.PI/2)
    ring=new T.Mesh(geo,ringMaterial(b))
    ring.renderOrder=2
    group.add(ring)
  }
  const orbit=b.id!=='sun' && orbitLine(b)
  if(orbit) scene.add(orbit)
  scene.add(group)
  const label=document.createElement('button')
  label.className=`label ${b.type}`
  label.style.setProperty('--tone',b.tone)
  label.textContent=b.name
  label.setAttribute('aria-label',`Približi: ${b.name}`)
  label.addEventListener('click',()=>onSelect(b.id))
  label.dataset.body=b.id
  labels.append(label)
  return {b,group,sphere,air,ring,orbit,label,x:0,y:0,pixels:0,depth:0}
}

function controls(canvas,move,zoom,hitTest,onSelect) {
  const pointers=new Map()
  let travel=0
  function span(){
    const [a,b]=[...pointers.values()]
    return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))
  }
  canvas.addEventListener('wheel',e=>{
    e.preventDefault()
    zoom(Math.exp(clamp(e.deltaY*(e.deltaMode===1?.044:.0014),-.55,.55)))
  },{passive:false})
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0) return
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
    travel=pointers.size>1?100:0
    canvas.style.cursor='grabbing'
  })
  canvas.addEventListener('pointermove',e=>{
    const x=e.clientX, y=e.clientY
    const old=pointers.get(e.pointerId)
    if(!old){
      canvas.style.cursor=hitTest(x,y)?'pointer':'grab'
      return
    }
    const dist=pointers.size===2?span():0
    pointers.set(e.pointerId,{x,y})
    if(dist) return zoom(dist/span())
    const dx=x-old.x,dy=y-old.y
    travel+=Math.abs(dx)+Math.abs(dy)
    if(travel>4) move(dx,dy)
  })
  canvas.addEventListener('pointerup',e=>{
    if(!pointers.delete(e.pointerId)) return
    canvas.style.cursor='grab'
    if(travel<=4 && !pointers.size) {
      const m=hitTest(e.clientX,e.clientY)
      if(m) onSelect(m.b.id)
    }
  })
  canvas.addEventListener('lostpointercapture',e=>pointers.delete(e.pointerId))
}

export function createSystem(canvas,labels,prefs,onSelect,days) {
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
  const scene=new T.Scene()
  const camera=new T.PerspectiveCamera(30,1,.001,600)
  const models=bodies.map(b=>model(b,scene,labels,onSelect))
  const halo=corona()
  const belts=[belt(false),belt(true)]
  scene.add(halo,...belts)
  let states=positions(days,prefs.real)
  let width,height,dpr,stars,selected=null,flight,frameTime=performance.now()
  let current={...initial,d:34,cx:.5,cy:.452}
  let goal={...current}
  let lastRenderKey
  const center=new T.Vector3()
  const landscapePhone=()=>height<=560 && width>height
  const narrowView=()=>width<760 && !landscapePhone()
  const homeDistance=()=>{
    const aspect=width/height
    if(prefs.real) return 101*Math.max(1,1.25/aspect)
    if(aspect<.93) return Math.min(152,Math.max(57,30.8/aspect))
    return Math.max(landscapePhone()?38:32.25,54.1/aspect)
  }
  const shortSide=()=>Math.min(width,height)
  const limits=()=>{
    const r=selected ? radiusOf(byId[selected],prefs.real) : radiusOf(byId.sun,prefs.real)
    return [r*(byId[selected]?.shape?.[0]||1)*1.11, prefs.real?485:175]
  }
  function view(){
    const tall=width/height<.93
    if(!selected && landscapePhone()) return {az:3.74,el:.354,roll:-.148,d:homeDistance(),cx:.49,cy:.45}
    if(!selected) return {...(tall?portrait:initial),d:homeDistance(),cx:.5,cy:tall?.478:.452}
    const b=byId[selected]
    const mobile=narrowView()
    const r=radiusOf(b,prefs.real)
    const span=mobile ? Math.min(width*.84,height*.39) : Math.min(height*.56,Math.max(150,width-360)*.8)
    const factor=b.ring ? (mobile?b.ring[1]:b.id==='saturn'?1.67:b.id==='haumea'?2.1:1.55) : 1
    const d=r*Math.hypot(1,height*factor/(span*halfFov))
    const origin=states[b.parent||b.id].pos
    const angle=Math.atan2(origin.z,-origin.x)
    const offset=b.id==='saturn'?.86:.82
    const az=b.id==='sun'?initial.az:angle+offset
    // Keep the rings open to the camera at different epochs.
    const el=b.id==='saturn' ? .39-Math.asin(.08544*Math.cos(az)+.4624*Math.sin(az)) : .24
    return {az,el,
      roll:0,d,cx:mobile?.5:.5+Math.min(195,width*.208)/width,cy:mobile?.325:.48}
  }
  function resize(){
    lastRenderKey=null
    const previous=width&&height?view():null
    width=canvas.clientWidth
    height=canvas.clientHeight
    dpr=Math.min(devicePixelRatio||1,2,Math.max(1,2440/width))
    renderer.setPixelRatio(dpr)
    renderer.setSize(width,height,false)
    camera.aspect=width/height
    camera.updateProjectionMatrix()
    if(stars) stars.material.uniforms.pixel.value=dpr
    for(const obj of belts) obj.material.uniforms.pixel.value=dpr
    const layout=view()
    if(previous) {
      layout.d=clamp(layout.d*(goal.d/previous.d),...limits())
      // Preserve the user's camera changes even if the viewport crosses
      // a breakpoint. The default framing follows the new aspect ratio.
      layout.az=selected?goal.az:layout.az+goal.az-previous.az
      layout.el=clamp(selected?goal.el:layout.el+goal.el-previous.el,-1.553,1.553)
    }
    goal={...layout}
    current={...goal}
    flight=null
  }
  resize()
  window.addEventListener('resize',resize)
  canvas.addEventListener('webglcontextrestored',()=>{lastRenderKey=null})
  function orient(){
    const v=viewVector(current.az,current.el)
    camera.position.copy(center).addScaledVector(v,current.d)
    camera.lookAt(center)
    camera.rotateZ(current.roll)
    camera.near=Math.max(current.d/2000,1e-11)
    camera.far=560
    camera.setViewOffset(width,height,width*(.5-current.cx),height*(.5-current.cy),width,height)
    camera.updateMatrixWorld()
  }
  orient()
  stars=sky(scene,camera)
  stars.material.uniforms.pixel.value=dpr
  function focus(id,reset=false) {
    selected=id
    goal=view()
    const angle=goal.az-current.az
    goal.az=current.az+Math.atan2(Math.sin(angle),Math.cos(angle))
    const separation=center.distanceTo(states[id||'sun'].pos)
    flight={from:{...current},center:center.clone(),separation,start:performance.now(),
      ms:noMotion.matches||reset?0:clamp(620+Math.log1p(separation)*175,620,1350)}
  }
  function move(dx,dy) {
    const scale=2.9/shortSide()
    goal.az-=(dx*Math.cos(current.roll)+dy*Math.sin(current.roll))*scale
    goal.el=clamp(goal.el+(dy*Math.cos(current.roll)-dx*Math.sin(current.roll))*scale,-1.553,1.553)
  }
  function zoom(factor) {
    goal.d=clamp(goal.d*factor,...limits())
  }
  function cameraTick(now,dt) {
    const target=states[selected||'sun'].pos
    if(flight) {
      const q=flight.ms?smooth(now-flight.start,0,flight.ms):1
      for(const k of ['az','el','roll','cx','cy']) current[k]=blend(flight.from[k],goal[k],q)
      // Pull away while travelling between bodies. The final descent is
      // logarithmic so even a moon only a few km across stays in view.
      const travel=flight.separation
      const high=Math.max(travel*1.6,flight.from.d,goal.d)
      const logFrom=Math.log(flight.from.d),logTo=Math.log(goal.d)
      const fadeIn=selected && high/goal.d>24
      const t=fadeIn?smooth(q,0,.72):q
      center.lerpVectors(flight.center,target,t)
      if(fadeIn) {
        const mid=Math.log(high)
        current.d=Math.exp(q<.36 ? blend(logFrom,mid,smooth(q,0,.36)) : blend(mid,logTo,smooth(q,.36,1)))
      } else {
        current.d=blend(flight.from.d,goal.d,q)+travel*1.7*q*(1-q)
      }
      if(q===1) flight=null
    } else {
      center.copy(target)
      const change=noMotion.matches?1:1-Math.exp(-dt*.015)
      for(const k of ['az','el','roll','cx','cy','d']) current[k]=blend(current[k],goal[k],change)
    }
    orient()
  }
  function hitTest(x,y) {
    const list=models.filter(m=>m.group.visible && m.inFrame &&
      (m.pixels>=1 || m.labelShown) && Math.hypot(x-m.x,y-m.y)<Math.max(m.pixels,10))
    const distance=m=>Math.max(0,Math.hypot(x-m.x,y-m.y)-m.pixels)
    return list.sort((a,b)=>distance(a)-distance(b)||a.depth-b.depth)[0]
  }
  controls(canvas,move,zoom,hitTest,onSelect)

  const tmp=new T.Vector3()
  const light=new T.Vector3()
  const viewLight=new T.Vector3()
  const inv=new T.Quaternion()
  const v=new T.Vector3()
  function drawModel(m,time,elapsed) {
    const {b,group,sphere,air,ring,orbit}=m
    const s=states[b.id]
    const parent=b.parent ? states[b.parent] : null
    const family=!!selected && (b.parent||b.id)===(byId[selected].parent||selected)
    const near=!!selected && current.d/states[selected].radius<55
    const isFocus=selected===b.id
    const isMoon=b.type==='moon',isDwarf=b.type==='dwarf'
    const belongsToDwarf=byId[b.parent||b.id].type==='dwarf'
    const allowed=(!isMoon||prefs.moons||isFocus) && (!belongsToDwarf||prefs.dwarfs||family)
    const viewPos=tmp.copy(s.pos).applyMatrix4(camera.matrixWorldInverse)
    const depth=m.depth=-viewPos.z
    const scale=height/(2*halfFov*Math.max(1e-14,depth))
    const parentR=parent ? parent.radius*scale:0
    const boost=isMoon && !prefs.real && !family && b.id!=='moon' ? .44+.56*smooth(parentR,64,124):1
    const size=s.radius*boost
    m.pixels=scale*size
    viewPos.applyMatrix4(camera.projectionMatrix)
    m.x=(viewPos.x+1)*width/2
    m.y=(1-viewPos.y)*height/2
    const margin=m.pixels*(b.ring?.[1]||1.4)+10
    m.inFrame=depth>0 && m.x>-margin && m.x<width+margin && m.y>-margin && m.y<height+margin
    group.visible=allowed && (!near||family||prefs.real) && (m.inFrame||b.id==='sun')
    if(b.id==='sun') halo.visible=false
    if(orbit) {
      let amount=isMoon?.31:isDwarf?.14:.40
      if(isMoon) amount*=family?.72:smooth(parentR,65,145)
      if(isDwarf && !prefs.real) amount*=smooth(current.d,36,68)
      if(!isMoon && selected) amount*=smooth(current.d/states[selected].radius,15,62)
      if(near && !family) amount=0
      if(isMoon && isFocus) amount*=smooth(current.d/s.radius,7,14)
      orbit.visible=prefs.orbits && allowed && amount>.01
      if(orbit.visible) orbit.update(s.path,parent?.pos,amount)
    }
    if(!group.visible) return
    group.position.copy(s.pos)
    group.scale.setScalar(size)
    group.quaternion.copy(s.axis)
    sphere.quaternion.copy(s.axis).invert().multiply(s.orientation)
    sphere.geometry=m.pixels<11?sphereLow:m.pixels>78?sphereHigh:sphereMedium
    const u=sphere.material.uniforms
    if(b.id==='sun') {
      u.clock.value=elapsed
      halo.material.uniforms.clock.value=elapsed
      halo.material.uniforms.radius.value=Math.max(size,prefs.real?1.7/scale:0)
      halo.visible=depth>0 && (!near||isFocus||prefs.real)
      return
    }
    const fill=prefs.real?0:1-smooth(m.pixels/shortSide(),.075,.19)
    light.copy(parent?.pos||s.pos).negate().normalize()
    viewLight.copy(light).transformDirection(camera.matrixWorldInverse)
    // Keep a visible crescent on the inner planets even in the compressed view.
    if(fill>0) {
      viewLight.z+=fill*(.285+.79*Math.max(0,-viewLight.z))
      viewLight.normalize()
    }
    u.lightDir.value.copy(viewLight)
    u.fill.value=fill
    if(u.drift) u.drift.value=(time%66)/66
    if(air) {
      air.visible=m.pixels>5
      air.geometry=sphere.geometry
      air.material.uniforms.lightDir.value.copy(viewLight)
    }
    if(ring) {
      v.copy(light).applyQuaternion(inv.copy(s.axis).invert())
      ring.material.uniforms.sun.value.copy(v)
      if(u.localSun) u.localSun.value.copy(light).applyQuaternion(inv.copy(s.orientation).invert())
    }
  }

  function drawLabels() {
    const boxes=[]
    const mobile=narrowView()
    const family=selected && (byId[selected].parent||selected)
    for(const m of models) {
      m.labelShown=false
      if(m.group.visible && m.inFrame && m.pixels>2) {
        const r=Math.min(1000,m.pixels)
        boxes.push([m.x-r,m.y-r,m.x+r,m.y+r])
      }
    }
    if(prefs.labels && !flight) for(const m of models) {
      const {b,x,y,pixels,label}=m
      if(!m.group.visible || !m.inFrame || b.id===selected || pixels>height*.37) continue
      const tiny=pixels<2
      if(b.parent && b.parent!==family && states[b.parent].radius*height/(m.depth*halfFov)<158) continue
      if(b.parent && tiny && !family) continue
      if(selected && current.d/states[selected].radius<52 && (b.parent||b.id)!==family) continue
      if((mobile||landscapePhone()) && b.type==='dwarf' && !selected && !prefs.real && current.d<homeDistance()*1.2) continue
      const w=(mobile?6.2:7.35)*b.name.length+16
      const h=mobile?21:24
      const upright=width/height<.93&&!selected
      const lift=b.id==='saturn'?(upright?2.25:1.33):b.id==='haumea'?1.52:b.id==='uranus'&&!upright?1.48:1
      const gap=pixels*lift+(mobile?13:17)+(b.id==='sun'?4:0)
      const candidates=[[x,y+gap],[x,y-gap],[x+gap+w/2-7,y],[x-gap-w/2+7,y]]
      const spot=candidates.find(([cx,cy])=>{
        if(cx<w/2+3||cx>width-w/2-3||cy<65||cy>height-(mobile?88:64)) return false
        if(!mobile && cy<(landscapePhone()?65:89) && (cx<255||cx>width-466)) return false
        if(!mobile && cy>height-(landscapePhone()?76:114) && Math.abs(cx-width/2)<262) return false
        if(cx>width-84 && cy>height-253) return false
        if(selected && (mobile ? cy>height*.59:cx<Math.min(width*.35,390)+w/2)) return false
        return !boxes.some(q=>cx+w/2>q[0]&&cy+h/2>q[1]&&cx-w/2<q[2]&&cy-h/2<q[3])
      })
      if(!spot) continue
      const [cx,cy]=spot
      boxes.push([cx-w/2,cy-h/2,cx+w/2,cy+h/2])
      label.style.transform=`translate(${cx}px,${cy}px) translate(-50%,-50%)`
      label.classList.toggle('marker',tiny)
      if(tiny) {
        label.style.setProperty('--mx',`${x-cx}px`)
        label.style.setProperty('--my',`${y-cy}px`)
      }
      m.labelShown=true
    }
    for(const m of models) if(m.label.hidden===m.labelShown) m.label.hidden=!m.labelShown
  }
  function render(time,now) {
    const dt=now-frameTime
    frameTime=now
    // If paused, stop redrawing once the camera and textures have settled.
    const key=[time,textureVersion,...Object.values(prefs)].join(':')
    const stationary=!flight && Object.keys(goal).every(k=>Math.abs(current[k]-goal[k])<Math.max(1e-13,Math.abs(goal[k])*1e-7))
    if(stationary && lastRenderKey===key) return
    lastRenderKey=stationary?key:null
    states=positions(time,prefs.real)
    cameraTick(now,dt)
    for(const m of models) drawModel(m,time,(time%600)*2)
    for(const [i,particles] of belts.entries()){
      const u=particles.material.uniforms
      u.amount.value=(i===0?.91:.31*smooth(current.d,38,82))*(selected?smooth(current.d/states[selected].radius,30,95):1)
      particles.visible=prefs.belt&&u.amount.value>.01
      if(!particles.visible) continue
      u.actual.value=Number(prefs.real)
      u.zoom.value=prefs.real?24:30
      u.days.value=time
    }
    renderer.render(scene,camera)
    drawLabels()
  }
  return {focus,zoom,move,render,home:()=>focus(null),scale(time){
    states=positions(time,prefs.real)
    focus(selected,true)
  }}
}
