import { valid, type Campaign } from './simulation.ts'

export const slots = ['Autosave', 'Slot 1', 'Slot 2', 'Slot 3'] as const
export type Slot = typeof slots[number]
type Record = { state: Campaign; time: number; slot: Slot }
const key = (slot: Slot) => 'blade-banner:' + slot

// Access localStorage inside try blocks. Safari can deny even the property lookup.
export function read(slot: Slot): Record | undefined {
  try {
    const record = JSON.parse(localStorage.getItem(key(slot)) ?? 'null')
    if (record && valid(record.state) && Number.isSafeInteger(record.time)
      && Math.abs(record.time) < 8.64e15) return { ...record, slot }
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
