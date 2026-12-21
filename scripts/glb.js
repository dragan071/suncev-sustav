import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { Document, NodeIO } from '@gltf-transform/core'
import { KHRLightsPunctual } from '@gltf-transform/extensions'
import { validateBytes } from 'gltf-validator'
import sharp from 'sharp'
import { PerspectiveCamera, Vector3 } from 'three'
import { bodies } from '../src/catalog.js'
import { positions, TAU, viewVector, START_DAY } from '../src/orbits.js'

const io=new NodeIO().registerExtensions([KHRLightsPunctual])
const doc=new Document()
const buffer=doc.createBuffer()
const scene=doc.createScene('Sunčev sustav · pregled')
doc.getRoot().setDefaultScene(scene)
scene.setExtras({
  datum:'20. 03. 2015. 12:00 UTC',
  mjerilo:'Pregledno: uvećana tijela i smanjeni razmaci između putanja.',
  izvori:await readFile('IZVORI.md','utf8')
})
const states=positions(START_DAY)
const values=(type,array)=>doc.createAccessor().setBuffer(buffer).setType(type).setArray(array)
function geometry(xyz,uv,indices,normals) {
  const position=values('VEC3',Float32Array.from(xyz))
  const normal=values('VEC3',Float32Array.from(normals))
  const texCoord=values('VEC2',Float32Array.from(uv))
  const index=values('SCALAR',Uint16Array.from(indices))
  return ()=>doc.createPrimitive().setIndices(index).setAttribute('POSITION',position)
    .setAttribute('TEXCOORD_0',texCoord).setAttribute('NORMAL',normal)
}

// The closed, Y-up Sculta sphere has shared vertices. Split only the longitude
// seam and poles so the equirectangular maps can be wrapped without streaks.
async function readSphere() {
  const base=await io.read('assets/sfera.glb')
  const sphere=base.getRoot().listMeshes()[0].listPrimitives()[0]
  const pos=sphere.getAttribute('POSITION').getArray()
  const triangles=sphere.getIndices().getArray()
  const xyz=[],uv=[],ids=[],cache=new Map()
  for(let i=0;i<triangles.length;i+=3) {
    const vertices=Array.from(triangles.slice(i,i+3),idx=>{
      const [x,y,z]=new Vector3().fromArray(pos,3*idx).normalize().toArray()
      return {idx,x,y,z,u:(.5+Math.atan2(-z,x)/TAU)%1,v:Math.acos(y)/Math.PI}
    })
    const ring=vertices.filter(v=>Math.abs(v.y)<.99999)
    if(Math.max(...ring.map(v=>v.u))-Math.min(...ring.map(v=>v.u))>.5)
      for(const v of ring) if(v.u<.5) v.u++
    for(const v of vertices) {
      if(Math.abs(v.y)>.99999) v.u=(ring[0].u+ring[1].u)/2
      const key=`${v.idx}:${v.u}`
      if(!cache.has(key)) {
        cache.set(key,xyz.length/3)
        xyz.push(v.x,v.y,v.z)
        uv.push(v.u,v.v)
      }
      ids.push(cache.get(key))
    }
  }
  return geometry(xyz,uv,ids,xyz)
}
const sphere=await readSphere()

function rings(b) {
  const xyz=[],normal=[],uv=[],indices=[]
  for(let k=0;k<=256;k++){
    const a=k*TAU/256
    for(const [side,r] of b.ring.entries()) {
      xyz.push(r*Math.cos(a),0,-r*Math.sin(a))
      normal.push(0,1,0)
      uv.push(side,.5)
    }
    const j=k*2
    if(k!==256) indices.push(j,j+1,j+2,j+2,j+1,j+3)
  }
  return geometry(xyz,uv,indices,normal)()
}

const input=name=>sharp(`assets/maps/${name}.webp`)
async function map(b) {
  const w=['planet','star'].includes(b.type)?2048:1024
  const base=input(b.id).resize(w,w/2)
  if(b.id==='sun') base.linear([.45,1.12,.62],[193,48,-31])
  if(b.id==='earth') {
    const image=await input('clouds').resize(w,w/2).linear(1.35,0).toBuffer()
    base.composite([{input:image,blend:'screen'}])
  }
  const jpg=await base.jpeg({quality:90,chromaSubsampling:'4:4:4'}).toBuffer()
  return doc.createTexture(b.name).setMimeType('image/jpeg').setImage(jpg)
}
const pathGroup=doc.createNode('Putanje planeta')
const pathMat=doc.createMaterial('Putanje').setBaseColorFactor([.08,.11,.17,.58])
  .setAlphaMode('BLEND').setMetallicFactor(0).setEmissiveFactor([.12,.14,.21])
const nodes={}
for(const b of bodies) {
  const state=states[b.id]
  const tex=await map(b)
  const emission=b.id==='sun'?1:b.type==='moon'?.12:.09
  const material=doc.createMaterial(b.name).setBaseColorTexture(tex).setMetallicFactor(0)
    .setRoughnessFactor(.95).setEmissiveTexture(tex).setEmissiveFactor(Array(3).fill(emission))
  const mesh=doc.createMesh(b.name).addPrimitive(sphere().setMaterial(material))
  const node=doc.createNode(b.name).setExtras({poluprecnikKm:b.radius,opis:b.text})
  nodes[b.id]=node
  if(b.parent) {
    nodes[b.parent].addChild(node)
    node.setTranslation(state.pos.clone().sub(states[b.parent].pos).toArray())
  } else {
    scene.addChild(node)
    node.setTranslation(state.pos.toArray())
  }
  const radii=(b.shape||[1,1,1]).map(s=>state.radius*s)
  node.addChild(doc.createNode(`${b.name} · površina`).setMesh(mesh)
    .setRotation(state.orientation.toArray()).setScale(radii))
  if(b.ring) {
    const mat=doc.createMaterial(`${b.name} · prstenovi`).setDoubleSided(true).setAlphaMode('BLEND')
      .setMetallicFactor(0).setRoughnessFactor(1)
    if(b.id==='saturn'){
      const tex=doc.createTexture('Saturn · prstenovi').setMimeType('image/png')
        .setImage(await readFile('assets/maps/rings.png'))
      mat.setBaseColorTexture(tex).setEmissiveTexture(tex).setEmissiveFactor([.11,.1,.08])
    } else mat.setBaseColorFactor([.52,.52,.47,b.id==='haumea'?.53:.035])
    const mesh=doc.createMesh('Prstenovi').addPrimitive(rings(b).setMaterial(mat))
    node.addChild(doc.createNode(`${b.name} · prstenovi`).setMesh(mesh)
      .setRotation(state.axis.toArray()).setScale(Array(3).fill(state.radius)))
  }
  if(b.type==='planet'){
    const line=[]
    for(let i=0;i<=512;i++) line.push(...state.path.at(TAU*i/512).toArray())
    const attr=values('VEC3',Float32Array.from(line))
    const mesh=doc.createMesh().addPrimitive(doc.createPrimitive().setMode(3)
      .setMaterial(pathMat).setAttribute('POSITION',attr))
    pathGroup.addChild(doc.createNode(`${b.name} · putanja`).setMesh(mesh))
  }
}
scene.addChild(pathGroup)
const lighting=doc.createExtension(KHRLightsPunctual)
const light=lighting.createLight('Sunčeva svjetlost').setType('point')
  .setColor([1,.948,.89]).setIntensity(240)
nodes.sun.setExtension('KHR_lights_punctual',light)
const camera=new PerspectiveCamera()
camera.position.copy(viewVector(3.842,.405)).multiplyScalar(36)
camera.lookAt(0,0,0)
camera.rotateZ(-.196)
const cam=doc.createCamera('Pregled').setType('perspective').setYFov(Math.PI/6).setZNear(.001).setZFar(250)
scene.addChild(doc.createNode('Kamera').setCamera(cam)
  .setTranslation(camera.position.toArray()).setRotation(camera.quaternion.toArray()))
const file=await io.writeBinary(doc)
const validation=await validateBytes(file)
if(validation.issues.numErrors || validation.issues.numWarnings) {
  console.error(validation.issues.messages.slice(0,5))
  throw Error('Neispravan glTF model')
}
await mkdir('dist',{recursive:true})
await writeFile('dist/Suncev-sistem.glb',file)
console.log('dist/Suncev-sistem.glb',Math.round(file.length/1048576)+' MiB',bodies.length,'tijela')
