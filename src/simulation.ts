import { distance, onMap, place, places, type Point } from './world.ts'

import { service, validService, type Service } from './results.ts'
import { novice, affordable, available, company, escortPay, items, midnight, overloaded, troops,
  validCompany, type Company, type Item, type Role } from './company.ts'

export type Campaign = Company & Service & {
  version: 3
  position: Point
  destination: (Point & { settlement?: string }) | null
  minutes: number
  speed: 1 | 2 | 4
  gold: number
  health: number
  deliveries: number
  letter: string | null
  escortCutoff: number
}

export function start(): Campaign {
  return {
    version: 3, ...company(7), ...service(), position: { x: 650, y: 504 }, destination: null,
    minutes: 480, speed: 1, gold: 120, health: 100,
    deliveries: 0, letter: null, escortCutoff: 0,
  }
}
export const day = (s: Campaign) => 1 + Math.floor(s.minutes / 1440)
export const hour = (s: Campaign) => Math.floor(s.minutes / 60) % 24
export const clock = (s: Campaign) => [hour(s), Math.floor(s.minutes % 60)]
  .map(n => String(n).padStart(2, '0')).join(':')
export const local = (s: Campaign) => places.find(p => distance(s.position, p) < 1)
export const pace = (s: Campaign) => (s.inventory.supplies ? 1.5 : 0.75) * (overloaded(s) ? 0.5 : 1)

export function travel(s: Campaign, target: Point, settlement?: string) {
  if (!onMap(target)) return
  s.destination = { x: target.x, y: target.y, settlement }
}

function elapse(s: Campaign, minutes: number) {
  const before = day(s)
  s.minutes += minutes
  if (before<day(s)) s.fought=[]
  for (let d=before+1; d<=day(s); d++) midnight(s,d)
}

// Split at midnight so food and speed changes apply at the same instant at any frame rate.
export function advance(s: Campaign, seconds: number) {
  let remaining = seconds * 12 * s.speed
  while (remaining > 0) {
    let dt = Math.min(remaining, 1440 - s.minutes % 1440)
    const goal = s.destination
    if (goal) {
      const length = distance(s.position, goal)
      const step = pace(s) * dt
      if (length <= step) {
        s.position = { x: goal.x, y: goal.y }
        s.destination = null
        if (goal.settlement) {
          elapse(s, length / pace(s))
          return goal.settlement
        }
      } else {
        s.position.x += (goal.x - s.position.x) * step / length
        s.position.y += (goal.y - s.position.y) * step / length
      }
    }
    elapse(s, dt)
    remaining -= dt
  }
}
export const price = items.supplies.price
export const reward = 30

export const deliveryPay = (s:Campaign) => reward+escortPay(s,s.letter ? s.escortCutoff : s.nextId)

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
  elapse(s, 480)
  for (const m of s.roster) m.wounded=false
  s.health = Math.min(100, s.health + 20)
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
    s.deliveries++
    s.letter = null
    s.escortCutoff = 0
  } else if (!s.letter) {
    s.letter = offer(s)!.name
    s.escortCutoff = s.nextId
  }
}

export const bounty=8
export function transfer(s:Campaign) {
  if(!local(s)||!s.prisoners) return false
  s.gold+=s.prisoners*bounty
  s.prisoners=0
  return true
}

export function valid(s: Campaign): boolean {
  if (!s || s.version !== 3 || !onMap(s.position)) return false
  const goal = s.destination
  if (goal !== null) {
    if (!onMap(goal)) return false
    if (goal.settlement !== undefined) {
      const p = place(goal.settlement)
      if (!p || distance(p, goal) !== 0) return false
    }
  }
  return Number.isFinite(s.minutes) && s.minutes >= 0 && s.minutes < 1e10
    && [s.gold, s.health, s.deliveries].every(n => Number.isSafeInteger(n) && n >= 0)
    && s.health <= 100 && [1, 2, 4].includes(s.speed)
    && (s.letter === null || !!place(s.letter)) && validCompany(s, day(s)) && validService(s)
    && Number.isSafeInteger(s.escortCutoff) && s.escortCutoff>=0 && s.escortCutoff<=s.nextId
}
