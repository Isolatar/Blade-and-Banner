import { companion, friends } from './hero.ts'
import { promote, upgradeXP } from './results.ts'
import { icon } from './art.ts'
import { affordable, available, capacity, discard, dismiss, foodDays, forecast, goods, items,
  overloaded, partyLimit, roles, shareCake, size, stockLimit, troops, wages, weight,
  type Company, type Item, type Role } from './company.ts'
import { buy, day, hire, local, type Campaign } from './simulation.ts'

export type Tab = 'Party' | 'Inventory' | 'Recruit'
type Options = { panel:(title:string, body:string, kicker:string)=>void; changed:()=>void; back:()=>void }

export function warning(s:Campaign) {
  const bill=forecast(s)
  const reasons=[]
  if (bill.paid<bill.owed) reasons.push((bill.owed-bill.paid)+' gold')
  if (bill.eaten<bill.required) reasons.push((bill.required-bill.eaten)+' food')
  if (!reasons.length) return ''
  const friend=bill.deserter && companion(s,s.roster.at(-1)!.id)
  const result=bill.deserter ? (friend?friends[friend].name:troops[bill.deserter].name)+' will desert'
    : bill.moraleChange<0 ? bill.moraleChange+' morale' : 'Travel slows without food'
  return 'Midnight shortfall · '+reasons.join(' and ')+' · '+result
}
export function report(s:Company) {
  const r=s.report
  if (!r) return ''
  const change=r.moraleChange ? ' · '+(r.moraleChange>0?'+':'')+r.moraleChange+' morale' : ''
  const left=r.deserter ? ' · '+troops[r.deserter].name+' deserted' : ''
  return `Day ${r.day} · Paid ${r.paid}/${r.owed} gold · Used ${r.eaten}/${r.required} food${change}${left}`
}

function capacityBar(label:string, value:number, max:number) {
  return `<div class="meter"><small>${label}</small><b>${value} / ${max}</b>
    <div><i style="width:${Math.min(value/max*100,100)}%"></i></div></div>`
}
function summary(s:Campaign) {
  return `<div class="ledger">
    ${capacityBar('Party',size(s),partyLimit)}
    ${capacityBar('Morale',s.morale,100)}
    ${capacityBar('Load · kg',weight(s),capacity(s))}
    <div><small>Gold</small><b>${s.gold}</b></div>
    <div><small>Wages / day</small><b>${wages(s)}</b></div>
    <div><small>Food / day</small><b>${size(s)}</b></div>
    </div>`
}

const symbols = { guard:'guard', ranger:'leaf', rider:'horse', supplies:'food', honey:'honey' } as const
function badge(kind: Role | Item) {
  return `<div class="badge ${kind}">${icon(symbols[kind])}</div>`
}

export function showCompany(s:Campaign, tab:Tab, ui:Options, message='') {
  const p=local(s)
  const tabs:Tab[]=p ? ['Party','Inventory','Recruit'] : ['Party','Inventory']
  const alert=warning(s)
  const warnings=[alert,overloaded(s)?'Overloaded · Half speed until you reduce weight':''].filter(Boolean)
  const subtitle=`Day ${day(s)} · ${p?.name ?? 'On the road'}`
  ui.panel(s.hero.name+'’s Company',`
    ${summary(s)}
    <div class="company-tabs"></div>
    <div class="forecast">${s.inventory.supplies} food in stock · ${foodDays(s)} full days · Upkeep at midnight</div>
    ${warnings.map(w=>'<div class="risk">'+w+'</div>').join('')}
    <div class="company-list"></div>
    <div class="company-note" role="status">${message}</div>
    <div class="company-foot"></div>`,subtitle)
  const panel=document.getElementById('panel')!
  const dialog=panel.closest('dialog')!
  dialog.classList.add('company')
  const list=panel.querySelector<HTMLElement>('.company-list')!
  const open=(next:Tab, note='')=>showCompany(s,next,ui,note)
  const change=(success:boolean, note:string)=>{
    if (success) ui.changed()
    open(tab,success ? note : 'Action unavailable. Check your funds, space and stock.')
  }

  function button(parent:Element, label:string, fn:()=>void, style='', disabled=false, name='') {
    const b=document.createElement('button')
    b.textContent=label
    b.disabled=disabled
    b.className=style
    if (name) b.setAttribute('aria-label',name)
    b.onclick=fn
    parent.append(b)
    return b
  }
  function row(body:string) {
    const div=document.createElement('div')
    div.className='company-row'
    div.innerHTML=body
    list.append(div)
    return div
  }
  function note(text:string) {
    list.insertAdjacentHTML('beforeend','<div class="ledger-note">'+text+'</div>')
  }
  function confirm(title:string, text:string, label:string, fn:()=>void) {
    ui.panel(title,'<p>'+text+'</p>',s.hero.name+'’s Company')
    button(panel,label,fn,'primary')
    button(panel,'Cancel',()=>open(tab))
  }
  for (const t of tabs) {
    button(panel.querySelector('.company-tabs')!,t,()=>open(t))
      .setAttribute('aria-pressed',String(tab===t))
  }

  if (tab==='Party') {
    if (s.report) note(report(s))
    if (!s.roster.length) {
      note(s.hero.name+' travels alone. Visit a settlement to hire guards, rangers or riders. Each escort earns extra gold for a full courier trip.')
    }
    for (const m of s.roster) {
      const t=troops[m.role]
      const friend=companion(s,m.id)
      const tip=t.tip+(friend==='sella'?5:0)
      const div=row(`${badge(m.role)}<div class="entry"><b>${friend?friends[friend].name:t.name} #${m.id} · ${t.role}</b>
        <small>${m.origin} · Joined day ${m.joined}</small>
        <small>${t.wage} gold/day · Carries ${t.carry} kg · +${tip} gold/trip</small>
        <small>${m.xp} XP · ${m.wounded?'Wounded · Rest to heal':'Ready'}${m.speciality?' · '+m.speciality:''}</small></div>`)
      if(m.xp>=upgradeXP && !m.speciality) {
        button(div,'Promote',()=>{
          ui.panel('Promote #'+m.id,'<p>Choose one permanent specialisation for this '+t.name+'.</p>','Veteran · '+m.xp+' XP')
          button(panel,'Warden · +25 health',()=>change(promote(s,m.id,'warden'),'Warden promoted.'),'primary')
          button(panel,'Vanguard · +5 power',()=>change(promote(s,m.id,'vanguard'),'Vanguard promoted.'))
          button(panel,'Cancel',()=>open(tab))
        })
      }
      button(div,'Dismiss',()=>{
        const excess=weight(s)>capacity(s)-t.carry
        const losesBonus=s.letter && m.id<s.escortCutoff
        confirm('Dismiss '+(friend?friends[friend].name:t.name)+'?',`This releases #${m.id} without a refund. You lose ${t.carry} kg of capacity.`+
          (friend?' '+friends[friend].name+' will not rejoin you.':'')+
          (excess?' You will be overloaded and travel at half speed.':'')+
          (losesBonus?' You will lose '+tip+' gold on the current delivery.':''),'Confirm dismissal',
          ()=>change(dismiss(s,m.id),t.name+' dismissed.'))
      },'',false,'Dismiss '+t.name+' '+m.id)
    }
    note(s.hero.name+' counts as one traveller. Food and pay each cost 25 morale if short. A fully supplied day restores 5. At 25 or below after a shortage, the newest recruit leaves.')
  }

  if (tab==='Recruit' && p) {
    for (const role of roles) {
      const t=troops[role], max=stockLimit(p,role), stock=s.pools[p.name][role]
      if (!max) continue
      const possible=available(s,p,role)
      const reason=!stock?'Returns at midnight':size(s)>=partyLimit?'Party full':!possible?'Need more gold':''
      const div=row(`${badge(role)}<div class="entry"><b>${t.name} · ${t.role}</b>
        <small>${t.wage} gold/day · Carries ${t.carry} kg · +${t.tip} gold/trip</small>
        <small>${stock}/${max} available · Can hire ${possible}${reason?' · '+reason:''}</small></div>`)
      button(div,'Hire · '+t.price+' gold',()=>{
        const bill=wages(s)+t.wage
        const after=s.gold-t.price
        const food=size(s)+1
        const risk=after<bill || s.inventory.supplies<food
        const doHire=()=>change(hire(s,role),t.name+' joined for '+t.price+' gold.')
        if (!risk) return doHire()
        confirm('Shortfall at midnight',`After hiring you will have ${after} gold and ${s.inventory.supplies} food. Your company will need ${bill} gold and ${food} food tonight. Each shortage costs 25 morale.`,'Hire anyway',doHire)
      },'primary',!possible,'Hire '+t.name+' for '+t.price+' gold')
    }
    note('Each traveller eats 1 food per day. Local ranks regain one recruit of each listed role at midnight. Escort bonuses require service from letter pickup to delivery.')
  }

  if (tab==='Inventory') {
    for (const k of goods) {
      const item=items[k], count=s.inventory[k]
      const room=affordable(s,k)
      const reason=p && !room ? (weight(s)+item.weight>capacity(s)?'Pack full':'Need more gold') : ''
      const div=row(`${badge(k)}<div class="entry"><b>${item.name} × ${count}</b>
        <small>${item.weight*count} kg · ${item.weight} kg each</small>
        <small>${k==='supplies'?'Eaten automatically at midnight':'Share for up to 10 morale'}</small>
        ${reason?'<small>'+reason+'</small>':''}</div>`)
      const controls=document.createElement('div')
      controls.className='stock-actions'
      div.append(controls)
      if (p) {
        const purchase=(n:number)=>change(buy(s,k,n),`Bought ${n} × ${item.name} for ${n*item.price} gold.`)
        button(controls,'Buy · '+item.price+' gold',()=>purchase(1),'primary',!room,'Buy '+item.name)
        if (k==='supplies') button(controls,'Buy 5 · 30 gold',()=>purchase(5),'',room<5)
      }
      if (k==='honey') button(controls,'Share',()=>change(shareCake(s),'Shared a honey cake.'),'',
        !count || !s.roster.length || s.morale>=100)
      button(controls,'Discard',()=>{
        const remove=(n:number)=>change(discard(s,k,n),'Discarded '+n+' × '+item.name+'.')
        ui.panel('Discard '+item.name+'?',`<p>You have ${count}. Discarded items cannot be recovered.</p>`,'Inventory')
        button(panel,'Discard one',()=>remove(1),'primary')
        if (count>1) button(panel,'Discard all '+count,()=>remove(count))
        button(panel,'Cancel',()=>open(tab))
      },'',!count,'Discard '+item.name)
    }
    note((p?'':'Buy goods in any settlement. ')+'Share cakes with recruits below 100 morale. Too much weight halves travel speed and blocks purchases. A courier letter weighs nothing.')
  }
  button(panel.querySelector('.company-foot')!,p?'Back to '+p.name:'Return to map',ui.back)
}
