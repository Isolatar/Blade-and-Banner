import { places, type Place } from './world.ts'

export const partyLimit = 9
export const troops = {
  guard: { name:'Vale Guard', role:'Infantry', price:12, wage:2, carry:4, tip:4 },
  ranger: { name:'Pine Ranger', role:'Archer', price:18, wage:3, carry:5, tip:6 },
  rider: { name:'Hill Rider', role:'Cavalry', price:28, wage:4, carry:9, tip:8 },
} as const
export const items = {
  supplies: { name:'Supplies', weight:1, price:6 },
  honey: { name:'Honey cake', weight:2, price:9 },
} as const
export type Role = keyof typeof troops
export type Item = keyof typeof items
export const roles = Object.keys(troops) as Role[]
export const goods = Object.keys(items) as Item[]
type Pool = Record<Role, number>
const limits: Record<Place['type'], Pool> = {
  Village: { guard:3, ranger:1, rider:0 },
  Castle: { guard:2, ranger:1, rider:2 },
  Town: { guard:3, ranger:2, rider:1 },
}
export const stockLimit = (p: Place, role: Role) => limits[p.type][role]

export type Speciality = 'warden'|'vanguard'|null
export function novice() { return {xp:0, wounded:false, speciality:null as Speciality} }
export type Soldier = ReturnType<typeof novice> & { id:number; role:Role; origin:string; joined:number }
type Report = {
  day:number; paid:number; owed:number; eaten:number; required:number
  moraleChange:number; deserter:Role|null
}
export type Company = {
  roster: Soldier[]
  nextId:number
  morale:number
  inventory: Record<Item,number>
  pools: Record<string,Pool>
  report: Report|null
}
type Party = Company & {gold:number}

export function company(supplies:number): Company {
  return {
    roster:[], nextId:1, morale:75, inventory:{supplies,honey:0}, report:null,
    pools:Object.fromEntries(places.map(p=>[p.name,{...limits[p.type]}])),
  }
}

export const size = (s: Company) => s.roster.length+1
export const weight = (s: Company) => goods.reduce((n,k)=>n+s.inventory[k]*items[k].weight,0)
export const capacity = (s: Company) => s.roster.reduce((n,m)=>n+troops[m.role].carry,18)
export const wages = (s: Company) => s.roster.reduce((n,m)=>n+troops[m.role].wage,0)
export const escortPay = (s: Company, cutoff:number) => s.roster.reduce((n,m)=>n+(m.id<cutoff ? troops[m.role].tip : 0),0)
export const overloaded = (s: Company) => weight(s)>capacity(s)
export const foodDays = (s: Company) => Math.floor(s.inventory.supplies/size(s))

export function available(s:Party, p:Place, role:Role) {
  return Math.min(s.pools[p.name][role], partyLimit-size(s), Math.floor(s.gold/troops[role].price))
}
export function affordable(s:Party, item:Item) {
  const {price,weight:unit} = items[item]
  return Math.max(0,Math.min(Math.floor((capacity(s)-weight(s))/unit), Math.floor(s.gold/price)))
}
export function dismiss(s:Company, id:number) {
  const i=s.roster.findIndex(m=>m.id===id)
  if (i<0) return false
  s.roster.splice(i,1)
  if (!s.roster.length) s.morale=75
  return true
}
export function discard(s:Company, item:Item, count:number) {
  if (!Number.isSafeInteger(count) || count<1 || count>s.inventory[item]) return false
  s.inventory[item]-=count
  return true
}
export function shareCake(s:Company) {
  if (!s.roster.length || s.morale>=100 || !discard(s,'honey',1)) return false
  s.morale=Math.min(100,s.morale+10)
  return true
}

// Forecast and actual upkeep use the same rules. Food and wages are paid as far as possible.
export function forecast(s:Party) {
  const owed=wages(s), required=size(s)
  const paid=Math.min(s.gold,owed), eaten=Math.min(s.inventory.supplies,required)
  const missing=Number(paid<owed)+Number(eaten<required)
  const change=!s.roster.length ? 0 : missing ? -25*missing : 5
  const morale=Math.max(0,Math.min(100,s.morale+change))
  const deserter=missing && morale<=25 ? s.roster.at(-1)?.role ?? null : null
  return {owed,paid,required,eaten,moraleChange:morale-s.morale,deserter}
}

export function midnight(s:Party,day:number) {
  const bill=forecast(s)
  s.gold-=bill.paid
  s.inventory.supplies-=bill.eaten
  s.morale+=bill.moraleChange
  if (bill.deserter) dismiss(s,s.roster.at(-1)!.id)
  s.report={day,...bill}
  for(const p of places) {
    const stock=s.pools[p.name]
    for(const role of roles) stock[role]=Math.min(stock[role]+1,stockLimit(p,role))
  }
}

const count = (n:number) => Number.isSafeInteger(n) && n>=0
export function validCompany(s:Company,day:number) {
  if (!s.inventory || !goods.every(k=>count(s.inventory[k])) ||
      !s.pools || !places.every(p=>roles.every(role=>{
        const n=s.pools[p.name]?.[role]
        return count(n) && n<=stockLimit(p,role)
      }))) return false
  if (!count(s.morale) || s.morale>100 || !count(s.nextId) || s.nextId<1 ||
      !Array.isArray(s.roster) || size(s)>partyLimit) return false
  let last=0
  for (const m of s.roster) {
    if (!m || !count(m.id) || m.id<=last || m.id>=s.nextId || !roles.includes(m.role)
      || !places.some(p=>p.name===m.origin) || !count(m.joined) || m.joined<1 || m.joined>day) return false
    if (!count(m.xp) || typeof m.wounded!=='boolean' ||
        (m.speciality!==null && m.speciality!=='warden' && m.speciality!=='vanguard')) return false
    last=m.id
  }
  const r=s.report
  return r===null || !!r && r.day===day && [r.owed,r.paid,r.required,r.eaten].every(count)
    && r.paid<=r.owed && r.eaten<=r.required && r.required>=1 && r.required<=partyLimit
    && Number.isInteger(r.moraleChange) && Math.abs(r.moraleChange)<=50
    && (r.deserter===null || roles.includes(r.deserter))
}
