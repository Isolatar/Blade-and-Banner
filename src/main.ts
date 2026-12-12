import '@fontsource/cinzel/latin-600.css'
import '@fontsource/cinzel/latin-700.css'
import './style.css'
import { icon, building } from './art.ts'
import { places, place, realms, type Place, type Point, onMap, distance } from './world.ts'
import { advance, buy, clock, courier, day, hour, local, offer, price, rest, reward, start, travel, type Campaign } from './simulation.ts'
import { latest, read, slots, write } from './saves.ts'
import type { Atlas } from './map.ts'

const el = (id: string) => document.getElementById(id)!
const button = (id: string) => el(id) as HTMLButtonElement
const dialog = document.querySelector('dialog')!
const title = el('title')
const campaign = el('campaign')
const output = document.querySelector('output')!
const speeds = document.querySelectorAll<HTMLButtonElement>('[data-speed]')
let state = start()
let atlas: Atlas | undefined
let running = false
let paused = false
let lastSave = 0
let messageTimer = 0
let lastHUD = ''
let storageFailed = false

function notify(text: string) {
  clearTimeout(messageTimer)
  output.textContent = text
  output.hidden = false
  messageTimer = window.setTimeout(()=>output.hidden=true,3500)
}

function close() { dialog.close() }
function panel(heading: string, body='', kicker='The Vale of Arven') {
  el('panel').innerHTML = `<button class="close" aria-label="Close">×</button>
    <small>${kicker}</small><h2>${heading}</h2>${body}`
  ;(dialog.querySelector('.close') as HTMLButtonElement).onclick = close
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
}
function action(text: string, fn: ()=>void, style='', disabled=false) {
  const b = document.createElement('button')
  b.innerHTML = text
  b.className = style
  b.disabled = disabled
  b.onclick = fn
  el('panel').append(b)
}
function confirmAction(question: string, detail: string, label: string, fn: ()=>void) {
  panel(question,'<p>'+detail+'</p>')
  action(label,fn,'primary')
  action('Cancel',close)
}

function autosave() {
  if (!running) return
  lastSave = performance.now()
  const saved = write('Autosave',state)
  if (!saved && !storageFailed) notify('Saving unavailable. Check your browser storage.')
  storageFailed = !saved
  return saved
}
function showTitle() {
  running = false
  close()
  output.hidden = true
  campaign.hidden = true
  title.hidden = false
  button('continue').disabled = button('load').disabled = !latest()
}

function begin(s: Campaign) {
  close()
  state = s
  paused = false
  title.hidden = true
  campaign.hidden = false
  function ready() {
    atlas!.reset(state)
    running = true
    lastHUD = ''
    refresh()
    notify('Tap land to move or a settlement to visit.')
    autosave()
  }
  function error() {
    atlas?.game.destroy(true)
    atlas = undefined
    showTitle()
    notify('Map failed to load. Refresh the page to retry.')
  }
  if (atlas) ready()
  else {
    notify('Unfolding the map…')
    import('./map.ts').then(({mount})=>{
      atlas = mount(state,{ready,tick,move,inspect,error})
    }).catch(error)
  }
}

function load(s: Campaign) {
  if (running || latest()?.slot==='Autosave') confirmAction('Load campaign?', 'This replaces your current autosave. Manual slots are kept.', 'Load game',()=>begin(s))
  else begin(s)
}

function saves(saving: boolean) {
  panel(saving?'Save Game':'Load Game','<p>Stored only in this browser on this device.</p>')
  for (const slot of slots) {
    if (slot==='Autosave' && saving) continue
    const record = read(slot)
    const detail = record ? `Day ${day(record.state)} · ${record.state.gold} gold · ${new Date(record.time).toLocaleString()}` : 'Empty'
    const save = () => {
      if (write(slot,state)) {
        close()
        notify('Campaign saved to '+slot)
      } else panel('Save failed','<p>Storage is blocked or full. Your campaign is still open.</p>')
    }
    action(`<span>${slot}<small>${detail}</small></span>`,()=>{
      if (!saving && record) return load(record.state)
      if (record) confirmAction('Overwrite '+slot+'?',detail,'Overwrite',save)
      else save()
    },'slot',!saving && !record)
  }
}
function guide() {
  panel('How to Play',`<p><strong>Explore.</strong> Tap open land to travel. Drag to pan, pinch or use + and − to zoom. The compass finds Rowan.</p>
  <p><strong>Visit.</strong> Select a settlement or open the map directory. Travel there, then take a letter across the river for ${reward} gold. Select the route to check your destination.</p>
  <p><strong>Provisions.</strong> Each midnight costs one supply. Without food you travel at half speed. Rest for eight hours or buy supplies in any settlement.</p>
  <p><strong>Time.</strong> Menus pause time. Use the clock controls to pause or change speed. On a keyboard use Space, 1/2/4, arrows or WASD, +/−, C to center and Esc for menus.</p>
  <p><strong>Saves.</strong> Continue opens the latest save. Autosaves and three manual slots stay in this browser. Clearing site data removes them.</p>`)
  action('Understood',close,'primary')
}
function menu() {
  panel('Campaign',storageFailed?'<p>Autosave unavailable. Check browser storage.</p>':'')
  action('Resume',close,'primary')
  action('Save Game',()=>saves(true))
  action('Load Game',()=>saves(false))
  action('How to Play',guide)
  action('Main Menu',()=>{
    if (autosave()) showTitle()
    else confirmAction('Leave without saving?', 'Browser storage is unavailable. Unsaved progress will be lost.', 'Leave',showTitle)
  })
}
function stats() {
  panel('Rowan',`<p>Level 1 · Unaligned adventurer</p>
    <dl><dt>Health</dt><dd>${state.health} / 100</dd>
    <dt>Gold</dt><dd>${state.gold}</dd><dt>Supplies</dt><dd>${state.supplies} days</dd>
    <dt>Party size</dt><dd>1</dd><dt>Letters delivered</dt><dd>${state.deliveries}</dd></dl>`,
    'Character')
  if (state.letter) action('Letter to '+state.letter,()=>inspect(place(state.letter!)!))
}
function directory() {
  panel('Settlements')
  for (const [key,r] of Object.entries(realms)) {
    el('panel').insertAdjacentHTML('beforeend',`<h3>${r.name}</h3><small>${r.motto}</small>`)
    for (const p of places.filter(it=>it.realm===key)) {
      action(`<span>${p.name}</span><small>${local(state)===p?'Here':p.type}</small>`,()=>inspect(p),'listing')
    }
  }
}
function move(p: Point, settlement?: string) {
  if (!running || !onMap(p)) return
  travel(state,p,settlement)
  if (settlement) atlas!.center()
  if (paused) notify('Route set. Press play to travel.')
  refresh()
}
function inspect(p: Place) {
  const here = local(state)===p
  panel(p.name,building(p)+'<p>'+p.lore+'</p>',p.type+' · Kingdom of '+realms[p.realm].name)
  if (!here) {
    const from = state.position
    const minutes = Math.ceil(distance(from,p)/(state.supplies?1.5:0.75))
    action(`Travel here · ~${Math.max(1,Math.ceil(minutes/60))} h`,()=>{
      close()
      move(p,p.name)
    },'primary')
    if (state.letter===p.name) el('panel').insertAdjacentHTML('beforeend','<p>Deliver your letter here on arrival.</p>')
    action('Back to map',close)
    return
  }
  const perform = (fn:(s: Campaign)=>void) => {
    fn(state)
    autosave()
    refresh()
    inspect(p)
  }
  el('panel').insertAdjacentHTML('beforeend',`<p class="balance">Day ${day(state)} · ${clock(state)} &nbsp; / &nbsp; ${state.gold} gold · ${state.supplies} supplies</p>`)
  if (!state.letter) {
    action('Take letter to '+offer(state)!.name+' · +'+reward+' gold on delivery',()=>perform(courier),'primary')
  } else if (state.letter===p.name) {
    action('Deliver letter · +'+reward+' gold',()=>perform(courier),'primary')
  } else action('View route to '+state.letter,()=>inspect(place(state.letter!)!))
  action('Buy 1 supply · '+price+' gold',()=>perform(buy),'',state.gold<price)
  action('Rest for 8 hours',()=>perform(rest))
  action('Leave',close)
}

function refresh() {
  const s = state
  const goal = s.destination
  const here = local(s)
  const display = clock(s)+(paused?' · Paused':'')
  const time = el('date').querySelector('small')
  if (time && time.textContent!==display) time.textContent=display
  const key = [day(s),hour(s),s.health,s.gold,s.supplies,s.letter,s.speed,paused,goal?.settlement,!!goal,here?.name].join()
  if (lastHUD===key) return
  lastHUD = key
  el('resources').innerHTML = `<span title="Health">${icon('heart')}${s.health}</span><span title="Gold">${icon('gold')}${s.gold}</span><span title="Supplies">${icon('food')}${s.supplies}</span>`
  el('date').innerHTML = icon(hour(s)<6||hour(s)>=19?'moon':'sun')+`<span>Day ${day(s)}<small>${display}</small></span>`
  el('pause').innerHTML = icon(paused?'play':'pause')
  el('pause').setAttribute('aria-label',paused?'Resume time':'Pause time')
  speeds.forEach(b=>b.setAttribute('aria-pressed',String(!paused && Number(b.dataset.speed)===s.speed)))
  const label = goal ? goal.settlement || 'Travelling' : here?.name || (s.letter?'To '+s.letter:'The Wilds')
  const note = goal ? 'Tap to stop' : here ? 'Visit settlement' : s.letter?'View letter':'View settlements'
  el('route').innerHTML = icon(s.letter?'mail':'banner')+`<span>${label}<small>${s.supplies?note:'No food · Slow travel'}</small></span>`
}

function tick(dt: number) {
  if (!running || paused || document.hidden || dialog.open) return
  const arrival = advance(state,dt)
  refresh()
  if (arrival) inspect(place(arrival)!)
  if (arrival || performance.now()-lastSave>10000) autosave()
}
function speed(n?: number) {
  if (n===1 || n===2 || n===4) {
    paused = false
    state.speed = n
  } else paused = !paused
  refresh()
}

button('new').onclick = () => latest()
  ? confirmAction('New campaign?','Starting again replaces the autosave. Manual slots are kept.','Start new game',()=>begin(start()))
  : begin(start())
button('continue').onclick = () => {
  const save = latest()
  if (save) begin(save.state)
  else showTitle()
}
button('load').onclick = ()=>saves(false)
button('guide').onclick = guide
button('menu').innerHTML = icon('menu')
button('atlas').innerHTML = icon('atlas')
button('center').innerHTML = icon('compass')
button('menu').onclick = menu
button('atlas').onclick = directory
button('hero').onclick = stats
button('route').onclick = ()=>{
  const here = local(state)
  if (state.destination) {
    state.destination = null
    refresh()
  } else if (here) inspect(here)
  else if (state.letter) inspect(place(state.letter)!)
  else directory()
}
button('pause').onclick = ()=>speed()
speeds.forEach(b=>b.onclick=()=>speed(Number(b.dataset.speed)))
button('plus').onclick = ()=>atlas?.magnify(1.25)
button('minus').onclick = ()=>atlas?.magnify(0.8)
button('center').onclick = ()=>atlas?.center()
window.addEventListener('keydown',e=>{
  if (!running || dialog.open || e.altKey || e.metaKey || e.ctrlKey || !atlas) return
  const key = e.key.toLowerCase()
  if (key===' ') {
    e.preventDefault()
    if (!e.repeat) speed()
  }
  if (key==='escape') { e.preventDefault(); menu() }
  if (['1','2','4'].includes(key)) speed(Number(key))
  if (key==='c') atlas.center()
  if (key==='+' || key==='=') atlas.magnify(1.25)
  if (key==='-') atlas.magnify(0.8)
  if (key==='arrowup'||key==='w') atlas.pan(0,42)
  if (key==='arrowdown'||key==='s') atlas.pan(0,-42)
  if (key==='arrowleft'||key==='a') atlas.pan(42,0)
  if (key==='arrowright'||key==='d') atlas.pan(-42,0)
})
document.addEventListener('visibilitychange',()=>{ if (document.hidden) autosave() })
window.addEventListener('pagehide',autosave)
showTitle()
