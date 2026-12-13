import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createBattle, engage, resolve, retreat, step } from '../src/battle.ts'
import { settle } from '../src/results.ts'
import { advance, exchange, pursue, rest, start, travel, valid, type Campaign } from '../src/simulation.ts'
import { canFight, nearby, parties, sight, visible } from '../src/realm.ts'
import { terrain, traverse } from '../src/terrain.ts'
import { migrate } from '../src/saves.ts'
import { distance, places } from '../src/world.ts'

const fixture=JSON.parse(readFileSync(new URL('./fixtures/battle-v3.json',import.meta.url),'utf8'))
const reload=(s:Campaign)=>migrate(JSON.parse(JSON.stringify(s)))!
const wait=(s:Campaign,minutes:number)=>advance(s,minutes/12)
const meet=(id:number)=>{
  const s=start(33)
  s.position={x:parties[id].x,y:parties[id].y}
  return s
}
test('v3 battle history, escort, prisoners, wounds and experience survive migration',()=>{
  const old=structuredClone(fixture.state)
  old.roster[0].wounded=true
  const s=migrate(old)!
  const {hero,realm,version,...rest}=s
  assert.equal(version,5)
  assert.equal(hero.name,'Rowan')
  assert.deepEqual({...rest,version:3},old)
  assert.deepEqual(realm,migrate(old)!.realm)
  assert.ok(!('realm' in old))
  assert.deepEqual(reload(s),s)
  assert.throws(()=>createBattle(s,0))
})
test('reject invalid world IDs, coordinates, observations, log entries, seeds and target mismatches',()=>{
  const original=start()
  assert.ok(pursue(original,0))
  for(const corrupt of [
    (s:Campaign)=>s.realm.actors.pop(),
    (s:Campaign)=>s.realm.actors[0].x=-1,
    (s:Campaign)=>s.realm.actors[0].seen!.at=600,
    (s:Campaign)=>s.realm.actors[0].goal=999,
    (s:Campaign)=>s.realm.actors[0].hunt=99,
    (s:Campaign)=>s.realm.actors[1].stock=8,
    (s:Campaign)=>s.realm.actors[0].returnAt=2000,
    (s:Campaign)=>s.realm.random=-2,
    (s:Campaign)=>s.realm.events.push({at:480,deed:'raid',actor:0,other:null,site:0}),
    (s:Campaign)=>s.realm.events.push({at:480,deed:'trade',actor:99,other:null,site:0}),
    (s:Campaign)=>s.destination!.party=4,
    (s:Campaign)=>s.destination!.x++,
  ]) {
    const s=structuredClone(original)
    corrupt(s)
    assert.equal(migrate(s),undefined,String(corrupt))
  }
})
test('same seed replays through rest, varied frame sizes and a mid-journey save',()=>{
  const a=start(415)
  a.position={x:430,y:463}
  const b=structuredClone(a)
  rest(a)
  wait(b,480)
  assert.deepEqual(a,b)
  travel(a,places[5],'Bluehaven')
  travel(b,places[5],'Bluehaven')
  wait(a,63.25)
  const c=reload(a)
  const arrival=wait(c,600)
  assert.equal(arrival,'Bluehaven')
  for(let i=0;i<2000 && b.destination;i++) advance(b,1/30)
  assert.ok(Math.abs(b.minutes-c.minutes)<1e-7)
  assert.deepEqual(b.realm,c.realm)
  assert.equal(wait(a,600),'Bluehaven')
  assert.deepEqual(a,c)
  const other=start(416)
  wait(other,c.minutes-480)
  assert.notDeepEqual(other.realm.actors,c.realm.actors)
})
test('terrain costs are symmetric, change arrivals and also apply to moving parties',()=>{
  const across=(y:number)=>traverse({x:650,y},{x:850,y}).cost
  assert.ok(across(410)>across(470))
  assert.ok(across(470)>200)
  assert.equal(terrain({x:708,y:468}).name,'Willow Ford')
  for(const p of places) {
    const s=start()
    const cost=traverse(s.position,p).cost
    assert.ok(Math.abs(traverse(p,s.position).cost-cost)<1e-7)
    travel(s,p,p.name)
    assert.equal(wait(s,1000),p.name)
    assert.ok(Math.abs(s.minutes-480-cost/1.5)<1e-7)
  }
  const s=start()
  wait(s,1)
  assert.ok(Math.abs(distance(parties[0],s.realm.actors[0])-0.5)<1e-8)
  assert.ok(Math.abs(distance(parties[1],s.realm.actors[1])-0.72)<1e-8)
})
test('sight follows Rowan, darkness breaks pursuit, stale sightings do not track hidden parties',()=>{
  const s=start()
  assert.ok(!visible(s,4) && !pursue(s,4))
  assert.ok(sight(1139)>sight(1140))
  s.minutes=1139
  assert.ok(pursue(s,2))
  assert.equal(wait(s,15),-1)
  assert.equal(s.destination,null)
  assert.equal(s.minutes,1140)
  assert.ok(!visible(s,2))
  const before=structuredClone(s.realm.actors[2])
  wait(s,60)
  assert.deepEqual(s.realm.actors[2].seen,before.seen)
  assert.notEqual(s.realm.actors[2].x,before.x)
  assert.ok(!s.realm.events.some(e=>e.actor===2 || e.other===2))
  assert.deepEqual(reload(s),s)
})
test('a witnessed raid disperses its loser while an unseen one never appears in the log',()=>{
  const a=start(34)
  const band=a.realm.actors[0], cart=a.realm.actors[1]
  Object.assign(cart,{x:band.x,y:band.y})
  band.hunt=1
  const b=structuredClone(a)
  b.position={x:0,y:0}
  const observations=b.realm.actors.map(a=>a.seen)
  wait(a,1)
  wait(b,1)
  assert.equal(a.realm.events.length,1)
  const event=a.realm.events[0]
  assert.equal(event.at,481)
  assert.ok(['raid','routed'].includes(event.deed))
  const loser=event.other!
  assert.ok(a.realm.actors[loser].returnAt>481)
  assert.equal(b.realm.actors[loser].returnAt,a.realm.actors[loser].returnAt)
  assert.deepEqual(b.realm.actors[loser].seen,observations[loser])
  assert.equal(b.realm.events.length,0)
})
test('intercept a moving band, resolve in both modes, and settle once independently of contracts',()=>{
  const s=start()
  assert.throws(()=>createBattle(s,0,false,0))
  assert.ok(pursue(s,0))
  wait(s,16)
  const a=reload(s)
  assert.equal(wait(a,200),0)
  assert.ok(nearby(a,0))
  assert.equal(a.destination,null)
  assert.throws(()=>createBattle(a,2,false,0))
  const b=reload(a)
  const live=createBattle(a,0,false,0)
  while(!live.outcome) {engage(live);step(live)}
  const report=settle(a,live)!
  assert.equal(report.outcome,'Victory')
  assert.equal(report.party,0)
  assert.equal(a.realm.events.at(-1)!.deed,'Victory')
  assert.ok(!visible(a,0))
  assert.deepEqual(a.fought,[])
  assert.equal(createBattle(a,0).serial,2)
  assert.equal(settle(reload(a),live),undefined)
  assert.deepEqual(settle(b,resolve(b,0,0)),{...report,automated:true})
  assert.deepEqual(b.realm,a.realm)
  assert.equal(b.gold,134)
  wait(b,b.realm.actors[0].returnAt-b.minutes)
  assert.equal(b.realm.actors[0].returnAt,0)
})
test('retreat and defeat leave a band in play with a truce and no rewards',()=>{
  for(const id of [0,8]) {
    const s=meet(id), tier=parties[id].tier
    const b=id===0?createBattle(s,tier,false,id):resolve(s,tier,id)
    if(!id) retreat(b)
    assert.equal(settle(s,b)!.outcome,id===0?'Retreat':'Defeat')
    assert.equal(s.gold,120)
    assert.ok(visible(s,id))
    assert.equal(s.realm.actors[id].truce,s.minutes+180)
    assert.equal(canFight(reload(s),id,tier),false)
    assert.throws(()=>createBattle(s,tier,false,id))
  }
})
test('roadside exchanges require contact, stock, space and funds, with no duplicate bounties',()=>{
  const s=meet(1)
  assert.equal(exchange(start(),1),false)
  s.inventory.supplies=18
  assert.equal(exchange(s,1),false)
  s.inventory.supplies=7
  for(let i=0;i<5;i++) assert.ok(exchange(s,1))
  assert.equal(exchange(s,1),false)
  assert.equal(s.gold,94)
  assert.equal(s.inventory.supplies,12)
  const c=meet(3)
  c.gold=11
  assert.ok(!exchange(c,3))
  c.gold=12
  assert.ok(exchange(c,3))
  assert.ok(!exchange(c,3))
  assert.equal(c.roster[0].origin,'Greyspire')
  assert.equal(c.gold,0)
  assert.ok(valid(c))
  const lord=meet(2)
  settle(lord,resolve(lord,0))
  assert.ok(exchange(lord,2))
  assert.ok(!exchange(lord,2))
  assert.equal(lord.gold,142)
  assert.ok(valid(lord))
})
test('a year without player input keeps both kingdoms and all twelve parties moving',()=>{
  const s=start(71)
  for(let d=0;d<365;d++) {
    // A patrol can return to its exact starting point after several trips.
    const positions=s.realm.actors.map(a=>({x:a.x,y:a.y,trips:a.trips}))
    wait(s,1440)
    assert.ok(valid(s))
    for(const [id,a] of s.realm.actors.entries()) {
      assert.ok(distance(a,positions[id])>0 || a.trips>positions[id].trips || a.returnAt>s.minutes,parties[id].name+' on day '+d)
    }
  }
  assert.ok(s.realm.actors.every(a=>a.trips>75 && a.wins>0))
  assert.equal(s.realm.events.length,40)
  assert.ok(JSON.stringify(s).length<10000)
  assert.deepEqual(reload(s),s)
})
