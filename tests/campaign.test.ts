import test from 'node:test'
import assert from 'node:assert/strict'
import { advance, buy, clock, courier, day, local, rest, start, travel, valid } from '../src/simulation.ts'
import { places, distance } from '../src/world.ts'
import { latest, write, read } from '../src/saves.ts'

test('two balanced realms with unique, reachable settlements', () => {
  assert.equal(new Set(places.map(p => p.name)).size, 10)
  for (const realm of ['valen','eastrill']) {
    assert.deepEqual(places.filter(p => p.realm === realm).map(p => p.type).sort(),
      ['Castle', 'Town', 'Village', 'Village', 'Village'])
  }
  const s = start()
  for (const p of places) {
    travel(s,p,p.name)
    assert.ok(valid(s))
    assert.equal(advance(s,200),p.name)
    assert.equal(local(s),p)
    assert.equal(s.destination,null)
  }
})

test('speed and midnight rationing are independent of frame size', () => {
  const s = start()
  s.inventory.supplies = 1
  s.minutes = 1430
  s.speed = 4
  travel(s, { x: 1200, y: 504 })
  const split = structuredClone(s)
  advance(s,1)
  for(let i=0;i<60;i++) advance(split,1/60)
  assert.ok(distance(s.position,split.position) < 1e-8)
  assert.equal(s.position.x,693.5)
  assert.equal(clock(s),'00:38')
  assert.equal(day(s),2)
  assert.equal(s.inventory.supplies,0)
  travel(s,{x:-1,y:10})
  assert.equal(s.destination?.x,1200)
})

test('buy, rest and courier actions require a visit and cannot double pay', () => {
  const s = start()
  buy(s); courier(s); rest(s)
  assert.deepEqual(s,start())
  s.position = {...places[0]}
  courier(s)
  assert.equal(s.letter,'Bluehaven')
  courier(s)
  assert.equal(s.gold,120)
  s.position = {...places[5]}
  courier(s); courier(s)
  assert.equal(s.gold,150)
  assert.equal(s.deliveries,1)
  s.gold = 6
  buy(s); buy(s)
  assert.equal(s.gold,0)
  assert.equal(s.inventory.supplies,8)
  rest(s)
  assert.equal(clock(s),'16:00')
})

test('round trip, corrupt records, version mismatch and denied storage', () => {
  const data = new Map()
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem:(k:string)=>data.get(k), setItem:(k:string,v:string)=>data.set(k,v)
  }})
  const s = start()
  travel(s,places[1],places[1].name)
  assert.ok(write('Slot 1',s))
  assert.deepEqual(read('Slot 1')?.state,s)
  write('Slot 2',s)
  data.set('blade-banner:Slot 2','{bad')
  assert.equal(latest()?.slot,'Slot 1')
  assert.equal(valid({...s, version:3} as any),false)
  assert.equal(valid({...s, destination:{x:0,y:0,settlement:'Bluehaven'}}),false)
  Object.defineProperty(globalThis,'localStorage',{get(){throw new Error()}})
  assert.equal(write('Slot 1',s),false)
  assert.equal(latest(),undefined)
})
