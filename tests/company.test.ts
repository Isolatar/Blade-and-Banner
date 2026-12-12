import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { migrate, read, write } from '../src/saves.ts'
import { places, distance } from '../src/world.ts'
import { advance, buy, courier, deliveryPay, hire, pace, rest, start, travel, valid } from '../src/simulation.ts'
import { available, affordable, capacity, discard, dismiss, forecast, overloaded, partyLimit, shareCake, size, wages, weight } from '../src/company.ts'

const town=places[0]
function atTown() {
  return {...start(),position:{x:town.x,y:town.y}}
}
const fixture=JSON.parse(readFileSync(new URL('./fixtures/courier-v1.json',import.meta.url),'utf8'))

test('v1 travelling courier migrates without changing the manual save or losing excess supplies',()=>{
  const original=JSON.stringify(fixture)
  const data=new Map([['blade-banner:Slot 1',original]])
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem:(k:string)=>data.get(k), setItem:(k:string,v:string)=>data.set(k,v)
  }})
  const s=read('Slot 1')!.state
  for(const key of ['minutes','gold','position','destination','speed','health','letter','deliveries']) {
    assert.deepEqual(s[key],fixture.state[key])
  }
  assert.equal(s.inventory.supplies,7)
  assert.equal(size(s),1)
  assert.equal(advance(s,50),'Bluehaven')
  courier(s)
  assert.equal(s.gold,150)
  hire(s,'rider')
  buy(s,'honey')
  rest(s)
  assert.ok(write('Slot 2',s))
  assert.equal(data.get('blade-banner:Slot 1'),original)
  assert.deepEqual(read('Slot 2')?.state,s)
  const heavy=migrate({...fixture.state,supplies:44})!
  assert.equal(heavy.inventory.supplies,44)
  assert.ok(overloaded(heavy))
  assert.equal(migrate({...fixture.state,supplies:-1}),undefined)
})

test('reject invalid roles, negative assets, stock, duplicate IDs and invalid reports',()=>{
  const s=atTown()
  hire(s,'guard',2)
  assert.ok(valid(s))
  for (const bad of [
    {gold:-1},{inventory:{supplies:1,honey:-1}},{roster:[s.roster[0],s.roster[0]]},
    {roster:[{...s.roster[0],role:'unknown'}]},{pools:{}},{report:{day:1}},
    {nextId:1},{morale:101},{version:7},{escortCutoff:99}
  ]) assert.equal(migrate({...s,...bad}),undefined)
})

test('hiring enforces presence, affordability, stock and capacity without partial charges',()=>{
  assert.equal(hire(start(),'guard'),false)
  const s=atTown()
  s.gold=23
  assert.equal(available(s,town,'guard'),1)
  assert.equal(hire(s,'guard',2),false)
  assert.equal(hire(s,'guard',-1),false)
  assert.equal(hire(s,'guard',1.5),false)
  assert.equal(s.gold,23)
  assert.ok(hire(s,'guard'))
  assert.equal(s.gold,11)
  assert.equal(hire(s,'guard'),false)
  s.gold=500
  assert.ok(hire(s,'guard',2))
  assert.equal(hire(s,'guard'),false)
  assert.equal(s.pools.Bluehaven.guard,3)
  assert.ok(hire(s,'rider'))
  assert.ok(hire(s,'ranger',2))
  s.position=places[1]
  assert.ok(hire(s,'guard',2))
  assert.equal(size(s),partyLimit)
  assert.equal(hire(s,'rider'),false)
  assert.ok(dismiss(s,2))
  assert.equal(dismiss(s,2),false)
  assert.ok(hire(s,'rider'))
  assert.equal(s.roster.at(-1)?.id,9)
  assert.ok(valid(s))
})

test('crossing midnight through rest and reload charges once and caps local recruitment',()=>{
  const s=atTown()
  hire(s,'guard',3)
  s.minutes=1439
  assert.equal(wages(s),6)
  rest(s)
  assert.equal(s.gold,78)
  assert.equal(s.inventory.supplies,3)
  assert.equal(s.morale,80)
  assert.equal(s.pools.Amberholt.guard,1)
  const copy=migrate(JSON.parse(JSON.stringify(s)))!
  rest(copy)
  assert.deepEqual(copy.report,s.report)
  assert.equal(copy.gold,78)
  advance(copy,360)
  assert.equal(copy.pools.Amberholt.guard,3)
  assert.equal(copy.pools.Thornwick.rider,0)
  assert.equal(copy.pools.Bluehaven.ranger,2)
  assert.ok(valid(copy))
})

test('forecast matches real shortages, newest deserts, solo courier can recover',()=>{
  const s=atTown()
  hire(s,'guard')
  hire(s,'rider')
  s.gold=1
  s.inventory.supplies=2
  const bill=forecast(s)
  assert.equal(bill.deserter,'rider')
  advance(s,80)
  assert.deepEqual(s.report,{...bill,day:2})
  assert.equal(s.morale,25)
  assert.equal(s.gold,0)
  assert.equal(s.inventory.supplies,0)
  assert.equal(s.roster[0].role,'guard')
  advance(s,120)
  assert.equal(size(s),1)
  assert.equal(s.morale,75)
  assert.equal(wages(s),0)
  courier(s)
  travel(s,places[5],'Bluehaven')
  assert.equal(advance(s,100),'Bluehaven')
  courier(s)
  assert.ok(buy(s))
  assert.equal(pace(s),1.5)
  assert.ok(valid(s))
})

test('capacity, purchases, honey, overload and discard respect quantities and funds',()=>{
  const s=atTown()
  assert.equal(affordable(s,'honey'),5)
  assert.ok(buy(s,'honey',5))
  assert.ok(buy(s))
  assert.equal(weight(s),capacity(s))
  assert.equal(buy(s),false)
  assert.equal(shareCake(s),false)
  assert.equal(buy(s,'supplies',-1),false)
  hire(s,'guard')
  assert.ok(shareCake(s))
  assert.equal(s.morale,85)
  assert.ok(buy(s,'supplies',6))
  assert.equal(s.gold,21)
  dismiss(s,1)
  assert.equal(pace(s),0.75)
  assert.equal(discard(s,'honey',5),false)
  assert.equal(discard(s,'honey',0),false)
  assert.ok(discard(s,'honey',2))
  assert.equal(pace(s),1.5)
})

test('escort reward requires service from pickup through delivery',()=>{
  const s=atTown()
  hire(s,'guard',2)
  courier(s)
  assert.equal(deliveryPay(s),38)
  dismiss(s,1)
  s.position=places[5]
  hire(s,'rider')
  assert.equal(deliveryPay(s),34)
  const gold=s.gold
  courier(s)
  assert.equal(s.gold,gold+34)
})

test('long and split travel agree across midnight with shortages and desertion',()=>{
  const a=atTown()
  hire(a,'guard',2)
  a.minutes=1435
  a.inventory.supplies=1
  a.gold=0
  travel(a,places[5],'Bluehaven')
  const b=structuredClone(a)
  advance(a,20)
  for(let i=0;i<600;i++) advance(b,1/30)
  assert.ok(distance(a.position,b.position)<1e-7)
  assert.deepEqual(a.roster,b.roster)
  assert.deepEqual(a.pools,b.pools)
  assert.deepEqual(a.report,b.report)
})
