import { distance, onMap, place, places, type Point } from './world.ts'

import { newcomer, delivered, discover, here, validHero, roadBonus, feeBonus, favor, healing, deal, type Hero } from './hero.ts'
import { populate, worldMinute, validRealm, parties, visible, nearby, record, type Realm } from './realm.ts'
import { traverse } from './terrain.ts'
import { service, validService, type Service } from './results.ts'
import { novice, affordable, available, company, escortPay, items, midnight, overloaded, troops, weight, capacity, partyLimit, size,
  validCompany, type Company, type Item, type Role } from './company.ts'

export type Campaign = Company & Service & {
  version: 5
  hero:Hero
  realm: Realm
  position: Point
  destination: (Point & { settlement?: string; party?: number }) | null
  minutes: number
  speed: 1 | 2 | 4
  gold: number
  health: number
  deliveries: number
  letter: string | null
  escortCutoff: number
}

export function start(seed=1729,hero=newcomer()): Campaign {
  const position={ x: 650, y: 504 }
  return {
    version: 5, hero, ...company(7), ...service(), position, realm:populate(position,480,seed), destination: null,
    minutes: 480, speed: 1, gold: 120, health: 100,
    deliveries: 0, letter: null, escortCutoff: 0,
  }
}
export const day = (s: Campaign) => 1 + Math.floor(s.minutes / 1440)
export const hour = (s: Campaign) => Math.floor(s.minutes / 60) % 24
export const clock = (s: Campaign) => [hour(s), Math.floor(s.minutes % 60)]
  .map(n => String(n).padStart(2, '0')).join(':')
export const local = here
export const pace = (s: Campaign) => (s.inventory.supplies ? 1.5 : 0.75) * (overloaded(s) ? 0.5 : 1) * (1+roadBonus(s)/100)

export function travel(s: Campaign, target: Point, settlement?: string) {
  if (!onMap(target)) return
  s.destination = { x: target.x, y: target.y }
  if(settlement) s.destination.settlement=settlement
}

export function pursue(s:Campaign,id:number) {
  if(!visible(s,id) || nearby(s,id)) return false
  const {x,y}=s.realm.actors[id]
  s.destination={x,y,party:id}
  return true
}

// Use the same time boundaries during travel, idling and rest. A named arrival or
// the end of a pursuit hands control back to the player before any further ticks.
function elapse(s:Campaign,minutes:number,resting=false) {
  const until=s.minutes+minutes
  while(s.minutes<until) {
    const next=Math.floor(s.minutes)+1
    let end=until+1e-9>=next?next:until
    const goal=resting?null:s.destination
    const target=goal?.party
    let arrival:string|undefined
    if(goal) {
      const speed=pace(s)
      const step=traverse(s.position,goal,(end-s.minutes)*speed)
      s.position={x:step.x,y:step.y}
      if(step.arrived && target===undefined) {
        s.destination=null
        arrival=goal.settlement
        if(arrival) end=Math.min(end,s.minutes+step.cost/speed)
      }
    }
    s.minutes=end
    if(end===next) {
      if(end%1440===0) {
        s.fought=[]
        midnight(s,day(s))
      }
      worldMinute(s)
      if(target!==undefined && !pursue(s,target)) {
        s.destination=null
        return nearby(s,target)?target:-1
      }
    }
    if(arrival) {discover(s.hero,arrival);return arrival}
  }
}
export function advance(s:Campaign,seconds:number) {
  if(seconds>0 && Number.isFinite(seconds)) return elapse(s,seconds*12*s.speed)
}
export const price = items.supplies.price
export const reward = 30

export function deliveryPay(s:Campaign) {
  const destination=s.letter??offer(s)?.name??''
  return reward+escortPay(s,s.letter?s.escortCutoff:s.nextId)+feeBonus(s,destination)
}

export function buy(s:Campaign, item:Item='supplies', count=1) {
  if (!local(s) || !Number.isSafeInteger(count) || count<1 || count>affordable(s,item)) return false
  s.gold -= items[item].price*count
  s.inventory[item]+=count
  return true
}

export function hire(s:Campaign, role:Role, count=1) {
  const p=local(s)
  if (!p || !Number.isSafeInteger(count) || count<1 || count>available(s,p,role)) return false
  s.gold-=troops[role].price*count
  s.pools[p.name][role]-=count
  for(let i=0;i<count;i++) {
    s.roster.push({...novice(), id:s.nextId++, role, origin:p.name, joined:day(s)})
  }
  return true
}

export function rest(s: Campaign) {
  if (!local(s)) return
  if(s.destination?.party!==undefined) s.destination=null
  elapse(s,480,true)
  for (const m of s.roster) m.wounded=false
  s.health = Math.min(100, s.health + healing(s))
}
export function offer(s: Campaign) {
  const here = local(s)
  if (!here) return
  const otherSide = places.filter(p => p.realm !== here.realm)
  return otherSide[s.deliveries % otherSide.length]
}
export function courier(s: Campaign) {
  const here = local(s)
  if (!here) return
  if (s.letter === here.name) {
    s.gold += deliveryPay(s)
    delivered(s,here.name)
    s.deliveries++
    s.letter = null
    s.escortCutoff = 0
  } else if (!s.letter) {
    s.letter = offer(s)!.name
    s.escortCutoff = s.nextId
  }
}

export const bounty=(s:Campaign,id?:number)=>8+(s.hero.perks.includes('keeper')?4:0)+(id===undefined?0:favor(s.hero,id))
export const roadsidePrice=(s:Campaign,id:number)=>
  (parties[id].kind==='Caravan'?price:troops.guard.price)-favor(s.hero,id)
export const canBuyRoadFood=(s:Campaign,id:number)=>s.gold>=roadsidePrice(s,id) && weight(s)+items.supplies.weight<=capacity(s)
export function transfer(s:Campaign) {
  if(!local(s)||!s.prisoners) return false
  redeem(s)
  return true
}
function redeem(s:Campaign,id?:number) {
  s.gold+=s.prisoners*bounty(s,id)
  s.prisoners=0
}

export function exchange(s:Campaign,id:number) {
  if(!nearby(s,id)) return false
  const a=s.realm.actors[id], p=parties[id]
  if(p.kind==='Lord' && s.prisoners) {
    redeem(s,id)
    record(s,'bounty',id)
  } else if(p.kind==='Caravan' && a.stock && canBuyRoadFood(s,id)) {
    s.gold-=roadsidePrice(s,id)
    s.inventory.supplies++
    a.stock--
    record(s,'trade',id)
  } else if(p.kind==='Mercenaries' && a.stock && s.gold>=roadsidePrice(s,id) && size(s)<partyLimit) {
    s.gold-=roadsidePrice(s,id)
    s.roster.push({...novice(),id:s.nextId++,role:'guard',origin:places[p.home].name,joined:day(s)})
    a.stock--
    record(s,'hire',id)
  } else return false
  deal(s.hero,id)
  return true
}

export function valid(s: Campaign): boolean {
  if (!s || s.version !== 5 || !onMap(s.position) || !validRealm(s)) return false
  const goal = s.destination
  if (goal !== null) {
    if (!onMap(goal)) return false
    if(goal.party!==undefined && (goal.settlement!==undefined || !visible(s,goal.party)
      || distance(s.realm.actors[goal.party],goal)!==0)) return false
    if (goal.settlement !== undefined) {
      const p = place(goal.settlement)
      if (!p || distance(p, goal) !== 0) return false
    }
  }
  return Number.isFinite(s.minutes) && s.minutes >= 0 && s.minutes < 1e10
    && [s.gold, s.health, s.deliveries].every(n => Number.isSafeInteger(n) && n >= 0)
    && s.health <= 100 && [1, 2, 4].includes(s.speed)
    && (s.letter === null || !!place(s.letter)) && validCompany(s, day(s)) && validService(s) && validHero(s)
    && Number.isSafeInteger(s.escortCutoff) && s.escortCutoff>=0 && s.escortCutoff<=s.nextId
}
