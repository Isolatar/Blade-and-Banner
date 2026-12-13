import { distance, onMap, places, type Point } from './world.ts'
import { traverse } from './terrain.ts'
import type { Campaign } from './simulation.ts'

type Kind='Lord'|'Caravan'|'Bandits'|'Mercenaries'
type Party=Point & {
  name:string; kind:Kind; home:number; first:number; tier:0|1|2
}
const west=[0,1,2,3,4], east=[5,6,7,8,9]
const roads=[...west,...east]
// Party and settlement indices are stable save IDs. Append new definitions only.
export const parties:Party[]=[
  {name:'Ash Fox',kind:'Bandits',home:4,x:745,y:393,first:4,tier:0},
  {name:'Honey Cart',kind:'Caravan',home:0,x:506,y:595,first:5,tier:0},
  {name:'Lady Merewen',kind:'Lord',home:1,x:475,y:356,first:2,tier:2},
  {name:'Copper Lances',kind:'Mercenaries',home:6,x:790,y:687,first:9,tier:1},
  {name:'Lord Oswin',kind:'Lord',home:6,x:980,y:366,first:7,tier:2},
  {name:'Juniper Guild',kind:'Caravan',home:5,x:1190,y:538,first:0,tier:1},
  {name:'Hollow Men',kind:'Bandits',home:2,x:183,y:335,first:3,tier:1},
  {name:'Flint Company',kind:'Mercenaries',home:0,x:319,y:654,first:4,tier:1},
  {name:'Moor Crows',kind:'Bandits',home:8,x:1356,y:410,first:5,tier:2},
  {name:'Salt Train',kind:'Caravan',home:3,x:308,y:410,first:7,tier:0},
  {name:'Lady Iseld',kind:'Lord',home:5,x:1165,y:765,first:6,tier:2},
  {name:'Reed Jackals',kind:'Bandits',home:9,x:964,y:785,first:4,tier:1},
]
const rates:Record<Kind,number>={Lord:1.22,Mercenaries:1.12,Caravan:0.72,Bandits:1}
export const contactRange=48
export const sight=(minutes:number)=>minutes%1440>=1140 || minutes%1440<360 ? 155 : 265

type Actor=Point & {
  goal:number; hunt:number|null; returnAt:number; truce:number; stock:number
  trips:number; wins:number; seen:(Point & {at:number})|null
}
const deeds=['delivery','patrol','raid','routed','Victory','Retreat','Defeat','trade','hire','bounty'] as const
type Deed=typeof deeds[number]
export type Event={at:number; deed:Deed; actor:number; other:number|null; site:number}
export type Realm={
  seed:number; random:number; actors:Actor[]; events:Event[]
}
const count=(n:number)=>Number.isSafeInteger(n) && n>=0
export const partyId=(id:number)=>count(id) && id<parties.length
const siteId=(id:number)=>count(id) && id<places.length
const stock=(kind:Kind)=>kind==='Caravan'?5:kind==='Mercenaries'?1:0
export const visible=(s:Campaign,id:number)=>partyId(id) && !s.realm.actors[id].returnAt
  && distance(s.position,s.realm.actors[id])<=sight(s.minutes)
export const nearby=(s:Campaign,id:number)=>visible(s,id) && distance(s.position,s.realm.actors[id])<=contactRange
export const canFight=(s:Campaign,id:number,field:number)=>nearby(s,id) && parties[id].kind==='Bandits'
  && parties[id].tier===field && s.realm.actors[id].truce<=s.minutes

function observe(a:Actor,where:Point,at:number) {
  if(!a.returnAt && distance(where,a)<=sight(at)) a.seen={at,x:a.x,y:a.y}
}
export function populate(position:Point,minutes:number,seed=1729):Realm {
  const actors=parties.map(({x,y,kind,first})=>{
    const a:Actor={x,y,goal:first,hunt:null,returnAt:0,truce:0,stock:stock(kind),trips:0,wins:0,seen:null}
    observe(a,position,minutes)
    return a
  })
  return {seed,random:seed,actors,events:[]}
}
function roll(r:Realm,limit:number) {
  r.random=(Math.imul(1664525,r.random)+1013904223)>>>0
  return Math.floor(r.random/4294967296*limit)
}
function nextGoal(r:Realm,id:number) {
  const {home,kind}=parties[id]
  const a=r.actors[id]
  const routes=kind==='Lord'?(west.includes(home)?west:east):
    kind==='Caravan'?(west.includes(a.goal)?east:west):roads
  const options=routes.filter(i=>i!==a.goal)
  a.goal=options[roll(r,options.length)]
}
export function nearest(p:Point) {
  let site=0
  for(let i=1;i<places.length;i++) if(distance(p,places[i])<distance(p,places[site])) site=i
  return site
}
// Only witnessed events enter the player's chronicle. Never look up live positions to render it.
export function record(s:Campaign,deed:Deed,actor:number,other:number|null=null) {
  if(!visible(s,actor) || (other!==null && !visible(s,other))) return
  const log=s.realm.events
  log.push({at:s.minutes,deed,actor,other,site:nearest(s.realm.actors[actor])})
  if(log.length>40) log.shift()
}
function disperse(s:Campaign,id:number) {
  const a=s.realm.actors[id]
  if(visible(s,id)) a.seen=null
  a.returnAt=Math.ceil(s.minutes)+480+roll(s.realm,241)
  a.hunt=null
  for(const other of s.realm.actors) if(other.hunt===id) other.hunt=null
}
export function conclude(s:Campaign,id:number,outcome:'Victory'|'Defeat'|'Retreat') {
  record(s,outcome,id)
  if(outcome==='Victory') disperse(s,id)
  else s.realm.actors[id].truce=Math.ceil(s.minutes)+180
  if(s.destination?.party===id) s.destination=null
}

function prey(r:Realm,id:number) {
  const kind=parties[id].kind
  if(kind==='Caravan') return null
  const target=kind==='Bandits'?'Caravan':'Bandits'
  let best=null, range=kind==='Bandits'?125:155
  for(let j=0;j<parties.length;j++) {
    if(parties[j].kind!==target || r.actors[j].returnAt) continue
    const d=distance(r.actors[id],r.actors[j])
    if(d<range) {range=d;best=j}
  }
  return best
}
function clash(s:Campaign,i:number,j:number) {
  const r=s.realm
  const score=(id:number)=>parties[id].tier*3+roll(r,6)
  const [winner,loser]=score(i)>=score(j)?[i,j]:[j,i]
  r.actors[winner].wins++
  record(s,parties[winner].kind==='Bandits'?'raid':'routed',winner,loser)
  disperse(s,loser)
}

// One strategic move per whole campaign minute, including eight-hour rests.
// Decide in stable ID order, then settle contacts after everyone has moved.
export function worldMinute(s:Campaign) {
  const r=s.realm
  for(const [id,a] of r.actors.entries()) {
    const p=parties[id]
    if(a.returnAt) {
      if(a.returnAt>s.minutes) continue
      a.returnAt=0
      a.x=p.x
      a.y=p.y
      a.stock=stock(p.kind)
      nextGoal(r,id)
    }
    if(s.minutes%10===0) a.hunt=prey(r,id)
    const goal=a.hunt===null?places[a.goal]:r.actors[a.hunt]
    const step=traverse(a,goal,rates[p.kind])
    a.x=step.x
    a.y=step.y
    observe(a,s.position,s.minutes)
    if(a.hunt===null && step.arrived) {
      a.trips++
      a.stock=stock(p.kind)
      if(p.kind!=='Bandits') record(s,p.kind==='Caravan'?'delivery':'patrol',id)
      nextGoal(r,id)
    }
  }
  for(const [i,a] of r.actors.entries()) {
    const j=a.hunt
    if(j!==null && !a.returnAt && !r.actors[j].returnAt && distance(a,r.actors[j])<=18) clash(s,i,j)
  }
}

export function validRealm(s:Campaign):boolean {
  const r=s.realm
  const time=(n:number)=>Number.isFinite(n) && n>=0 && n<=s.minutes
  if(!r || ![r.seed,r.random].every(n=>count(n) && n<=0xffffffff)
    || !Array.isArray(r.actors) || r.actors.length!==parties.length
    || !Array.isArray(r.events) || r.events.length>40) return false
  if(!r.actors.every((a,i)=>onMap(a) && siteId(a.goal) && [a.trips,a.wins,a.stock,a.returnAt,a.truce].every(count)
    && a.stock<=stock(parties[i].kind) && (!a.returnAt || (a.returnAt>s.minutes && a.returnAt<=s.minutes+721))
    && a.truce<=s.minutes+181 && (a.hunt===null || (partyId(a.hunt) && a.hunt!==i))
    && (a.seen===null || (onMap(a.seen) && time(a.seen.at))))) return false
  return r.events.every((e,i)=>e && time(e.at) && (!i || r.events[i-1].at<=e.at) && deeds.includes(e.deed)
    && partyId(e.actor) && siteId(e.site) && (e.deed==='raid'||e.deed==='routed'?e.other!==null && partyId(e.other):e.other===null))
}
