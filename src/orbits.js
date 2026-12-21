import { Vector3, Matrix4, Quaternion } from 'three'
import { bodies, byId } from './catalog.js'

export const AU = 149597870.7
export const DAY = 86400000
export const J2000 = Date.UTC(2000, 0, 1, 12)
export const START_DAY = (Date.UTC(2015,2,20,12)-J2000)/DAY
export const DEG = Math.PI / 180
export const TAU = Math.PI * 2
const obliquity = -23.43928 * DEG
const up = new Vector3(0,1,0)
const right = new Vector3(1,0,0)

// Three.js world convention: X at the vernal equinox, Y north, -Z at 90°.
// Rotate the equatorial axes by -ε about X to get ecliptic coordinates.
function equator([ra,dec]) {
  const longitude = ra * DEG
  const latitude = dec * DEG
  const axis = new Vector3(Math.cos(longitude)*Math.cos(latitude),Math.sin(latitude),
    -Math.sin(longitude)*Math.cos(latitude)).applyAxisAngle(right,obliquity)
  const node = new Vector3(-Math.sin(longitude),0,-Math.cos(longitude)).applyAxisAngle(right,obliquity)
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(node,axis,node.clone().cross(axis)))
}
const axes = new Map(bodies.filter(b => b.pole).map(b => [b.id, equator(b.pole)]))

// Return the osculating ellipse and mean anomaly at 'days' from J2000.
export function elements(b,days) {
  if (b.type === 'planet') {
    const t=days/36525
    const [a,e,i,l,p,n]=b.orbit.slice(0,6).map((v,k)=>v+t*b.orbit[k+6])
    return {a,e,i,n,w:p-n,mean:l-p}
  }
  if (b.type === 'dwarf') {
    const [a,e,i,n,w,m,period]=b.orbit
    return {a,e,i,n,w,mean: m+360*(days-9655.5)/period}
  }
  let n=b.node, w=b.peri
  if (b.id === 'moon') {
    n-=360*days/(18.6*365.25)
    w+=360*days/(8.85*365.25)+b.node-n
  }
  return {a:b.km/AU,e:b.e,i:b.inc,n,w,mean:b.phase+360*days/b.period+b.node-n+b.peri-w}
}

export function eccentricAnomaly(mean,e) {
  const m=(mean%360)*DEG
  let E=m
  for(let k=0;k<7;k++) {
    const d=(E-e*Math.sin(E)-m)/(1-e*Math.cos(E))
    E-=d
    if(Math.abs(d)<1e-10) break
  }
  return E
}

export function radiusOf(b,real) {
  if (real) return b.radius/AU
  return b.size*(b.parent ? byId[b.parent].size : 1)
}

export function ellipse(b,days,real) {
  const {a,e,i,n,w,mean}=elements(b,days)
  const plane=new Quaternion().setFromAxisAngle(up,n*DEG)
    .multiply(new Quaternion().setFromAxisAngle(right,i*DEG))
  if(b.parent && b.id!=='moon') plane.premultiply(axes.get(b.parent))
  const basis=plane.multiply(new Quaternion().setFromAxisAngle(up,w*DEG))
  const length=real?a:b.distance*(b.parent ? byId[b.parent].size : 1)
  const major=new Vector3(length,0,0).applyQuaternion(basis)
  const minor=new Vector3(0,0,-length*Math.sqrt(1-e*e)).applyQuaternion(basis)
  const E=eccentricAnomaly(mean,e)
  return {
    at: (angle=E,out=new Vector3())=>out.copy(major).multiplyScalar(Math.cos(angle)-e)
      .addScaledVector(minor,Math.sin(angle)),
    E, basis, distanceKm: a*AU*(1-e*Math.cos(E))
  }
}

// All positions computed in double precision before the camera transform.
export function positions(days,real=false) {
  const states={}
  for(const b of bodies) {
    const path=b.id==='sun'?null:ellipse(b,days,real)
    const pos=path ? path.at() : new Vector3()
    const axis=b.parent ? path.basis : axes.get(b.id)
    const spin = b.parent
      ? Math.atan2(...moonDirection(pos,axis)) + Math.PI
      : baseRotation(b) + TAU*(days%b.rotation)/b.rotation
    const orientation=axis.clone().multiply(new Quaternion().setFromAxisAngle(up,spin))
    if(b.parent) pos.add(states[b.parent].pos)
    states[b.id]={pos,axis,orientation,radius:radiusOf(b,real),path}
  }
  return states
}

function moonDirection(pos,axis) {
  const p=pos.clone().applyQuaternion(axis.clone().invert())
  return [-p.z,p.x]
}

function baseRotation(b) {
  // At J2000 Greenwich was 280.46° east of the equinox; the UV map starts at 180°.
  if(b.id==='earth') return (280.46062-90)*DEG
  return ({jupiter:1.3,mars:3.12,pluto:2.4,venus:1,saturn:0,mercury:2.9})[b.id] ?? 0
}

export function viewVector(az,el) {
  return new Vector3(Math.cos(az)*Math.cos(el),Math.sin(el),-Math.sin(az)*Math.cos(el))
}
