import { victory } from './hero.ts'
import { canFight, conclude, parties, partyId } from './realm.ts'
import { fields, type Battle, type Result } from './battle.ts'
import type { Campaign } from './simulation.ts'
import { type Speciality } from './company.ts'

export type Report={
  heroXP?:number; party?:number; serial:number; field:number; outcome:Result; automated:boolean; gold:number; food:number
  prisoners:number; fallen:number[]; wounded:number[]; experience:number; health:number
}
export type Service={
  battles:number; prisoners:number; fought:number[]; lastBattle:Report|null
}
export function service():Service {
  return {battles:0,prisoners:0,fought:[],lastBattle:null}
}
export const upgradeXP=4
export function promote(s:Campaign,id:number,path:Exclude<Speciality,null>) {
  const m=s.roster.find(u=>u.id===id)
  if(!m || m.xp<upgradeXP || m.speciality || !['warden','vanguard'].includes(path)) return false
  m.speciality=path
  return true
}
// This is the only campaign mutation at the end of a live or automatic encounter.
export function settle(s:Campaign,b:Battle):Report|undefined {
  if(!b.outcome || b.serial!==s.battles+1) return
  if(b.party===undefined?s.fought.includes(b.field):!canFight(s,b.party,b.field)) return
  const win=b.outcome==='Victory'
  const scenario=fields[b.field]
  const r:Report={
    serial:b.serial,field:b.field,outcome:b.outcome,automated:b.automated,
    gold:win?scenario.gold:0, food:win?scenario.supplies:0,
    prisoners:win?Math.ceil(scenario.enemies.length/3):0,fallen:[],wounded:[],
    experience:0, health:b.hero.hp>0?b.hero.hp:10,
  }
  for(const m of s.roster) {
    const u=b.units.find(unit=>unit.id===m.id)
    if(!u) continue
    if(!u.hp && (b.serial+m.id)%3===0) {
      r.fallen.push(m.id)
      continue
    }
    if(u.hp<=u.max*0.3) {
      m.wounded=true
      r.wounded.push(m.id)
    }
    const xp=(win?2:0)+(u.hits>0 && b.outcome!=='Retreat'?1:0)
    m.xp+=xp
    r.experience+=xp
  }
  s.roster=s.roster.filter(m=>!r.fallen.includes(m.id))
  s.morale=s.roster.length?Math.min(100,Math.max(0,s.morale+(win?5:b.outcome==='Defeat'?-10:0))):75
  if(win) {
    victory(s,b.units.map(u=>u.id))
    r.heroXP=4
  }
  s.battles=b.serial
  if(b.party===undefined) s.fought.push(b.field)
  else {
    r.party=b.party
    conclude(s,b.party,b.outcome)
  }
  s.health=r.health
  s.gold+=r.gold
  s.inventory.supplies+=r.food
  s.prisoners+=r.prisoners
  s.lastBattle=r
  return r
}

export function validService(s:Service) {
  const count=(v:number)=>Number.isSafeInteger(v) && v>=0
  const field=(v:number)=>count(v) && v<fields.length
  const ids=(a:number[])=>Array.isArray(a) && a.every(n=>count(n)&&n>0) && a.length<=8
  if(!count(s.battles) || !count(s.prisoners) || !Array.isArray(s.fought)
    || !s.fought.every(field) || new Set(s.fought).size!==s.fought.length) return false
  const r=s.lastBattle
  if(!s.battles) return r===null && !s.fought.length && !s.prisoners
  return !!r && r.serial===s.battles && field(r.field) && typeof r.automated==='boolean'
    && (r.heroXP===undefined || (r.heroXP===4 && r.outcome==='Victory'))
    && (r.party===undefined || (partyId(r.party) && parties[r.party].kind==='Bandits' && parties[r.party].tier===r.field))
    && ['Victory','Defeat','Retreat'].includes(r.outcome) && ids(r.wounded) && ids(r.fallen)
    && [r.gold,r.food,r.prisoners,r.experience,r.health].every(count) && r.health<=100
}
