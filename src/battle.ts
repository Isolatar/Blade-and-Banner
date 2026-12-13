import { battleTraits, companion, friends } from './hero.ts'
import { canFight } from './realm.ts'
import type { Campaign } from './simulation.ts'
import { distance, type Point } from './world.ts'
import { type Role, type Speciality } from './company.ts'

export const fields = [
  { name:'Sunmead Road', enemies:['guard'], gold:14, supplies:1 },
  { name:'Thornwick Trail', enemies:['guard','ranger','rider'], gold:38, supplies:2 },
  { name:'Crown Hill', enemies:['guard','ranger','guard','rider','ranger','rider','guard','guard'], gold:90, supplies:4 },
] as const
export const fieldWidth=1000, fieldHeight=520, stepSeconds=1/30
export const hill={x:475,y:135,r:100}
export const marsh={x:565,y:397,r:94}
export const groups=['all','guard','ranger','rider'] as const
export const orders=['Follow','Hold','Move','Charge','Flank'] as const
export const formations=['Line','Wedge','Spread'] as const
export type Group=typeof groups[number]
export type Order=typeof orders[number]
export type Formation=typeof formations[number]
export type Result='Victory'|'Defeat'|'Retreat'
type Kind=Role|'hero'
type Side='company'|'rival'
type Stats={ hp:number; speed:number; reach:number; power:number; delay:number }
const stats:Record<Kind,Stats>={
  hero:   {hp:100, speed:127, reach:60, power:21, delay:0.8},
  guard:  {hp:78, speed:72, reach:54, power:12, delay:1.15},
  ranger: {hp:49, speed:81, reach:251, power:10, delay:1.55},
  rider:  {hp:68, speed:137, reach:62, power:14, delay:1.1},
}

export type Unit=Point & {
  id:number; kind:Kind; side:Side; hp:number; max:number; stamina:number
  power:number; armor:number; quickness:number; name?:string; cooldown:number; morale:number; order:Order; formation:Formation
  anchor:Point; slot:Point; flank:Point|null; facing:number; moving:boolean
  flash:number; cohesive:boolean; hits:number
}
export type Effect={from:Point; to:Point; ranged:boolean; age:number; amount:number}
export type Battle={
  serial:number; field:number; units:Unit[]; hero:Unit; ticks:number; outcome:Result|null
  target:number|null; destination:Point|null; axis:Point; effects:Effect[]
  automated:boolean; party?:number
}
const pos=(p:Point)=>({x:p.x,y:p.y})
const clamp=(n:number,l:number,h:number)=>Math.min(h,Math.max(l,n))
const bound=(p:Point)=>({x:clamp(p.x,39,961),y:clamp(p.y,60,490)})
const alive=(u:Unit)=>u.hp>0
export function members(b:Battle,g:Group) {
  return b.units.filter(u=>u.id>0 && alive(u) && (g==='all'||u.kind===g))
}
function unit(id:number,kind:Kind,p:Point,morale:number,speciality:Speciality=null):Unit {
  const max=stats[kind].hp+(speciality==='warden'?25:0)
  return {...pos(p),id,kind,side:id<0?'rival':'company',hp:max,max,stamina:100,
    armor:0,quickness:0,power:stats[kind].power+(speciality==='vanguard'?5:0),
    cooldown:0,morale,order:id<0?'Charge':'Follow',formation:'Line',anchor:pos(p),
    slot:{x:0,y:0},flank:null,facing:id<0?-1:1,moving:false,flash:0,cohesive:true,hits:0}
}

export function createBattle(s:Campaign,field:number,automated=false,party?:number):Battle {
  const scenario=fields[field]
  if (!scenario || (party===undefined?s.fought.includes(field):!canFight(s,party,field))) throw Error('Encounter unavailable')
  const hero=unit(0,'hero',{x:206,y:260},s.morale)
  const bonus=battleTraits(s.hero)
  hero.name=s.hero.name
  hero.power+=bonus.power
  hero.armor=bonus.protection
  hero.quickness=bonus.pace
  hero.hp=Math.max(1,s.health)
  const units=[hero]
  for(const m of s.roster) {
    if(m.wounded) continue
    const ally=unit(m.id,m.role,hero,s.morale,m.speciality)
    ally.power+=bonus.command
    const friend=companion(s,m.id)
    if(friend) {
      ally.name=friends[friend].name.split(' ')[0]
      ally.power+=s.hero.companions[friend]!.bond
    }
    units.push(ally)
  }
  scenario.enemies.forEach((role,i)=>{
    const count=scenario.enemies.length
    const x=role==='ranger'?906:810+(i%2)*39
    const y=260+(i-(count-1)/2)*Math.min(86,400/Math.max(1,count-1))
    units.push(unit(-i-1,role,{x,y},65))
  })
  const b:Battle={serial:s.battles+1, field,units,hero,ticks:0,outcome:null,
    target:null,destination:null,axis:{x:0,y:0},effects:[],automated,party}
  command(b,'all','Follow','Line')
  for (const u of members(b,'all')) Object.assign(u,bound({x:hero.x+u.slot.x,y:hero.y+u.slot.y}))
  if(automated) command(b,'all','Charge','Line')
  return b
}

export function command(b:Battle,group:Group,order:Order,formation:Formation,point?:Point) {
  if(b.outcome) return
  const squad=members(b,group)
  if(!squad.length) return
  const center=point ?? {
    x:squad.reduce((v,u)=>v+u.x,0)/squad.length,
    y:squad.reduce((v,u)=>v+u.y,0)/squad.length,
  }
  squad.forEach((u,i)=>{
    const rank=i%2===0?1:-1
    const row=Math.floor(i/2)+1
    const spacing=formation==='Spread'?72:54
    const y=order==='Follow' ? rank*row*spacing : (i-(squad.length-1)/2)*spacing
    const x=(formation==='Wedge' ? -Math.abs(y)*0.58 : 0) -
      (order==='Follow' ? u.kind==='ranger'?98:22 : 0)
    u.order=order
    u.formation=formation
    u.anchor=pos(center)
    u.slot={x,y}
    u.flank=order==='Flank' ? {x:905,y:rank>0?450:70} : null
  })
}

function nearest(b:Battle,u:Unit) {
  let best:Unit|undefined, d=Infinity
  for(const other of b.units) {
    if(other.side===u.side || !alive(other)) continue
    const diff=distance(u,other)
    if(diff<d) {best=other;d=diff}
  }
  return best
}
export function direct(b:Battle,p:Point) {
  if(!alive(b.hero)||b.outcome) return
  const picked=b.units.filter(u=>u.side==='rival' && alive(u) && distance(u,p)<42)
    .sort((a,c)=>distance(a,p)-distance(c,p))[0]
  b.target=picked?.id ?? null
  b.destination=picked?null:bound(p)
}
export function engage(b:Battle) {
  if(!alive(b.hero)||b.outcome) return
  b.target=nearest(b,b.hero)?.id ?? null
  b.destination=null
}
export function retreat(b:Battle) {
  if(!b.outcome) b.outcome='Retreat'
}
export const onHill=(p:Point)=>distance(p,hill)<=hill.r
export const inMarsh=(p:Point)=>distance(p,marsh)<=marsh.r
function move(u:Unit,goal:Point,fast=false) {
  const d=distance(u,goal)
  if(d<2) return
  const speed=stats[u.kind].speed*(1+u.quickness/100)*(inMarsh(u)?0.52:1)*(fast?1.18:1)*(u.stamina<20?0.7:1)
  const k=Math.min(1,speed*stepSeconds/d)
  u.x+=(goal.x-u.x)*k
  u.y+=(goal.y-u.y)*k
  u.moving=true
}

function strike(b:Battle,u:Unit,t:Unit) {
  if(u.cooldown>0) return
  const flank=(u.x-t.x)*t.facing < -20
  const boost=(flank?1.3:1)*(onHill(u)?1.2:1)*(u.stamina<20?0.7:1)
    *(u.morale<40?0.8:1)*(t.cohesive?0.86:1)
  const amount=Math.max(1,Math.round(u.power*boost)-t.armor)
  t.hp=Math.max(0,t.hp-amount)
  t.flash=0.18
  u.hits++
  u.cooldown=stats[u.kind].delay
  u.stamina=Math.max(0,u.stamina-9)
  if (!b.automated) b.effects.push({from:pos(u),to:pos(t),age:0,ranged:u.kind==='ranger',amount})
  if(!alive(t)) {
    for(const ally of b.units) if(ally.side===t.side) ally.morale=Math.max(0,ally.morale-12)
  }
}

function act(b:Battle,u:Unit) {
  const hero=u===b.hero
  const focus=hero && b.units.find(t=>t.id===b.target && alive(t))
  const target=focus || nearest(b,u)
  if(!target) return
  const d=distance(u,target)
  const reach=stats[u.kind].reach
  u.moving=false
  u.flash=Math.max(0,u.flash-stepSeconds)
  u.cooldown=Math.max(0,u.cooldown-stepSeconds)
  const oldX=u.x
  if(hero) {
    if(b.axis.x || b.axis.y) {
      b.target=null
      b.destination=null
      move(u,{x:u.x+b.axis.x*30,y:u.y+b.axis.y*30})
    } else if(b.destination) {
      move(u,b.destination)
      if(!u.moving) b.destination=null
    } else if(focus && d>reach) move(u,target)
    else if(!focus) b.target=null
  } else if(u.flank) {
    move(u,u.flank,true)
    if(distance(u,u.flank)<10 || d<reach) u.flank=null
  } else if(u.order==='Charge'||u.order==='Flank') {
    if(d>reach) move(u,target,true)
  } else {
    const a=u.order==='Follow' ? b.hero : u.anchor
    const slot=bound({x:a.x+u.slot.x,y:a.y+u.slot.y})
    if(u.order==='Follow' && !alive(b.hero)) u.order='Charge'
    else if(u.order==='Move'||d>reach) {
      move(u,slot)
      if(u.order==='Move' && distance(u,slot)<12) u.order='Hold'
    }
  }
  if(d<=reach) {
    u.facing=target.x>=u.x?1:-1
    strike(b,u,target)
  } else if(Math.abs(u.x-oldX)>0.1) u.facing=u.x>oldX?1:-1
  const effort=u.order==='Charge'||u.order==='Flank'?7:2
  u.stamina=clamp(u.stamina+stepSeconds*(u.moving?-effort:u.cooldown>0?1:13),0,100)
}

// The same 30 Hz simulation runs in both modes. Only visual effects are omitted in auto mode.
export function step(b:Battle) {
  if(b.outcome) return
  if(b.automated) engage(b)
  b.ticks++
  for(const fx of b.effects) fx.age+=stepSeconds
  while(b.effects.length && b.effects[0].age>0.46) b.effects.shift()
  const units=b.units.filter(alive)
  for(const u of units) {
    u.cohesive=units.some(v=>u!==v && v.side===u.side && distance(u,v)<80)
  }
  for(const u of units) if(alive(u)) act(b,u)
  for(let i=0;i<units.length;i++) {
    const u=units[i]
    for(let j=i+1;j<units.length;j++) {
      const v=units[j]
      const d=distance(u,v)
      if(d>=51) continue
      const dx=d?(u.x-v.x)/d:1, dy=d?(u.y-v.y)/d:0
      const push=(51-d)/2
      u.x+=dx*push; u.y+=dy*push
      v.x-=dx*push; v.y-=dy*push
    }
    Object.assign(u,bound(u))
  }
  if(!units.some(u=>alive(u)&&u.side==='rival')) b.outcome='Victory'
  else if(!units.some(u=>alive(u)&&u.side==='company')) b.outcome='Defeat'
  else if(b.ticks>=30*120) b.outcome='Retreat'
}
export function resolve(s:Campaign,field:number,party?:number) {
  const b=createBattle(s,field,true,party)
  while(!b.outcome) step(b)
  return b
}
