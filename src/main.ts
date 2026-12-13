import '@fontsource/cinzel/latin-600.css'
import '@fontsource/cinzel/latin-700.css'
import './style.css'
import { icon, building } from './art.ts'
import { places, place, realms, type Place, type Point, onMap } from './world.ts'
import { character, creation, type Page } from './hero-panel.ts'
import { level, free, unclaimed, healing, origins, type Hero } from './hero.ts'
import { parties } from './realm.ts'
import { contact, roads } from './realm-panel.ts'
import { terrain, traverse } from './terrain.ts'
import { battleReport, encounters, briefing } from './battle-panel.ts'
import { settle } from './results.ts'
import type { Battle } from './battle.ts'
import { transfer, bounty, deliveryPay, pace, advance, buy, clock, courier, day, hour, local, offer, price, rest, reward, start, travel, type Campaign } from './simulation.ts'
import { affordable, size, overloaded } from './company.ts'
import { showCompany, warning, report, type Tab } from './company-panel.ts'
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
let fighting = false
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
  dialog.classList.remove('company','world','hero-book','creation')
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
      atlas = mount(state,{ready,tick,move,inspect,error,contact:visitParty})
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
    const detail = record ? `Day ${day(record.state)} · ${record.state.hero.name} · ${record.state.gold} gold · Party of ${size(record.state)} · ${new Date(record.time).toLocaleString()}` : 'Empty'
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
  panel('How to Play',`<p><strong>Explore.</strong> Tap open land to travel. Drag to pan, pinch or use + and − to zoom. The compass finds your hero.</p>
  <p><strong>Visit.</strong> Select a settlement or open the map directory. Travel there, then take a letter across the river for ${reward} gold. Select the route to check your destination.</p>
  <p><strong>Provisions.</strong> Each traveller eats one food at midnight. Without food you travel at half speed. Rest for eight hours or buy supplies in any settlement.</p>
  <p><strong>Company.</strong> Tap the people icon to inspect your party or inventory. In a settlement you can hire escorts and buy goods. Every escort who stays from letter pickup to delivery earns a bonus.</p>
  <p><strong>Upkeep.</strong> Pay wages and feed your recruits at midnight. A shortfall costs 25 morale per resource. At 25 or below after a shortfall, your newest recruit deserts. Share a honey cake to raise morale.</p>
  <p><strong>Hero.</strong> Tap your name or press H to spend points, learn perks and manage equipment. Bonds lists companions and reputation. Earn XP from new settlements, victories, letters and dealings with new parties.</p>
  <p><strong>World.</strong> Tap a traveller or open World (R) to read local news. Intercept a moving party to trade, hire, turn in prisoners or challenge bandits. The bright circle shows sight range. Distant parties disappear until you find them again.</p>
  <p><strong>Terrain.</strong> Peaks, woods, hills and river crossings slow everyone. Cross between the towns at Willow Ford for a faster trip.</p>
  <p><strong>Battles.</strong> Select Battles or press B. Lead a fight or auto-resolve. Tap ground to move your hero and a rival to pursue. Engage selects the nearest rival. In battle use WASD, E to engage, Space to pause or Esc to retreat.</p>
  <p><strong>Orders.</strong> Select all or one group. Cycle formation to regroup. Move then tap to position them, Hold to stand, Follow to escort, Charge to advance or Flank to approach from the side. Nearby allies take less damage. Green bars show stamina. A battle lasting two minutes ends in retreat.</p>
  <p><strong>Recovery.</strong> Rest eight hours at a settlement to heal wounded recruits and restore at least 20 health. Fallen soldiers are gone. Redeem prisoners at settlements. Open Party to promote veterans at 4 XP.</p>
  <p><strong>Time.</strong> Menus pause time. Use the clock controls to pause or change speed. On a keyboard use Space, 1/2/4, arrows or WASD, +/−, C to center, P for party, I for inventory and Esc for menus.</p>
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
function company(tab:Tab='Party') {
  const here=local(state)
  showCompany(state,tab,{
    panel, changed:()=>{ autosave(); refresh() },
    back:()=>here ? inspect(here) : close()
  })
}
const roadControls={
  panel,action,close,
  changed:()=>{refresh();autosave()},
  follow:()=>{
    close()
    atlas!.center()
    refresh()
    autosave()
    if(paused) notify('Intercept set. Press play to travel.')
  },
  fight:(id:number)=>battles(id),
}
function visitParty(id:number) {contact(state,id,roadControls)}
function battles(id?:number) {
  if(!running || fighting || !atlas) return
  const controls={
    action, panel, close,
    enter:()=>{
      autosave()
      fighting=true
      output.hidden=true
      close()
      campaign.hidden=true
      atlas!.game.loop.sleep()
    },
    finish:(b:Battle)=>{
      const result=settle(state,b)
      campaign.hidden=false
      // Phaser's wake immediately runs one frame. Keep campaign time frozen through it.
      atlas!.game.loop.wake()
      fighting=false
      lastHUD=''
      refresh()
      const saved=autosave()
      if(result) battleReport(result,controls,state.hero.name)
      if(!saved) el('panel').insertAdjacentHTML('beforeend','<p>Autosave unavailable. Keep the game open.</p>')
    }
  }
  if(id===undefined) encounters(state,controls)
  else briefing(state,controls,parties[id].tier,()=>visitParty(id),id)
}
function stats(tab:Page='Character') {
  character(state,tab,{
    panel,action,close,
    changed:roadControls.changed,
    company:()=>company(),
    visit:name=>inspect(place(name)!),
  })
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
function inspect(p: Place,news='') {
  const here = local(state)===p
  panel(p.name,building(p)+'<p>'+p.lore+'</p>',p.type+' · Kingdom of '+realms[p.realm].name)
  if (!here) {
    const from = state.position
    const cost=traverse(from,p).cost
    const minutes = Math.ceil(cost/pace(state))
    const ground=terrain(p)
    el('panel').insertAdjacentHTML('beforeend',`<small>${ground.name} · ${Math.round(ground.factor*100)}% speed here<br>
      ${Math.floor(minutes/60)} h ${minutes%60} min at current supplies, including terrain</small>`)
    action(`Travel here · ~${Math.max(1,Math.ceil(minutes/60))} h`,()=>{
      close()
      move(p,p.name)
    },'primary')
    if (state.letter===p.name) el('panel').insertAdjacentHTML('beforeend','<p>Deliver your letter here on arrival.</p>')
    action('Back to map',close)
    return
  }
  const perform = (fn:(s: Campaign)=>void) => {
    const before=day(state), delivered=state.deliveries
    fn(state)
    autosave()
    refresh()
    inspect(p,state.deliveries>delivered?'+4 Commerce XP · +1 renown · +1 local trust':'')
    if (day(state)!==before) el('panel').querySelector('.balance')!.insertAdjacentHTML('afterend','<div class="risk">'+report(state)+'</div>')
  }
  el('panel').insertAdjacentHTML('beforeend',`<p class="balance">Day ${day(state)} · ${clock(state)} &nbsp; / &nbsp; ${state.gold} gold · ${state.inventory.supplies} supplies</p>`)
  if(news) el('panel').insertAdjacentHTML('beforeend','<div class="company-note">'+news+'</div>')
  const shortfall=warning(state)
  if (shortfall) el('panel').insertAdjacentHTML('beforeend','<div class="risk">'+shortfall+'</div>')
  if (!state.letter) {
    action('Take letter to '+offer(state)!.name+' · +'+deliveryPay(state)+' gold on delivery',()=>perform(courier),'primary')
  } else if (state.letter===p.name) {
    action('Deliver letter · +'+deliveryPay(state)+' gold',()=>perform(courier),'primary')
  } else action('View route to '+state.letter,()=>inspect(place(state.letter!)!))
  action('Visit outfitter',()=>stats('Equipment'))
  action('Meet companions',()=>stats('Bonds'))
  if(state.prisoners) action('Hand over '+state.prisoners+(state.prisoners===1?' prisoner':' prisoners')+' · +'+state.prisoners*bounty(state)+' gold',()=>perform(transfer))
  action('Recruit & manage party',()=>company('Recruit'))
  action('Inventory & provisions',()=>company('Inventory'))
  action('Buy 1 supply · '+price+' gold',()=>perform(buy),'',!affordable(state,'supplies'))
  el('panel').insertAdjacentHTML('beforeend','<small>Rest heals '+healing(state)+' health and all wounds</small>')
  action('Rest for 8 hours',()=>{
    if (!shortfall || hour(state)<16 || !state.roster.length) return perform(rest)
    panel('Rest past midnight?', '<p>'+shortfall+'</p>')
    action('Rest anyway',()=>perform(rest),'primary')
    action('Cancel',()=>inspect(p))
  })
  action('Leave',close)
}

function refresh() {
  const s = state
  const goal = s.destination
  const here = local(s)
  const display = clock(s)+(paused?' · Paused':'')
  const time = el('date').querySelector('small')
  if (time && time.textContent!==display) time.textContent=display
  const ground=terrain(s.position)
  const key = [day(s),level(s.hero),free(s.hero),unclaimed(s.hero),pace(s),ground.name,goal?.party,hour(s),s.health,s.gold,size(s),s.morale,s.inventory.honey,s.inventory.supplies,s.letter,s.speed,paused,goal?.settlement,!!goal,here?.name].join()
  if (lastHUD===key) return
  lastHUD = key
  el('hero').querySelector('span')!.innerHTML=`<b>${s.hero.name}</b><small>Level ${level(s.hero)} · ${origins[s.hero.origin].name}</small>`
  el('hero').classList.toggle('ready',free(s.hero)>0 || unclaimed(s.hero))
  el('company').innerHTML = icon('company')+'<b>'+size(s)+'</b>'
  const risk=warning(s)
  const alert=[risk,overloaded(s)?'Overloaded · Half speed':''].filter(Boolean).join(' · ')
  el('warning').hidden=!alert
  el('warning').textContent=alert
  el('resources').innerHTML = `<span title="Health">${icon('heart')}${s.health}</span><span title="Gold">${icon('gold')}${s.gold}</span><span title="Supplies">${icon('food')}${s.inventory.supplies}</span>`
  el('date').innerHTML = icon(hour(s)<6||hour(s)>=19?'moon':'sun')+`<span>Day ${day(s)}<small>${display}</small></span>`
  el('pause').innerHTML = icon(paused?'play':'pause')
  el('pause').setAttribute('aria-label',paused?'Resume time':'Pause time')
  speeds.forEach(b=>b.setAttribute('aria-pressed',String(!paused && Number(b.dataset.speed)===s.speed)))
  const label = goal?.party!==undefined ? parties[goal.party].name : goal ? goal.settlement || 'Travelling' : here?.name || (s.letter?'To '+s.letter:'The Wilds')
  const note = goal ? Math.round(ground.factor*pace(s)/1.5*100)+'% pace · Tap to stop' : here ? 'Visit settlement' : s.letter?'View letter':'View settlements'
  el('route').innerHTML = icon(s.letter?'mail':'banner')+`<span>${label}<small>${s.inventory.supplies?note:'No food · Slow travel'}</small></span>`
}

function tick(dt: number) {
  if (!running || fighting || paused || document.hidden || dialog.open) return
  const before=day(state)
  const lore=state.hero.xp.lore
  const arrival = advance(state,dt)
  refresh()
  if (typeof arrival==='string') inspect(place(arrival)!,lore<state.hero.xp.lore?'First visit · +2 Wayfinding XP':'')
  else if(arrival===-1) notify('Lost sight of the party. Intercept ended.')
  else if(arrival!==undefined) visitParty(arrival)
  else if (day(state)!==before) notify(report(state))
  if (arrival!==undefined || day(state)!==before || performance.now()-lastSave>10000) autosave()
}
function speed(n?: number) {
  if (n===1 || n===2 || n===4) {
    paused = false
    state.speed = n
  } else paused = !paused
  refresh()
}

const newCampaign=()=>creation(panel,(hero:Hero)=>begin(start(crypto.getRandomValues(new Uint32Array(1))[0],hero)))
button('new').onclick = () => latest()
  ? confirmAction('New campaign?','Starting again replaces the autosave. Manual slots are kept.','Start new game',newCampaign)
  : newCampaign()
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
button('battles').innerHTML=icon('guard')+'Battles'
button('battles').onclick=()=>battles()
button('world').innerHTML=icon('eye')+'World<b aria-hidden="true"></b>'
button('world').onclick=()=>roads(state,roadControls)
button('hero').onclick = ()=>stats()
button('company').onclick = ()=>company()
button('warning').onclick = ()=>company(overloaded(state)?'Inventory':'Party')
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
  if (!running || fighting || dialog.open || e.altKey || e.metaKey || e.ctrlKey || !atlas) return
  const key = e.key.toLowerCase()
  if (key===' ') {
    e.preventDefault()
    if (!e.repeat) speed()
  }
  if (key==='escape') { e.preventDefault(); menu() }
  if (['1','2','4'].includes(key)) speed(Number(key))
  if (key==='h') stats()
  if (key==='r') roads(state,roadControls)
  if (key==='b') battles()
  if (key==='p') company()
  if (key==='i') company('Inventory')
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
