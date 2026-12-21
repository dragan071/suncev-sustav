import './style.css'
import {
  createElement, CalendarDays, Rewind, FastForward, Play, Pause, ChevronUp, ChevronRight,
  SlidersHorizontal, LayoutGrid, Maximize, Minimize, Minus, Plus, Scan, Search, Volume2,
  VolumeX, Check, X, CircleHelp, Undo2, Ruler, Orbit, Tags, Moon, Eclipse, Sparkles
} from 'lucide'
import { bodies, planets, dwarfs, moons, byId, kinds, sun } from './catalog.js'
import { J2000, DAY, AU, START_DAY, ellipse } from './orbits.js'
import { createSystem } from './system.js'
import { maps } from './materials.js'

const icons={CalendarDays, Rewind, FastForward, Play, Pause, ChevronUp, ChevronRight,
  SlidersHorizontal, LayoutGrid, Maximize, Minimize, Minus, Plus, Scan, Search, Volume2,
  VolumeX, Check, X, CircleHelp, Undo2, Ruler, Orbit, Tags, Moon, Eclipse, Sparkles}
const $=selector=>document.querySelector(selector)
const $$=selector=>[...document.querySelectorAll(selector)]
function icon(name) { return createElement(icons[name],{'aria-hidden':'true'}) }
for(const i of $$('i[data-icon]')) i.replaceWith(icon(i.dataset.icon))
const make=(tag,text,style)=>{
  const el=document.createElement(tag)
  if(text) el.textContent=text
  if(style) el.className=style
  return el
}
const button=(text,action,style)=>{
  const el=make('button',text,style)
  el.type='button'
  el.addEventListener('click',action)
  return el
}
function setButton(el,symbol,name,title=name){
  el.setAttribute('aria-label',name)
  el.title=title
  el.replaceChildren(icon(symbol))
}
const prefs={real:false,orbits:true,labels:true,dwarfs:true,moons:true,belt:true}
let selected=null
let days=START_DAY
let panel=null,opener=null
const catalog=$('#catalog'), query=$('.query input'), results=$('#results')
const details=$('#details')
let tab='planet'
let app

function notice(text) {
  $('#notice').textContent=text
  $('#notice').hidden=false
  clearTimeout(notice.timer)
  notice.timer=setTimeout(()=>$('#notice').hidden=true,3600)
}
function closePanel(returnFocus=false) {
  if(!panel) return
  panel.hidden=true
  panel=null
  details.hidden=!selected
  for(const btn of $$('[data-panel]')) btn.setAttribute('aria-expanded','false')
  if(returnFocus && opener?.offsetParent) opener.focus()
}
function openPanel(id,trigger) {
  if(panel?.id===id) {closePanel();return}
  closePanel()
  opener=trigger
  panel=$(`#${id}`)
  details.hidden=id==='catalog'||innerWidth<760||!selected
  panel.hidden=false
  panel.scrollTop=0
  for(const btn of $$(`[data-panel=${id}]`)) btn.setAttribute('aria-expanded','true')
  if(id==='catalog') {
    query.value=''
    updateCatalog()
    if(trigger!==$('.catalog-button')) query.focus({preventScroll:true})
  }
  if(id==='date') fillDate(simulationDate())
}
for(const el of $$('[data-panel]')) {
  el.setAttribute('aria-expanded','false')
  el.setAttribute('aria-controls',el.dataset.panel)
  el.addEventListener('click',()=>openPanel(el.dataset.panel,el))
}
for(const close of $$('.close')) close.addEventListener('click',()=>closePanel(true))
document.addEventListener('pointerdown',e=>{
  if(!e.target.closest('.pop,[data-panel]')) closePanel()
})
const clean=text=>text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}|['ʻ’]/gu,'').trim()
function thumb(b) {
  const el=make('span','',`thumb ${b.id}`)
  el.style.setProperty('--map',`url("${maps[b.id]}")`)
  return el
}
function bodyLink(b) {
  const btn=button(null,()=>selectBody(b.id))
  btn.append(thumb(b),b.name)
  return btn
}
function updateCatalog(){
  const search=clean(query.value)
  const list=search ? bodies.filter(b=>clean(`${b.name} ${b.id}`).includes(search)) :
    tab==='planet' ? [sun,...planets] : tab==='dwarf'?dwarfs:moons
  for(const t of $$('[data-tab]')) t.setAttribute('aria-pressed',String(!search&&t.dataset.tab===tab))
  results.replaceChildren()
  if(!list.length) results.append(make('p','Nema rezultata za ovu pretragu.','empty'))
  for(const body of list){
    const link=bodyLink(body)
    if(body.parent || search) link.append(make('small',body.parent?byId[body.parent].name:kinds[body.type]))
    else link.append(icon('ChevronRight'))
    results.append(link)
  }
  results.scrollTop=0
}
for(const t of $$('[data-tab]')) t.addEventListener('click',()=>{
  tab=t.dataset.tab
  query.value=''
  updateCatalog()
})
query.addEventListener('input',updateCatalog)
query.addEventListener('keydown',e=>{
  if(e.key==='Enter') results.querySelector('button')?.click()
  if(e.key==='ArrowDown') results.querySelector('button')?.focus()
})

const number=(value,precision=0)=>value.toLocaleString('de-DE',{maximumFractionDigits:precision})
function period(value) {
  const abs=Math.abs(value)
  if(abs<1) return `${number(abs*24,2)} h`
  if(abs>=730) return `${number(abs/365.256,2)} god.`
  return `${number(abs,2)} dana`
}
function distance(km) {
  return km<1e7?`${number(km)} km`:`${number(km/AU,3)} AJ`
}
let distanceEl
function drawDetails(b) {
  const title=make('div','','heading')
  const kicker=make('span',kinds[b.type],'kicker')
  kicker.style.setProperty('--tone',b.tone)
  const exit=button(null,home,'close')
  setButton(exit,'X','Vrati se na pregled')
  title.append(kicker,exit)
  const name=make('h2',b.name)
  name.tabIndex=-1
  details.replaceChildren(title,name,make('p',b.text))
  if(b.illustration) details.append(make('p','Izgled površine je ilustrativan.','note'))
  const data=make('dl')
  function stat(key,text) {
    const v=make('dd',text)
    data.append(make('dt',key),v)
    return v
  }
  stat('Srednji promjer',`${number(2*b.radius)} km`)
  if(b.period){
    distanceEl=stat(b.parent?'Od matičnog tijela':'Od Sunca',distance(ellipse(b,days,true).distanceKm))
    stat('Period obilaska',period(b.period))
  } else stat('Temperatura površine','5.500 °C')
  stat(b.id==='sun'?'Rotacija na ekvatoru':'Period rotacije',period(b.rotation))
  details.append(data)
  const children=b.parent ? [byId[b.parent]] : moons.filter(m=>m.parent===b.id)
  if(children.length) {
    const links=make('div','','children')
    links.append(make('h3',b.parent?'Matično tijelo':children.length===1?'Mjesec u modelu':'Mjeseci u modelu'))
    for(const child of children) links.append(bodyLink(child))
    details.append(links)
  }
  details.scrollTop=0
  details.hidden=false
}
function selectBody(id) {
  closePanel()
  selected=id
  const b=byId[id]
  document.body.classList.add('has-focus')
  if(b.parent) prefs.moons=true
  if(byId[b.parent||id].type==='dwarf') prefs.dwarfs=true
  syncDisplay()
  drawDetails(b)
  app.focus(id)
}
function home() {
  closePanel()
  selected=null
  details.hidden=true
  document.body.classList.remove('has-focus')
  app.home()
}
$('.brand').onclick=home
$('#reset').onclick=home
$('#in').onclick=()=>app.zoom(.67)
$('#out').onclick=()=>app.zoom(1.5)

const switches=[['labels','Tags','Nazivi'],['orbits','Orbit','Putanje'],['dwarfs','Eclipse','Patuljasti planeti'],['moons','Moon','Mjeseci'],['belt','Sparkles','Pojasevi malih tijela']]
for(const [key,symbol,name] of switches) {
  const el=button(name,()=>{
    prefs[key]=!prefs[key]
    if(selected && !prefs[key] && (key==='moons' && byId[selected].parent ||
      key==='dwarfs' && byId[byId[selected].parent||selected].type==='dwarf')) home()
    syncDisplay()
  },'switch')
  el.setAttribute('role','switch')
  el.dataset.switch=key
  el.prepend(icon(symbol))
  $('#toggles').append(el)
}
function syncDisplay(){
  for(const btn of $$('[data-switch]')) btn.setAttribute('aria-checked',String(prefs[btn.dataset.switch]))
  for(const btn of $$('[data-real]')) btn.setAttribute('aria-pressed',String(btn.dataset.real===String(prefs.real)))
  $('#real-badge').hidden=!prefs.real
  $('.explain').textContent=prefs.real ?
    'Veličine i udaljenosti su u istom mjerilu. Odaberi naziv ili tijelo u katalogu za pogled izbliza.' :
    'Tijela su uvećana, a razmaci između putanja smanjeni radi preglednosti.'
}
for(const btn of $$('[data-real]')) btn.addEventListener('click',()=>{
  prefs.real=btn.dataset.real==='true'
  if(prefs.real) prefs.labels=true
  syncDisplay()
  app.scale(days)
})
syncDisplay()

// Simulation time is continuous and separate from the camera animation.
const rates=[
  [1/86400,'Stvarno vrijeme','1×'],[1/1440,'1 minuta','1 min/s'],[1/24,'1 sat','1 sat/s'],
  [.25,'6 sati','6 sati/s'],[1,'1 dan','1 dan/s'],[7,'7 dana','7 dana/s'],[30,'30 dana','30 d/s'],
  [365.25,'1 godina','1 god/s']
]
let rate=2,sign=1,running=!matchMedia('(prefers-reduced-motion: reduce)').matches
const min=(Date.UTC(1800,0,1)-J2000)/DAY
const max=(Date.UTC(2051,0,1)-60000-J2000)/DAY
const simulationDate=()=>new Date(Math.round(J2000+days*DAY))
function setTime(){
  const date=simulationDate()
  const [y,m,d]=date.toISOString().slice(0,10).split('-')
  $('#day').textContent=`${d}. ${m}. ${y}.`
  $('#hour').textContent=`${date.toISOString().slice(11,16)} UTC`
  if(selected && byId[selected].period) distanceEl.textContent=distance(ellipse(byId[selected],days,true).distanceKm)
}
function syncTime() {
  const verb=running?'Pauziraj':'Pokreni'
  setButton($('#play'),running?'Pause':'Play',verb,`${verb} (razmak)`)
  $('.rate span').textContent=(sign<0?'−':'')+rates[rate][2]
  for(const [i,btn] of $$('#rates button').entries()) btn.setAttribute('aria-pressed',String(i===rate))
  $('#reverse').setAttribute('aria-pressed',String(sign<0))
  $('#slower').disabled=rate===rates.length-1&&sign===-1
  $('#faster').disabled=rate===rates.length-1&&sign===1
  setTime()
}
function step(dir) {
  if(sign===dir) rate=Math.min(rates.length-1,rate+1)
  else if(rate>0) rate--
  else sign=dir
  running=true
  syncTime()
}
for(const [i,[,name]] of rates.entries()) {
  const el=button(name+(i?' u sekundi':''),()=>{
    rate=i
    running=true
    syncTime()
    closePanel()
  })
  el.append(icon('Check'))
  $('#rates').append(el)
}
$('#reverse').onclick=()=>{ sign*=-1;syncTime() }
$('#slower').onclick=()=>step(-1)
$('#faster').onclick=()=>step(1)
$('#play').onclick=()=>{
  if(!running && (days===max&&sign===1||days===min&&sign===-1)) sign*=-1
  running=!running
  syncTime()
}
function fillDate(value){
  const str=value.toISOString()
  $('#date input[type=date]').value=str.slice(0,10)
  $('#date input[type=time]').value=str.slice(11,16)
}
function jump(date) {
  days=(date.getTime()-J2000)/DAY
  syncTime()
  closePanel()
}
$('#today').onclick=()=>{
  rate=0
  sign=1
  running=true
  jump(new Date())
}
$('#date').onsubmit=e=>{
  e.preventDefault()
  const d=$('#date input[type=date]').value,t=$('#date input[type=time]').value
  jump(new Date(`${d}T${t}Z`))
}
syncTime()

const fullscreen=$('#fullscreen')
if(!document.fullscreenEnabled) fullscreen.hidden=true
fullscreen.onclick=async()=>{
  try {
    if(document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch { notice('Cijeli ekran nije dostupan u ovom pregledniku.') }
}
document.addEventListener('fullscreenchange',()=>{
  if(document.fullscreenElement) setButton(fullscreen,'Minimize','Izađi iz cijelog ekrana')
  else setButton(fullscreen,'Maximize','Cijeli ekran')
})
let audio,master,audible=false
$('#audio').onclick=async()=>{
  try {
    if(!audio){
      audio=new AudioContext()
      master=audio.createGain()
      master.gain.value=0
      master.connect(audio.destination)
      // A slowly beating chord, generated locally and silent on entry.
      for(const [i,hz] of [73.42,109.95,146.83,147.06,220.08,277.18,329.63,440.1].entries()){
        const wave=audio.createOscillator(), gain=audio.createGain()
        const mod=audio.createOscillator(),depth=audio.createGain()
        wave.frequency.value=hz
        mod.frequency.value=.026+.013*i
        gain.gain.value=.24/(1+i*.65)
        depth.gain.value=gain.gain.value*.85
        mod.connect(depth).connect(gain.gain)
        wave.connect(gain).connect(master)
        mod.start()
        wave.start()
      }
    }
    await audio.resume()
    audible=!audible
    master.gain.setTargetAtTime(audible?.23:0,audio.currentTime,audible?.45:.06)
    $('#audio').setAttribute('aria-pressed',String(audible))
    setButton($('#audio'),audible?'Volume2':'VolumeX',audible?'Isključi zvuk':'Uključi zvuk')
  } catch { notice('Zvuk nije dostupan u ovom pregledniku.') }
}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    e.preventDefault()
    if(panel) closePanel(true)
    else if(selected) home()
    return
  }
  if(e.target.tagName==='INPUT' || e.ctrlKey || e.metaKey || e.altKey) return
  if(e.key==='/' && panel!==catalog) {
    e.preventDefault()
    openPanel('catalog',$('.search'))
    return
  }
  if(panel) return
  switch(e.key.toLowerCase()) {
    case 'h':home();break
    case ' ':
      if(e.target.closest('button') && e.target.matches(':focus-visible')) return
      $('#play').click();break
    case '+': case '=':app.zoom(.8);break
    case '-':app.zoom(1.25);break
    case 'arrowleft':app.move(-18,0);break
    case 'arrowright':app.move(18,0);break
    case 'arrowup':app.move(0,18);break
    case 'arrowdown':app.move(0,-18);break
    default:return
  }
  e.preventDefault()
})
try {
  app=createSystem($('#space'),$('#labels'),prefs,selectBody,days)
  let last=performance.now(),uiTime=0
  function frame(now) {
    const elapsed=Math.min(.25,Math.max(0,(now-last)/1000))
    last=now
    if(running && !document.hidden) {
      days+=elapsed*sign*rates[rate][0]
      if(days<min||days>max) {
        days=Math.max(min,Math.min(max,days))
        running=false
        syncTime()
        notice('Dostignuta je granica modela (1800–2050). Promijeni smjer ili datum.')
      }
      if(now-uiTime>140) { setTime();uiTime=now }
    }
    app.render(days,now)
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
} catch(error) {
  console.error(error)
  $('#notice').textContent='Za interaktivni prikaz potreban je WebGL 2. Otvori model u pregledniku s uključenim grafičkim ubrzanjem.'
  $('#notice').hidden=false
}
