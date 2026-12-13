import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { command, createBattle, direct, engage, fields, hill, marsh, members, resolve,
  retreat, step, type Battle } from '../src/battle.ts'
import { advance, courier, deliveryPay, hire, rest, start, transfer, valid } from '../src/simulation.ts'
import { promote, settle } from '../src/results.ts'
import { migrate } from '../src/saves.ts'
import { places } from '../src/world.ts'

const fixture=JSON.parse(readFileSync(new URL('./fixtures/company-v2.json',import.meta.url),'utf8'))
const veterans=()=>migrate(fixture.state)!
function play(b:Battle,n=3601) {
  for(let i=0;i<n && !b.outcome;i++) step(b)
}

test('old company migrates with all service IDs, supplies, letter, recruitment stock and escort earnings',()=>{
  const s=veterans()
  assert.equal(s.version,3)
  for(const key of ['pools','inventory','letter','escortCutoff','position','gold','speed','minutes']) {
    assert.deepEqual(s[key],fixture.state[key])
  }
  assert.deepEqual(s.roster.map(({xp,wounded,speciality,...m})=>m),fixture.state.roster)
  assert.ok(s.roster.every(m=>!m.wounded && !m.xp && !m.speciality))
  assert.equal(deliveryPay(s),52)
  assert.equal(fixture.state.version,2)
  assert.ok(!('xp' in fixture.state.roster[0]))
  assert.ok(valid(s))
})

test('manual victory, daily lock and report cannot pay twice, even after a save round trip',()=>{
  const s=start()
  const original=structuredClone(s)
  const b=createBattle(s,0)
  assert.equal(settle(s,b),undefined)
  direct(b,b.units[1])
  assert.equal(b.target,-1)
  play(b)
  assert.equal(b.outcome,'Victory')
  assert.deepEqual(s,original)
  const report=settle(s,b)!
  assert.equal(report.gold,14)
  assert.equal(s.gold,134)
  assert.equal(s.inventory.supplies,8)
  assert.equal(s.prisoners,1)
  assert.equal(transfer(s),false)
  assert.throws(()=>createBattle(s,0))
  const loaded=migrate(JSON.parse(JSON.stringify(s)))!
  assert.deepEqual(loaded,s)
  assert.equal(settle(loaded,b),undefined)
  advance(loaded,81)
  assert.equal(loaded.fought.length,0)
  assert.equal(settle(loaded,b),undefined)
  assert.equal(createBattle(loaded,0).serial,2)
  loaded.position=places[0]
  assert.ok(transfer(loaded))
  assert.equal(transfer(loaded),false)
  assert.equal(loaded.gold,142)
})

test('auto resolution uses the same agent decisions and campaign changes as live orders',()=>{
  for(let i=0;i<fields.length;i++) {
    const a=veterans(), c=veterans()
    const live=createBattle(a,i)
    command(live,'all','Charge','Line')
    engage(live)
    // Match automated nearest-target selection every tick instead of locking a single rival.
    while(!live.outcome) { engage(live); step(live) }
    const auto=resolve(c,i)
    assert.equal(auto.ticks,live.ticks)
    const r=settle(a,live)!
    const ar=settle(c,auto)!
    assert.deepEqual({...r,automated:true},ar)
    assert.ok(valid(a)&&valid(c))
    assert.equal(settle(c,auto),undefined)
  }
})

test('retreat preserves existing injuries and losses without awarding loot or XP',()=>{
  const s=veterans()
  const b=createBattle(s,1)
  b.hero.hp=47
  b.units[1].hp=10
  b.units[2].hp=0
  retreat(b)
  play(b)
  const r=settle(s,b)!
  assert.deepEqual([r.outcome,r.gold,r.food,r.experience,r.prisoners],['Retreat',0,0,0,0])
  assert.deepEqual(r.wounded,[1])
  assert.deepEqual(r.fallen,[2])
  assert.equal(s.health,47)
  assert.deepEqual(members(createBattle(s,0),'all').map(m=>m.id),[3,4])
  assert.equal(deliveryPay(s),48)
  rest(s)
  assert.equal(s.health,67)
  assert.deepEqual(members(createBattle(s,0),'all').map(m=>m.id),[1,3,4])
  assert.ok(hire(s,'guard'))
  assert.equal(s.roster.at(-1)?.id,5)
  assert.equal(deliveryPay(s),48)
})

test('real defeat removes casualties, leaves a recoverable campaign and an active courier job',()=>{
  const s=veterans()
  const r=settle(s,resolve(s,2))!
  assert.equal(r.outcome,'Defeat')
  assert.equal(s.health,10)
  assert.ok(r.wounded.length && r.fallen.length)
  assert.equal(s.letter,'Bluehaven')
  s.position=places[5]
  courier(s)
  assert.equal(s.deliveries,1)
  assert.ok(valid(s))
})

test('live movement, formations, group selection, mounted pace and autonomous ranged action',()=>{
  const b=createBattle(veterans(),1)
  const guard=members(b,'guard')[0],ranger=members(b,'ranger')[0],rider=members(b,'rider')[0]
  command(b,'guard','Move','Spread',{x:420,y:205})
  assert.equal(guard.order,'Move')
  assert.equal(ranger.order,'Follow')
  assert.equal(guard.slot.y,-36)
  command(b,'rider','Flank','Wedge')
  assert.ok(rider.flank)
  assert.equal(rider.formation,'Wedge')
  direct(b,{x:319,y:270})
  play(b,20)
  assert.ok(b.hero.x>268 && guard.x>195 && rider.x>255)
  const before=b.hero.x
  b.axis={x:-1,y:0}
  play(b,10)
  assert.ok(b.hero.x<before-10)
  assert.equal(b.destination,null)
  command(b,'ranger','Charge','Line')
  play(b,180)
  assert.ok(ranger.hits>0)
  assert.ok(ranger.stamina<100)
})

test('terrain, stamina, cohesion, flanking and group morale modify the simulation',()=>{
  function speedAt(x:number,y:number) {
    const b=createBattle(start(),0)
    Object.assign(b.hero,{x,y})
    b.axis.x=1
    step(b)
    return b.hero.x-x
  }
  assert.ok(speedAt(marsh.x,marsh.y)<speedAt(300,300))
  function hit(x:number,y:number,facing=-1,stamina=100,morale=75) {
    const b=createBattle(start(),0)
    Object.assign(b.hero,{x,y,stamina,morale})
    const enemy=b.units[1]
    Object.assign(enemy,{x:x+53,y,facing})
    step(b)
    return enemy.max-enemy.hp
  }
  const base=hit(400,260)
  assert.ok(hit(hill.x,hill.y)>base)
  assert.ok(hit(400,260,1)>base)
  assert.ok(hit(400,260,-1,10)<base)
  assert.ok(hit(400,260,-1,100,20)<base)
  const b=createBattle(veterans(),1)
  step(b)
  assert.ok(b.hero.cohesive)
})

test('two exclusive veteran branches persist, wounded recruits sit out and invalid records fail',()=>{
  const s=veterans()
  assert.equal(promote(s,1,'warden'),false)
  settle(s,resolve(s,0))
  settle(s,resolve(s,1))
  assert.ok(promote(s,1,'warden'))
  assert.ok(promote(s,2,'vanguard'))
  assert.equal(promote(s,1,'vanguard'),false)
  const copy=migrate(JSON.parse(JSON.stringify(s)))!
  const troops=members(createBattle(copy,2),'guard')
  assert.equal(troops[0].max-troops[1].max,25)
  assert.equal(troops[1].power-troops[0].power,5)
  assert.equal(migrate({...copy,prisoners:-1}),undefined)
  assert.equal(migrate({...copy,fought:[0,0]}),undefined)
  assert.equal(migrate({...copy,lastBattle:{...copy.lastBattle,outcome:'?' }}),undefined)
  copy.roster[0].xp=-1
  assert.ok(!valid(copy))
})

test('withdrawal at 23:59 does not advance travel, refresh a field or take midnight upkeep early',()=>{
  const s=veterans()
  s.minutes=1439
  const bill=s.gold
  const b=createBattle(s,0)
  play(b,15)
  retreat(b)
  settle(s,b)
  assert.equal(s.gold,bill)
  assert.equal(s.minutes,1439)
  assert.throws(()=>createBattle(s,0))
  advance(s,1/12)
  assert.equal(s.minutes,1440)
  assert.equal(s.gold,bill-11)
  assert.equal(s.fought.length,0)
  assert.equal(settle(s,b),undefined)
})
