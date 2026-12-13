import { valid, type Campaign } from './simulation.ts'

import { newcomer } from './hero.ts'
import { populate } from './realm.ts'
import { onMap } from './world.ts'
import { service } from './results.ts'
import { novice, company } from './company.ts'

// V1 supplies had no carrying limit. Keep the entire stack, even if it now slows travel.
export function migrate(raw:unknown): Campaign | undefined {
  if (!raw || typeof raw!=='object' || !('version' in raw)) return
  let prior:unknown=raw
  if (raw.version===1 && 'supplies' in raw && typeof raw.supplies==='number') {
    const { supplies, ...old }=raw
    prior={...old, version:3, escortCutoff:0, ...company(supplies), ...service()}
  } else if (raw.version===2 && 'roster' in raw && Array.isArray(raw.roster)) {
    prior={...raw, version:3, ...service(), roster:raw.roster.map(m=>({...m,...novice()}))}
  }
  const source=prior as Omit<Campaign,'version'|'hero'> & {version:number}
  if(source.version===3 && onMap(source.position)) {
    prior={...source,version:4,realm:populate(source.position,source.minutes)}
  }
  const candidate=((prior as {version:number}).version===4
    ? {...(prior as object),version:5,hero:newcomer()} : prior) as Campaign
  return valid(candidate) ? candidate : undefined
}

export const slots = ['Autosave', 'Slot 1', 'Slot 2', 'Slot 3'] as const
export type Slot = typeof slots[number]
type Record = { state: Campaign; time: number; slot: Slot }
const key = (slot: Slot) => 'blade-banner:' + slot

// Access localStorage inside try blocks. Safari can deny even the property lookup.
export function read(slot: Slot): Record | undefined {
  try {
    const record = JSON.parse(localStorage.getItem(key(slot)) ?? 'null')
    const state=migrate(record?.state)
    if (state && Number.isSafeInteger(record.time)
      && Math.abs(record.time) < 8.64e15) return { state, time:record.time, slot }
  } catch { /* An unreadable slot must not hide other campaigns. */ }
}

export function latest() {
  return slots.map(read).filter((r): r is Record => !!r).sort((a,b) => b.time - a.time)[0]
}

export function write(slot: Slot, state: Campaign) {
  try {
    if (!valid(state)) return false
    localStorage.setItem(key(slot), JSON.stringify({ state, time: Date.now() }))
    return true
  } catch {
    return false
  }
}
