import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { bodies, byId, planets, moons, dwarfs } from '../src/catalog.js'
import { AU, DEG, START_DAY, elements, eccentricAnomaly, positions } from '../src/orbits.js'

test('catalogue has one object per ID and all major groups',()=>{
  assert.equal(Object.keys(byId).length,bodies.length)
  assert.equal(planets.length,8)
  assert.equal(moons.length,24)
  assert.equal(dwarfs.length,5)
  for(const b of moons) assert.ok(byId[b.parent]?.orbit)
})

test('Kepler residual stays small over the full date range',()=>{
  for(const day of [-73048,-1555.123,0,5557,9655.5,18627]){
    for(const b of bodies.slice(1)) {
      const {mean,e}=elements(b,day)
      const E=eccentricAnomaly(mean,e)
      assert.ok(Math.abs(E-e*Math.sin(E)-(mean%360)*DEG)<1e-9,b.id)
    }
  }
})

test('J2000 ecliptic positions agree with JPL Horizons vectors within approximation tolerances',()=>{
  // Horizons VECTORS, center 500@10, TDB 2451545, J2000, ecliptic, AU.
  const ref=[
    ['earth',-.177158784,.967219352,-.000001139,.0001],
    ['jupiter',4.00117716,2.93857611,-.101785277,.01],
    ['neptune',16.81204697,-24.99176289,.12722288,.01]
  ]
  const actual=positions(0,true)
  for(const [id,x,y,z,tol] of ref)
    assert.ok(actual[id].pos.distanceTo(new Vector3(x,z,-y))<tol,id)
})

test('true scale, orbital planes, and overview angular positions are consistent',()=>{
  for(const d of [-5555,0,START_DAY,9655.5,12345.6]) {
    const real=positions(d,true),overview=positions(d,false)
    for(const b of bodies){
      assert.ok(Math.abs(real[b.id].radius*AU-b.radius)<1e-8)
      assert.ok(Math.abs(1-real[b.id].orientation.length())<1e-8)
      if(!b.period) continue
      const a=real[b.id],p=b.parent||'sun'
      const vector=a.pos.clone().sub(real[p].pos)
      const display=overview[b.id].pos.clone().sub(overview[p].pos)
      assert.ok(Math.abs(vector.length()*AU-a.path.distanceKm)<1e-4,b.id)
      assert.ok(vector.normalize().distanceTo(display.normalize())<1e-8,b.id)
    }
  }
})

test('the equatorial north pole is inclined correctly to the ecliptic',()=>{
  const s=positions(START_DAY)
  const tilt=id=>Math.acos(new Vector3(0,1,0).applyQuaternion(s[id].axis).y)/DEG
  assert.ok(Math.abs(tilt('earth')-23.43928)<.001)
  assert.ok(tilt('jupiter')<4)
  assert.ok(tilt('uranus')>96&&tilt('uranus')<100)
})
