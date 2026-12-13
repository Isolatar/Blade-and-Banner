import { command, createBattle, direct, engage, fieldHeight, fieldWidth, fields, formations, groups, members, orders,
  resolve, retreat, step, stepSeconds, type Battle, type Formation, type Group, type Order } from './battle.ts'
import { parties } from './realm.ts'
import { painter } from './battle-view.ts'
import { type Report } from './results.ts'
import type { Campaign } from './simulation.ts'
import './battle.css'

type Controls={
  panel:(heading:string,body:string,kicker:string)=>void
  action:(title:string,fn:()=>void,style?:string,disabled?:boolean)=>void
  enter:()=>void
  finish:(b:Battle)=>void
  close:()=>void
}
function title(b:{field:number;party?:number}) {
  return b.party===undefined?fields[b.field].name:parties[b.party].name
}
const names={all:'All',guard:'Infantry',ranger:'Archers',rider:'Riders'}

export function battleReport(r:Report,ui:Controls,name:string) {
  const losses=(ids:number[])=>ids.length?ids.map(id=>'#'+id).join(', '):'None'
  ui.panel(r.outcome,`<dl>
    <dt>${name}’s health</dt><dd>${r.health} / 100</dd>
    ${r.heroXP?'<dt>Hero progress</dt><dd>+4 Valor XP · +2 renown</dd>':''}
    <dt>Fallen</dt><dd>${losses(r.fallen)}</dd>
    <dt>Wounded</dt><dd>${losses(r.wounded)}</dd>
    <dt>Company experience</dt><dd>+${r.experience} XP</dd>
    <dt>Loot</dt><dd>${r.gold} gold · ${r.food} food</dd>
    <dt>Prisoners taken</dt><dd>${r.prisoners}</dd>
  </dl><p>${r.wounded.length?'Rest at a settlement to heal wounded recruits. ':''}
    ${r.prisoners?'Take prisoners to any settlement for a bounty. ':''}
    ${r.experience?'Check Party for promotions at 4 XP.':''}</p>`,
    title(r)+' · '+(r.automated?'Automatic':'Live battle')+' · #'+r.serial)
  ui.action('Return to map',ui.close,'primary')
}

export function briefing(s:Campaign,ui:Controls,i:number,back:()=>void,party?:number) {
  const ready=1+s.roster.filter(m=>!m.wounded).length
  const field=fields[i]
  const lineup=groups.slice(1).map(g=>{
    const n=field.enemies.filter(e=>e===g).length
    return n?n+' '+(n===1 && g!=='guard'?names[g].slice(0,-1):names[g]).toLowerCase():''
  }).filter(Boolean).join(' · ')
  const roaming=party!==undefined
  ui.panel(title({field:i,party}),`<p>${roaming?'Bandits':'Blue Mantles'} · ${lineup}</p>
    <p>Field ${ready} against ${field.enemies.length}. Win ${field.gold} gold, ${field.supplies} food and a prisoner bounty.</p>
    <p>Tap land to move ${s.hero.name} or a rival to engage. Choose a group to give orders. Move uses your next tap. The rise boosts power and the marsh slows movement.</p>
    <p>Retreat keeps casualties. ${roaming?'Victory scatters this band for 8–12 hours. Retreat or defeat grants three hours of truce.':'Retreat spends this encounter.'} Reloading during play restores the pre-battle save.</p>`,'Battle briefing')
  ui.action('Lead battle',()=>{
    ui.enter()
    live(createBattle(s,i,false,party),ui.finish)
  },'primary')
  ui.action('Auto-resolve',()=>{
    ui.enter()
    ui.finish(resolve(s,i,party))
  })
  ui.action('Back',back)
}

export function encounters(s:Campaign,ui:Controls) {
  const ready=1+s.roster.filter(m=>!m.wounded).length
  const back=()=>encounters(s,ui)
  ui.panel('Battles',`<div class="landscape"></div>
    <p>${ready} ready · ${s.hero.name} ${s.health} HP · ${s.prisoners} prisoners</p>
    <p>Challenge the Blue Mantles. Each encounter is available once a day. Losses are permanent.</p>`,'Free company contracts')
  fields.forEach((field,i)=>{
    const used=s.fought.includes(i)
    ui.action(`${field.name}<small>${used?'Returns at midnight':field.enemies.length+(field.enemies.length===1?' rival':' rivals')+' · '+field.gold+' gold · '+field.supplies+' food'}</small>`,()=>{
      briefing(s,ui,i,back)
    },'',used)
  })
  if(s.lastBattle) ui.action('Last battle report',()=>battleReport(s.lastBattle!,ui,s.hero.name))
}

function live(b:Battle,finish:(b:Battle)=>void) {
  const root=document.createElement('section')
  root.id='battle'
  root.setAttribute('aria-label','Battlefield')
  root.innerHTML=`<div class="field-top">
    <div class="field-name">${title(b)}<small id="field-health"></small></div>
    <div id="counts"></div>
    <button id="halt" class="primary">Fight</button>
    <button id="withdraw">Retreat</button>
    </div>
    <div class="ground"><canvas aria-label="Tap to move your hero or select a rival"></canvas></div>
    <div class="orders">
      <div class="battle-hint" role="status"></div>
      <div class="squad"></div>
      <div class="commands"></div>
    </div>`
  document.body.append(root)
  const find=(id:string)=>root.querySelector<HTMLButtonElement>('#'+id)!
  const canvas=root.querySelector('canvas')!
  const view=painter(canvas)
  const controller=new AbortController()
  const opts={signal:controller.signal}
  let paused=true, selecting=false, confirming=false
  let group:Group='all'
  let formation:Formation='Line'
  let order:Order='Follow'
  let last=performance.now(), elapsed=0, frame=0
  const keys=new Set<string>()
  const hint=root.querySelector<HTMLElement>('.battle-hint')!
  const squads=root.querySelector<HTMLElement>('.squad')!
  const commands=root.querySelector<HTMLElement>('.commands')!
  const toggle=(text:string,parent:HTMLElement,fn:()=>void)=>{
    const btn=document.createElement('button')
    btn.textContent=text
    btn.onclick=fn
    parent.append(btn)
    return btn
  }
  const squadButtons=groups.map(g=>toggle(names[g],squads,()=>{
    group=g
    selecting=false
    updateControls()
  }))
  const shape=toggle('Line',squads,()=>{
    formation=formations[(formations.indexOf(formation)+1)%formations.length]
    command(b,group,'Hold',formation)
    selecting=false
    updateControls()
  })
  shape.title='Cycle formation and hold'
  const lead=toggle('Engage',commands,()=>{
    selecting=false
    engage(b)
    updateControls()
  })
  const orderButtons=orders.map(o=>toggle(o,commands,()=>{
    selecting=o==='Move' && !selecting
    if(o!=='Move') command(b,group,o,formation)
    updateControls()
  }))
  let previous=''
  function updateControls():void {
    const health=b.hero.name+' '+b.hero.hp+' HP · '+Math.round(b.hero.stamina)+'% stamina'
    if (find('field-health').textContent!==health) find('field-health').textContent=health
    const stamp=[group,selecting,paused,b.target,b.ticks===0,Math.floor(b.ticks/30),
      ...b.units.map(u=>u.hp ? u.order+u.formation : '-')].join('|')
    view.draw(b,group)
    if(stamp===previous) return
    previous=stamp
    const soldiers=members(b,'all')
    const squad=members(b,group)
    order=squad[0]?.order??'Follow'
    formation=squad[0]?.formation??formation
    const solo=!soldiers.length
    if(!squad.length && !solo) {
      group='all'
      selecting=false
      return updateControls()
    }
    for(const [i,btn] of squadButtons.entries()) {
      const count=members(b,groups[i]).length
      btn.textContent=names[groups[i]]+' '+count
      btn.disabled=!count
      btn.hidden=!count && groups[i]!=='all'
      btn.setAttribute('aria-pressed',String(group===groups[i]))
    }
    squads.hidden=solo
    shape.textContent='Formation · '+formation
    shape.disabled=!squad.length
    for(const [i,btn] of orderButtons.entries()) {
      btn.hidden=solo
      btn.disabled=!squad.length
      btn.setAttribute('aria-pressed',String(squad.length>0 && (selecting?orders[i]==='Move':
        order===orders[i] && squad.every(u=>u.order===order))))
    }
    lead.disabled=!b.hero.hp
    lead.setAttribute('aria-pressed',String(b.target!==null))
    find('halt').textContent=paused?(b.ticks?'Resume':'Fight'):'Pause'
    find('halt').classList.toggle('primary',paused)
    const status=selecting?'Tap the field to position '+names[group].toLowerCase():
      !b.hero.hp?b.hero.name+' is down · Direct your surviving troops':
      paused?'Set orders, then tap '+find('halt').textContent+' · Tap ground to move your hero':
      solo?'Tap a rival to engage · Tap ground to move your hero':'Tap ground for your hero · Choose Move to position troops'
    hint.textContent=status
    const company=soldiers.length+Number(!!b.hero.hp)
    const enemy=b.units.filter(u=>u.side==='rival' && u.hp>0).length
    const counts=`<b>${company} Red</b> · ${120-Math.floor(b.ticks/30)}s · <b>${enemy} Blue</b>`
    if(find('counts').innerHTML!==counts) find('counts').innerHTML=counts
  }
  function pause() {
    if(confirming) return
    paused=!paused
    last=performance.now()
    updateControls()
  }
  find('halt').onclick=pause
  function end() {
    controller.abort()
    cancelAnimationFrame(frame)
    view.dispose()
    root.remove()
    finish(b)
  }
  function withdraw() {
    if(confirming) return
    keys.clear()
    axis()
    confirming=true
    paused=true
    updateControls()
    const confirmation=document.createElement('dialog')
    const terms=b.party===undefined?'This encounter returns at midnight.':'A three-hour truce follows.'
    confirmation.innerHTML='<div class="withdraw"><h2>Retreat?</h2><p>Keep injuries and losses. No loot or experience. '+terms+'</p></div>'
    root.append(confirmation)
    const actions=confirmation.querySelector<HTMLElement>('.withdraw')!
    toggle('Confirm retreat',actions,()=>{retreat(b);end()}).className='primary'
    toggle('Keep fighting',actions,()=>confirmation.close())
    confirmation.onclose=()=>{confirming=false;confirmation.remove()}
    confirmation.showModal()
  }
  find('withdraw').onclick=withdraw
  function point(e:PointerEvent) {
    const rect=canvas.getBoundingClientRect()
    const p={x:(e.clientX-rect.left)*fieldWidth/rect.width,y:(e.clientY-rect.top)*fieldHeight/rect.height}
    if(selecting) {
      command(b,group,'Move',formation,p)
      selecting=false
    } else direct(b,p)
    updateControls()
  }
  canvas.onpointerdown=e=>{if(e.button===0) point(e)}
  function axis() {
    const held=(a:string,c:string)=>Number(keys.has(a)||keys.has(c))
    b.axis={x:held('d','arrowright')-held('a','arrowleft'),y:held('s','arrowdown')-held('w','arrowup')}
  }
  window.addEventListener('keydown',e=>{
    if(confirming || e.ctrlKey || e.metaKey || e.altKey) return
    const k=e.key.toLowerCase()
    if([' ','arrowleft','arrowright','arrowup','arrowdown','escape'].includes(k)) e.preventDefault()
    if(e.repeat) return
    keys.add(k)
    axis()
    if(k===' ') pause()
    if(k==='escape') withdraw()
    if(k==='e') lead.click()
  },opts)
  window.addEventListener('keyup',e=>{keys.delete(e.key.toLowerCase());axis()},opts)
  function suspend() {
    paused=true
    keys.clear()
    axis()
    updateControls()
  }
  window.addEventListener('blur',suspend,opts)
  document.addEventListener('visibilitychange',()=>{if(document.hidden) suspend()},opts)
  const resize=new ResizeObserver(()=>view.draw(b,group))
  resize.observe(canvas)
  controller.signal.onabort=()=>resize.disconnect()
  function loop(now:number) {
    if(!paused) {
      elapsed+=Math.max(0,Math.min(0.25,(now-last)/1000))
      const before=b.ticks
      while(elapsed>=stepSeconds && !b.outcome) {
        step(b)
        elapsed-=stepSeconds
      }
      if(b.outcome) return end()
      if(Math.floor(before/6)!==Math.floor(b.ticks/6)) updateControls()
      else if(before!==b.ticks) view.draw(b,group)
    }
    last=now
    frame=requestAnimationFrame(loop)
  }
  updateControls()
  frame=requestAnimationFrame(loop)
}
