import { distance, places } from './world.ts'
import { parties, partyId } from './realm.ts'
import { novice, partyLimit, size, type Role } from './company.ts'
import type { Campaign } from './simulation.ts'

export const attributes={
  might:{name:'Might',effect:'+2 battle power'},
  stride:{name:'Stride',effect:'+5% travel and +3% field speed'},
  voice:{name:'Voice',effect:'+3 gold per letter'},
}
export const origins={
  free:{name:'Adventurer',story:'No family crest, no sworn master. Choose your own path.',gift:'2 free attribute points',might:0,stride:0,voice:0},
  watch:{name:'Gate warden',story:'You kept the midnight watch above Amberholt.',gift:'+2 Might',might:2,stride:0,voice:0},
  guide:{name:'Hill guide',story:'You know the deer trails through the Sable Pines.',gift:'+2 Stride',might:0,stride:2,voice:0},
  clerk:{name:'Guild scribe',story:'Bluehaven’s cloth merchants taught you to bargain.',gift:'+2 Voice',might:0,stride:0,voice:2},
}
export const perks={
  resolve:{name:'Iron will',skill:'valor',effect:'Take 2 less damage per hit'},
  captain:{name:'Captain',skill:'valor',effect:'All recruits gain 2 battle power'},
  trail:{name:'Trailblazer',skill:'lore',effect:'+12% travel speed'},
  healer:{name:'Herbalist',skill:'lore',effect:'+20 health per rest'},
  envoy:{name:'Envoy',skill:'trade',effect:'+10 gold per delivery'},
  keeper:{name:'Keeper',skill:'trade',effect:'+4 gold per prisoner'},
} as const
export const skills={
  valor:{name:'Valor',source:'Win a battle for 4 XP',effect:'+1 power'},
  lore:{name:'Wayfinding',source:'Reach a new settlement for 2 XP',effect:'+3% pace'},
  trade:{name:'Commerce',source:'Deliver a letter for 4 XP or deal with a new party for 1 XP',effect:'+1 gold per letter'},
}
export const gear={
  coat:{name:'Padded coat',slot:'outfit',price:24,effect:'Take 2 less damage per hit'},
  mail:{name:'River mail',slot:'outfit',price:54,effect:'Take 4 less damage per hit · −5% pace'},
  boots:{name:'Wayfarer boots',slot:'feet',price:18,effect:'+10% travel speed'},
  greaves:{name:'Red greaves',slot:'feet',price:32,effect:'+15% field speed'},
  sun:{name:'Sun brooch',slot:'charm',price:28,effect:'+4 battle power'},
  seal:{name:'Guild seal',slot:'charm',price:30,effect:'+6 gold per delivery'},
} as const
export const slots={outfit:'Outfit',feet:'Footwear',charm:'Charm'}
export const friends={
  linn:{name:'Linn Farrow',role:'ranger',home:'Amberholt',cost:24,fame:0,
    story:'A miller’s daughter who knows every ford.',gift:'+5% pace'},
  tor:{name:'Tor Alder',role:'guard',home:'Kestrel Keep',cost:18,fame:1,
    story:'A bell keeper who tended the wounded at the watchtower.',gift:'+10 health per rest'},
  sella:{name:'Sella Vale',role:'rider',home:'Bluehaven',cost:34,fame:2,
    story:'A guild messenger with a seat at every trading table.',gift:'+5 gold per full escort trip'},
} as const satisfies Record<string,{name:string;role:Role;home:string;cost:number;fame:number;story:string;gift:string}>
export type Origin=keyof typeof origins
export type Skill=keyof typeof skills
export type Attribute=keyof typeof attributes
export type Perk=keyof typeof perks
export type Slot=keyof typeof slots
export type Gear=keyof typeof gear
export type Friend=keyof typeof friends
export const keys=<T extends object>(table:T)=>Object.keys(table) as (keyof T & string)[]
const known=(table:object,key:string)=>typeof key==='string' && Object.hasOwn(table,key)
const count=(n:number)=>Number.isSafeInteger(n) && n>=0
export const validName=(n:string)=>typeof n==='string' && n.length<=18 && n===n.trim()
  && /^\p{L}[\p{L}\p{M} '’\-]*$/u.test(n)

export type Hero={
  name:string;origin:Origin;points:Record<Attribute,number>;xp:Record<Skill,number>
  perks:Perk[];owned:Gear[];wear:Record<Slot,Gear|null>
  fame:number;visits:string[];trust:Record<string,number>;relations:Record<number,number>
  companions:Partial<Record<Friend,{id:number;bond:number}>>
}
export function newcomer(name='Rowan',origin:Origin='free'):Hero {
  if(!validName(name) || !known(origins,origin)) throw Error('Invalid character')
  return {name,origin,points:{might:0,stride:0,voice:0},xp:{valor:0,lore:0,trade:0},
    perks:[],owned:[],wear:{outfit:null,feet:null,charm:null},
    fame:0,visits:[],trust:{},relations:{},companions:{}}
}
export const total=(h:Hero)=>h.xp.valor+h.xp.lore+h.xp.trade
export const level=(h:Hero)=>Math.min(14,1+Math.floor(total(h)/6))
export const rank=(h:Hero,k:Skill)=>Math.min(3,Math.floor(h.xp[k]/6))
export const value=(h:Hero,k:Attribute)=>origins[h.origin][k]+h.points[k]
export const free=(h:Hero)=>level(h)+1-keys(attributes).reduce((n,k)=>n+value(h,k),0)
export const learned=(h:Hero,k:Skill)=>h.perks.find(p=>perks[p].skill===k)
export const unclaimed=(h:Hero)=>keys(skills).some(k=>h.xp[k]>=4 && !learned(h,k))
export function train(h:Hero,k:Attribute) {
  if(!known(attributes,k) || free(h)<1 || value(h,k)>=5) return false
  h.points[k]++
  return true
}
export function learn(h:Hero,p:Perk) {
  if(!known(perks,p)) return false
  const k=perks[p].skill
  if(h.xp[k]<4 || learned(h,k)) return false
  h.perks.push(p)
  return true
}
export function equip(h:Hero,slot:Slot,id:Gear|null) {
  if(!known(slots,slot) || h.wear[slot]===id) return false
  if(id!==null && (!known(gear,id) || !h.owned.includes(id) || gear[id].slot!==slot)) return false
  h.wear[slot]=id
  return true
}
export const here=(s:Campaign)=>places.find(p=>distance(s.position,p)<1)
export function purchase(s:Campaign,id:Gear) {
  if(!known(gear,id) || !here(s) || s.hero.owned.includes(id) || s.gold<gear[id].price) return false
  s.gold-=gear[id].price
  s.hero.owned.push(id)
  return true
}
export const companion=(s:Campaign,id:number)=>keys(friends).find(k=>s.hero.companions[k]?.id===id)
export function serving(s:Campaign,k:Friend) {
  const contract=s.hero.companions[k]
  return contract && s.roster.find(m=>m.id===contract.id)
}
export function enlist(s:Campaign,k:Friend) {
  if(!known(friends,k) || s.hero.companions[k] || size(s)>=partyLimit) return false
  const f=friends[k]
  if(here(s)?.name!==f.home || s.gold<f.cost || s.hero.fame<f.fame) return false
  s.gold-=f.cost
  const id=s.nextId++
  s.roster.push({...novice(),id,role:f.role,origin:f.home,joined:1+Math.floor(s.minutes/1440)})
  s.hero.companions[k]={id,bond:0}
  return true
}
function bond(s:Campaign,participated:(id:number)=>boolean) {
  for(const k of keys(friends)) {
    const m=serving(s,k)
    const pact=s.hero.companions[k]
    if(m && pact && participated(m.id)) pact.bond=Math.min(5,pact.bond+1)
  }
}
export function discover(h:Hero,settlement:string) {
  if(!h.visits.includes(settlement)) {
    h.visits.push(settlement)
    h.xp.lore+=2
  }
}
export function victory(s:Campaign,participants:number[]) {
  s.hero.xp.valor+=4
  s.hero.fame+=2
  bond(s,id=>participants.includes(id))
}
export function delivered(s:Campaign,site:string) {
  const h=s.hero
  h.xp.trade+=4
  h.fame++
  h.trust[site]=(h.trust[site]??0)+1
  bond(s,id=>id<s.escortCutoff)
}
export function deal(h:Hero,id:number) {
  if(!h.relations[id]) h.xp.trade++
  h.relations[id]=(h.relations[id]??0)+1
}

// Effects are derived for each preview or battle snapshot. Never stack them on save.
export function battleTraits(h:Hero) {
  const {outfit,charm,feet}=h.wear
  return {
    power:2*value(h,'might')+rank(h,'valor')+(charm==='sun'?4:0),
    protection:(outfit==='mail'?4:outfit==='coat'?2:0)+(h.perks.includes('resolve')?2:0),
    pace:3*value(h,'stride')+(feet==='greaves'?15:0),
    command:h.perks.includes('captain')?2:0,
  }
}
export function roadBonus(s:Campaign) {
  const h=s.hero
  return 5*value(h,'stride')+3*rank(h,'lore')+(h.perks.includes('trail')?12:0)
    +(h.wear.feet==='boots'?10:0)-(h.wear.outfit==='mail'?5:0)+(serving(s,'linn')?5:0)
}
export function feeBonus(s:Campaign,destination:string) {
  const h=s.hero
  const rider=serving(s,'sella')
  const escorted=rider && (!s.letter || rider.id<s.escortCutoff)
  return 3*value(h,'voice')+rank(h,'trade')+(h.perks.includes('envoy')?10:0)
    +(h.wear.charm==='seal'?6:0)+(escorted?5:0)+2*Math.min(5,h.trust[destination]??0)
}
export const healing=(s:Campaign)=>20+(s.hero.perks.includes('healer')?20:0)+(serving(s,'tor')?10:0)
export const favor=(h:Hero,id:number)=>Math.min(2,Math.floor((h.relations[id]??0)/2))

export function validHero(s:Campaign) {
  const h=s.hero
  const table=(v:unknown)=>v!==null && typeof v==='object' && !Array.isArray(v)
  if(!h || !validName(h.name) || !known(origins,h.origin) || !count(h.fame)
    || ![h.points,h.xp,h.wear,h.trust,h.companions,h.relations].every(table)
    || !keys(skills).every(k=>count(h.xp[k])) || !count(total(h))
    || !keys(attributes).every(k=>count(h.points[k]) && value(h,k)<=5) || free(h)<0) return false
  if(!Array.isArray(h.perks) || !h.perks.every(p=>known(perks,p) && h.xp[perks[p].skill]>=4)
    || new Set(h.perks.map(p=>perks[p].skill)).size!==h.perks.length
    || !Array.isArray(h.owned) || !h.owned.every(k=>known(gear,k)) || new Set(h.owned).size!==h.owned.length
    || keys(h.wear).some(k=>!known(slots,k))
    || !keys(slots).every(k=>{
      const id=h.wear[k]
      return id===null || (h.owned.includes(id) && gear[id].slot===k)
    })) return false
  const site=(v:string)=>places.some(p=>p.name===v)
  if(!Array.isArray(h.visits) || !h.visits.every(site) || new Set(h.visits).size!==h.visits.length
    || !Object.entries(h.trust).every(([name,n])=>site(name) && count(n))
    || !Object.entries(h.relations).every(([key,n])=>String(+key)===key && partyId(+key)
      && parties[+key].kind!=='Bandits' && count(n))) return false
  const used=new Set<number>()
  for(const k of keys(h.companions)) {
    const c=h.companions[k]
    if(!known(friends,k) || !c || !count(c.id) || c.id<1 || c.id>=s.nextId || used.has(c.id)
      || !count(c.bond) || c.bond>5) return false
    used.add(c.id)
    const m=serving(s,k)
    if(m && (m.role!==friends[k].role || m.origin!==friends[k].home)) return false
  }
  return true
}
