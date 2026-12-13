import { icon } from './art.ts'
import { fields } from './battle.ts'
import { partyLimit, size, troops, wages } from './company.ts'
import { parties, nearby, nearest, sight, visible, type Event } from './realm.ts'
import { bounty, canBuyRoadFood, roadsidePrice, clock, day, exchange, pursue, type Campaign } from './simulation.ts'
import { terrain } from './terrain.ts'
import { distance, places, realms } from './world.ts'
import './realm.css'

type Controls={
  panel:(heading:string,body:string,kicker:string)=>void
  action:(title:string,fn:()=>void,style?:string,disabled?:boolean)=>void
  changed:()=>void
  follow:()=>void
  fight:(id:number)=>void
  close:()=>void
}
const crests={Lord:'crown',Bandits:'outlaw',Caravan:'cart',Mercenaries:'horse'} as const
export function badge(id:number) {
  const p=parties[id]
  const color=p.kind==='Lord'?places[p.home].realm:p.kind
  return `<span class="seal ${color}">${icon(crests[p.kind])}</span>`
}
function date(minutes:number) {
  const hour=Math.floor(minutes/60)%24, minute=Math.floor(minutes%60)
  return 'Day '+(1+Math.floor(minutes/1440))+' · '+String(hour).padStart(2,'0')+':'+String(minute).padStart(2,'0')
}
function describe(e:Event,hero:string) {
  const name=parties[e.actor].name
  const other=e.other===null?'':parties[e.other].name
  const lines={
    delivery:name+' delivered goods',
    patrol:name+' completed a patrol',
    raid:name+' scattered '+other,
    routed:name+' drove off '+other,
    Victory:hero+' defeated '+name,
    Retreat:hero+' withdrew from '+name,
    Defeat:name+' defeated '+hero,
    hire:'A guard joined from '+name,
    trade:'Bought provisions from '+name,
    bounty:'Turned over prisoners to '+name,
  }
  return `<div class="dispatch"><small>${date(e.at)} · Near ${places[e.site].name}</small>${lines[e.deed]}</div>`
}
function objective(s:Campaign,id:number) {
  const {goal,hunt}=s.realm.actors[id]
  const p=parties[id]
  if(hunt!==null) return visible(s,hunt)?'Pursuing '+parties[hunt].name:'In pursuit'
  const verb={Caravan:'Carrying goods to',Lord:'Patrol to',Mercenaries:'Guard duty at',Bandits:'Roaming toward'}
  return verb[p.kind]+' '+places[goal].name
}
export function roads(s:Campaign,ui:Controls) {
  const ground=terrain(s.position)
  const reports=s.realm.events.slice().reverse().map(e=>describe(e,s.hero.name))
  const contacts:string[]=[], memory:string[]=[]
  for(const [id,a] of s.realm.actors.entries()) {
    const p=parties[id]
    if(visible(s,id)) contacts.push(`<button data-contact="${id}">${badge(id)}
      <span>${p.name}<small>${p.kind} · ${nearby(s,id)?'Within reach':objective(s,id)}</small></span>›</button>`)
    else if(a.seen) memory.push(`<div class="dispatch">${p.name}<small>${date(a.seen.at)} · Near ${places[nearest(a.seen)].name}</small></div>`)
  }
  ui.panel('Roads of Arven',`<div class="ledger">
    <div>${ground.name}<small>${Math.round(ground.factor*100)}% terrain speed</small></div>
    <div>${sight(s.minutes)}<small>Sight range</small></div>
    <div>${s.realm.events.length}<small>Local reports</small></div>
    </div><div class="roads">
    <section><h3>In sight · ${contacts.length}</h3>
    ${contacts.join('') || '<p>No travellers in sight. Move into the valley or wait for daylight.</p>'}
    ${memory.length?'<h3>Last seen</h3>'+memory.join(''):''}</section>
    <section><h3>Chronicle</h3>${reports.join('') || '<p>Local patrols, deliveries, clashes and your own encounters will appear here as you witness them.</p>'}</section>
    </div><p class="ledger-note">Select a party to meet them. Fog conceals distant travellers. Sight shrinks at night. The river is easiest to cross at Willow Ford, between the towns.</p>`,
    'Day '+day(s)+' · '+clock(s))
  document.querySelector('dialog')!.classList.add('world')
  document.querySelectorAll<HTMLButtonElement>('[data-contact]').forEach(b=>{
    b.onclick=()=>contact(s,Number(b.dataset.contact),ui)
  })
  ui.action('Return to map',ui.close)
}

export function contact(s:Campaign,id:number,ui:Controls,note='') {
  if(!visible(s,id)) return roads(s,ui)
  const a=s.realm.actors[id], p=parties[id]
  const site=places[p.home]
  const force=fields[p.tier]
  const rate=bounty(s,id),price=roadsidePrice(s,id)
  const close=nearby(s,id)
  const details={
    Bandits:`${force.enemies.length} rival${force.enemies.length===1?'':'s'} · ${force.gold} gold on victory. Losses are permanent.`,
    Caravan:`Carries ${a.stock} spare food. The caravan replenishes at its next stop.`,
    Lord:`Sworn to ${realms[site.realm].name}. Accepts prisoners for ${rate} gold each. You hold ${s.prisoners}.`,
    Mercenaries:a.stock?`One Vale Guard from ${site.name} seeks service. Adds ${troops.guard.wage} gold and one food per day.`:'No volunteers until the next stop.',
  }
  const where=close?'Within reach':Math.ceil(distance(s.position,a))+' away'
  ui.panel(p.name,`${badge(id)}<p><strong>${objective(s,id)}</strong><br>${details[p.kind]}</p>
    ${note?'<div class="company-note">'+note+'</div>':''}`,p.kind+' · '+where)
  if(p.kind!=='Bandits') document.querySelector('#panel')!.insertAdjacentHTML('beforeend',
    '<small>Goodwill '+(s.hero.relations[id]??0)+' · Better terms at 2 and 4</small>')
  const deal=(message:string)=>{
    const first=!s.hero.relations[id]
    if(exchange(s,id)) {ui.changed();contact(s,id,ui,message+(first?' · +1 Commerce XP':''))}
  }
  if(!close) {
    ui.action('Intercept party',()=>{if(pursue(s,id)) ui.follow()},'primary')
    document.querySelector('#panel')!.insertAdjacentHTML('beforeend','<small>Replaces your route. Stops at contact or if you lose sight.</small>')
  } else if(p.kind==='Bandits') {
    const peace=a.truce>s.minutes
    ui.action(peace?'Truce until '+date(a.truce):'Challenge bandits',()=>ui.fight(id),'primary',peace)
  } else if(p.kind==='Caravan') {
    const canBuy=canBuyRoadFood(s,id) && a.stock>0
    ui.action(!a.stock?'Sold out':canBuy?'Buy 1 supply · '+price+' gold':'Need space and '+price+' gold',
      ()=>deal(s.inventory.supplies+1+' food · '+(s.gold-price)+' gold left'),'primary',!canBuy)
  } else if(p.kind==='Mercenaries') {
    const full=size(s)>=partyLimit, cost=price
    ui.action(full?'Party full':!a.stock?'No recruits':'Hire Vale Guard · '+cost+' gold',
      ()=>deal('Guard hired · Wages now '+(wages(s)+troops.guard.wage)+' gold per day'),'primary',full || !a.stock || s.gold<cost)
  } else {
    ui.action('Hand over prisoners · +'+s.prisoners*rate+' gold',()=>deal('Prisoners delivered · '+(s.gold+s.prisoners*rate)+' gold'),'primary',!s.prisoners)
  }
  ui.action('View world',()=>roads(s,ui))
  ui.action('Return to map',ui.close)
}
