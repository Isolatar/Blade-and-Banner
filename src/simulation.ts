import { distance, onMap, place, places, type Point } from './world.ts'

export type Campaign = {
  version: 1
  position: Point
  destination: (Point & { settlement?: string }) | null
  minutes: number
  speed: 1 | 2 | 4
  gold: number
  supplies: number
  health: number
  deliveries: number
  letter: string | null
}

export function start(): Campaign {
  return {
    version: 1, position: { x: 650, y: 504 }, destination: null,
    minutes: 480, speed: 1, gold: 120, supplies: 7, health: 100,
    deliveries: 0, letter: null,
  }
}
export const day = (s: Campaign) => 1 + Math.floor(s.minutes / 1440)
export const hour = (s: Campaign) => Math.floor(s.minutes / 60) % 24
export const clock = (s: Campaign) => [hour(s), Math.floor(s.minutes % 60)]
  .map(n => String(n).padStart(2, '0')).join(':')
export const local = (s: Campaign) => places.find(p => distance(s.position, p) < 1)
export const pace = (s: Campaign) => s.supplies ? 1.5 : 0.75

export function travel(s: Campaign, target: Point, settlement?: string) {
  if (!onMap(target)) return
  s.destination = { x: target.x, y: target.y, settlement }
}

function elapse(s: Campaign, minutes: number) {
  const before = day(s)
  s.minutes += minutes
  s.supplies = Math.max(0, s.supplies - (day(s) - before))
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
export const price = 6
export const reward = 30

export function buy(s: Campaign) {
  if (!local(s) || s.gold < price) return
  s.gold -= price
  s.supplies++
}
export function rest(s: Campaign) {
  if (!local(s)) return
  elapse(s, 480)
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
    s.gold += reward
    s.deliveries++
    s.letter = null
  } else if (!s.letter) {
    s.letter = offer(s)!.name
  }
}

export function valid(s: Campaign): boolean {
  if (!s || s.version !== 1 || !onMap(s.position)) return false
  const goal = s.destination
  if (goal !== null) {
    if (!onMap(goal)) return false
    if (goal.settlement !== undefined) {
      const p = place(goal.settlement)
      if (!p || distance(p, goal) !== 0) return false
    }
  }
  return Number.isFinite(s.minutes) && s.minutes >= 0 && s.minutes < 1e10
    && [s.gold, s.supplies, s.health, s.deliveries].every(n => Number.isSafeInteger(n) && n >= 0)
    && s.health <= 100 && [1, 2, 4].includes(s.speed)
    && (s.letter === null || !!place(s.letter))
}
