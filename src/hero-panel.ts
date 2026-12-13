import { icon } from './art.ts'
import { parties } from './realm.ts'
import { troops, size, wages, partyLimit, foodDays } from './company.ts'
import { warning } from './company-panel.ts'
import { type Campaign, deliveryPay, local } from './simulation.ts'
import { attributes, origins, skills, perks, gear, slots, friends, keys, newcomer, validName,
  level, total, rank, value, free, train, learned, learn, equip, purchase, serving, enlist,
  roadBonus, healing, battleTraits, favor, type Hero, type Origin } from './hero.ts'
import './hero.css'

type Panel=(title:string,body:string,kicker:string)=>void
type UI={
  panel:Panel
  action:(title:string,fn:()=>void,style?:string,disabled?:boolean)=>void
  changed:()=>void
  company:()=>void
  visit:(name:string)=>void
  close:()=>void
}
const tabs=['Character','Skills','Equipment','Bonds'] as const
export type Page=typeof tabs[number]
const sigils={free:'sun',watch:'guard',guide:'leaf',clerk:'mail'} as const
export const crest=(key:Origin)=>`<span class="arms ${key}">${icon(sigils[key])}</span>`
const panel=()=>document.getElementById('panel')!
const mark=(style:string)=>panel().closest('dialog')!.classList.add(style)
function control(parent:Element,label:string,onClick:()=>void,disabled=false,name='') {
  const b=document.createElement('button')
  b.textContent=label
  b.disabled=disabled
  b.onclick=onClick
  if(name) b.setAttribute('aria-label',name)
  parent.append(b)
  return b
}
export function creation(show:Panel,begin:(hero:Hero)=>void) {
  show('A name of your own',`<form id="creation">
    <label for="name">Hero name</label><input id="name" autocomplete="off" maxlength="18" value="Rowan" required>
    <div class="origin-grid"></div>
    <p id="story" aria-live="polite"></p>
    <button class="primary" type="submit">Begin journey</button>
  </form>`,'Choose your origins')
  mark('creation')
  const form=panel().querySelector('form')!
  const input=form.querySelector('input')!
  const story=form.querySelector('p')!
  let chosen:Origin='free'
  const cards=keys(origins).map(k=>{
    const item=origins[k]
    const b=control(form.querySelector('.origin-grid')!,item.name,()=>select(k))
    b.type='button'
    b.innerHTML=crest(k)+`<span>${item.name}<small>${item.gift}</small></span>`
    return b
  })
  function select(key:Origin) {
    chosen=key
    cards.forEach((b,i)=>b.setAttribute('aria-pressed',String(keys(origins)[i]===key)))
    story.textContent=origins[key].story
  }
  select(chosen)
  input.onfocus=()=>input.select()
  form.onsubmit=e=>{
    e.preventDefault()
    const name=input.value.trim().normalize('NFC')
    if(!validName(name)) {
      story.textContent='Start with a letter. Use letters, spaces, apostrophes or hyphens, up to 18 characters.'
      input.focus()
      return
    }
    begin(newcomer(name,chosen))
  }
}

export function character(s:Campaign,tab:Page,ui:UI,message='') {
  const h=s.hero, site=local(s)
  const bonus=battleTraits(h)
  const xp=total(h),next=level(h)*6
  ui.panel(h.name,`<div class="hero-summary">
    ${crest(h.origin)}<div><b>${origins[h.origin].name} · Level ${level(h)}</b>
    <small>${xp} XP · ${level(h)===14?'Maximum level':(next-xp)+' to next level'} · Renown ${h.fame}</small>
    <div class="hero-progress"><i style="width:${level(h)===14?100:100*(xp%6)/6}%"></i></div></div>
    <b>${s.gold} gold</b></div>
    <div class="company-tabs"></div><div class="company-note" role="status">${message}</div>
    <div id="hero-page"></div>`,'Unaligned · '+(site?.name??'On the road'))
  mark('hero-book')
  const page=panel().querySelector('#hero-page')!
  const open=(t:Page,note='')=>character(s,t,ui,note)
  const commit=(ok:boolean,note:string)=>{
    if(ok) ui.changed()
    open(tab,ok?note:'That choice is unavailable.')
  }
  function confirm(title:string,description:string,label:string,fn:()=>void) {
    ui.panel(title,'<p>'+description+'</p>',h.name+' · '+tab)
    ui.action(label,fn,'primary')
    ui.action('Cancel',()=>open(tab))
  }
  function upkeep(price:number,join?:keyof typeof friends) {
    const preview={...s,roster:[...s.roster],hero:{...h,companions:{...h.companions}}}
    if(join) enlist(preview,join)
    else preview.gold-=price
    const risk=warning(preview)
    return risk?' '+risk+'.':''
  }
  function note(text:string) {
    page.insertAdjacentHTML('beforeend','<p class="ledger-note">'+text+'</p>')
  }
  function row(title:string,lines:string[],art='') {
    const div=document.createElement('div')
    div.className='hero-row'
    div.innerHTML=art+`<div class="entry"><b>${title}</b>${lines.map(t=>'<small>'+t+'</small>').join('')}</div>`
    page.append(div)
    return div
  }
  const nav=panel().querySelector('.company-tabs')!
  for(const key of tabs) control(nav,key,()=>open(key)).setAttribute('aria-pressed',String(tab===key))
  if(tab==='Character') {
    page.insertAdjacentHTML('beforeend',`<div class="ledger">
      <div>${s.health} / 100<small>Health</small></div><div>+${bonus.power}<small>Power</small></div>
      <div>${bonus.protection}<small>Protection</small></div><div>${100+roadBonus(s)}%<small>Road pace</small></div>
      </div>`)
    note(free(h)+' attribute points available · Gain one every 6 XP · Maximum 5 each')
    for(const k of keys(attributes)) {
      const a=attributes[k]
      const div=row(a.name+' · '+value(h,k)+'/5',[a.effect+' per point'])
      control(div,'Raise '+a.name,()=>confirm('Raise '+a.name+'?',a.effect+'. Spending an attribute point is permanent.',
        'Spend point',()=>commit(train(h,k),a.name+' increased.')),free(h)<1 || value(h,k)>=5)
    }
    note(`${s.battles} battles · ${s.prisoners} prisoners · ${s.deliveries} letters delivered<br>
      Party of ${size(s)} · ${wages(s)} gold per day · ${foodDays(s)} days of food · Rest heals ${healing(s)}<br>
      Field speed ${100+bonus.pace}% · Courier pay ${deliveryPay(s)} gold at current bonuses`)
    ui.action('Party & inventory',ui.company)
    if(s.letter) ui.action('Letter to '+s.letter,()=>ui.visit(s.letter!))
  }
  if(tab==='Skills') {
    note('Every 6 skill XP adds a rank, up to 3. At 4 XP choose one permanent perk in each skill.')
    for(const k of keys(skills)) {
      const skill=skills[k],p=learned(h,k)
      const div=row(skill.name+' · '+h.xp[k]+' XP · Rank '+rank(h,k),
        [skill.source,skill.effect+' per rank'+(p?' · '+perks[p].name+' active':'')])
      const choices=document.createElement('div')
      choices.className='perk-options'
      div.append(choices)
      for(const id of keys(perks)) {
        const option=perks[id]
        if(option.skill!==k || (p && p!==id)) continue
        if(p) choices.textContent=option.effect
        else {
          const b=control(choices,option.name,()=>confirm(option.name+'?',option.effect+'. This locks your '+skill.name+' perk.',
            'Learn perk',()=>commit(learn(h,id),option.name+' learned.')),h.xp[k]<4)
          b.innerHTML+='<small>'+option.effect+'</small>'
        }
      }
    }
  }
  if(tab==='Equipment') {
    note((site?'Outfitter at '+site.name+'. Buy once to wear immediately.':'Visit any settlement to buy equipment.')+
      ' Keep one item equipped in each slot. Personal gear is stored separately from supplies.')
    for(const id of keys(gear)) {
      const item=gear[id],slot=item.slot,active=h.wear[slot]===id,owned=h.owned.includes(id)
      const div=row(item.name,[slots[slot]+(active?' · Equipped':owned?' · Owned':''),item.effect],
        '<div class="gear-icon">'+icon(slot==='outfit'?'guard':slot==='feet'?'horse':'sun')+'</div>')
      if(owned) control(div,active?'Remove':'Equip',()=>commit(equip(h,slot,active?null:id),item.name+(active?' removed.':' equipped.')),false,(active?'Remove ':'Equip ')+item.name)
      else control(div,(site?'Buy · ':'')+item.price+' gold',()=>confirm('Wear '+item.name+'?',item.effect+
        '. Costs '+item.price+' gold. Any item already in this slot returns to your collection.'+upkeep(item.price),
        'Buy & equip',()=>commit(purchase(s,id) && equip(h,slot,id),item.name+' equipped.')),
        !site || s.gold<item.price,'Buy '+item.name+' for '+item.price+' gold')
    }
  }
  if(tab==='Bonds') {
    note('Earn 2 renown per victory and 1 per letter. Each shared victory or full escort trip grants companions +1 power, up to 5.')
    for(const k of keys(friends)) {
      const f=friends[k],pact=h.companions[k],member=serving(s,k),t=troops[f.role]
      const status=pact?member?'Bond '+pact.bond+'/5 · '+(member.wounded?'Wounded':'Serving'):'Service ended':
        f.home+' · '+f.fame+' renown · '+f.cost+' gold'
      const div=row(f.name+' · '+t.role,[status,f.story+' '+f.gift+' while serving.'],
        '<div class="portrait '+f.role+'"></div>')
      if(pact) continue
      if(site?.name!==f.home) control(div,f.home,()=>ui.visit(f.home))
      else {
        const reason=s.gold<f.cost?'Need gold':h.fame<f.fame?'Need renown':size(s)>=partyLimit?'Party full':''
        control(div,reason||'Recruit',()=>confirm('Recruit '+f.name+'?',
          `Spend ${f.cost} gold. Daily upkeep adds ${t.wage} gold and 1 food. ${f.gift} while serving. Dismissal, desertion or death ends service permanently.`+upkeep(f.cost,k),
          'Recruit companion',()=>commit(enlist(s,k),f.name+' joined the company.')),!!reason,'Recruit '+f.name)
      }
    }
    const trust=Object.entries(h.trust),contacts=Object.entries(h.relations)
    note('Each delivery earns trust at its destination. Repeat trips pay 2 extra gold per trust, up to 10. Goodwill improves roadside prices and bounties after 2 and 4 dealings.')
    if(!trust.length && !contacts.length) note('No local ties yet. Deliver a letter or deal with a travelling party.')
    for(const [name,n] of trust) row(name,['Trust '+n+' · +'+Math.min(10,n*2)+' gold on delivery'])
    for(const [id,n] of contacts) row(parties[+id].name,['Goodwill '+n+' · '+favor(h,+id)+' gold advantage'])
  }
  ui.action('Return to map',ui.close)
}
