import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { advance, bounty, courier, deliveryPay, exchange, hire, pace, rest, roadsidePrice, start, travel, valid } from '../src/simulation.ts'
import { battleTraits, discover, enlist, equip, free, learn, level, newcomer, purchase, rank,
  serving, total, train, unclaimed, value } from '../src/hero.ts'
import { createBattle, engage, resolve, retreat, step } from '../src/battle.ts'
import { dismiss, midnight, size, wages } from '../src/company.ts'
import { settle } from '../src/results.ts'
import { migrate } from '../src/saves.ts'
import { places } from '../src/world.ts'

const legacy=JSON.parse(readFileSync(new URL('./fixtures/roads-v4.json',import.meta.url),'utf8')).state
const reload=(s:ReturnType<typeof start>)=>migrate(JSON.parse(JSON.stringify(s)))!

test('v4 preserves all campaign fields, active pursuit and history without paying backdated rewards',()=>{
  const old=structuredClone(legacy)
  const s=migrate(old)!
  const {version,hero,...kept}=s
  assert.equal(version,5)
  assert.deepEqual(hero,newcomer())
  assert.deepEqual({...kept,version:4},legacy)
  assert.deepEqual(old,legacy)
  const b=reload(s)
  assert.equal(advance(s,60),1)
  assert.equal(advance(b,60),1)
  assert.deepEqual(s,b)
  assert.equal(total(s.hero),0)
  assert.equal(s.lastBattle?.heroXP,undefined)
})

test('origins, permanent point spending, skill ranks and level limits',()=>{
  for(const text of ['','-',' Rowan','A>'.repeat(2),'a'.repeat(19)]) assert.throws(()=>newcomer(text))
  assert.throws(()=>newcomer('Kara','constructor' as never))
  const h=newcomer('Élin O’Hael')
  assert.equal(free(h),2)
  assert.ok(train(h,'might') && train(h,'stride'))
  assert.ok(!train(h,'voice'))
  assert.equal(battleTraits(h).power,2)
  assert.equal(free(newcomer('Min','watch')),0)
  assert.equal(value(newcomer('Min','watch'),'might'),2)
  assert.equal(pace(start(1,newcomer('Min','guide'))),1.5*1.1)
  assert.equal(deliveryPay(start(1,newcomer('Min','clerk'))),36)
  for(const place of places) discover(h,place.name)
  assert.equal(rank(h,'lore'),3)
  h.xp.trade=999
  assert.equal(level(h),14)
  for(const stat of ['might','stride','voice'] as const) {
    while(train(h,stat)) assert.ok(value(h,stat)<=5)
    assert.equal(value(h,stat),5)
  }
  assert.equal(free(h),0)
  assert.ok(valid(start(1,h)))
})

test('new destinations grant XP once and the selected perk measurably changes travel',()=>{
  const s=start()
  const visit=(i:number)=>{
    travel(s,places[i],places[i].name)
    assert.equal(advance(s,120),places[i].name)
  }
  visit(0)
  assert.ok(!learn(s.hero,'trail'))
  visit(1)
  visit(0)
  assert.equal(s.hero.xp.lore,4)
  assert.ok(unclaimed(s.hero))
  const other=reload(s)
  assert.ok(learn(s.hero,'trail'))
  assert.ok(!learn(s.hero,'healer') && !unclaimed(s.hero))
  for(const game of [s,other]) {
    travel(game,places[5],places[5].name)
    advance(game,2)
  }
  assert.ok(s.position.x>other.position.x)
  assert.deepEqual(reload(s),s)
})

test('purchases enforce access, funds, ownership and slots, with no duplicate bonuses after changing gear',()=>{
  const s=start()
  const h=s.hero
  assert.ok(!purchase(s,'boots') && !equip(h,'feet','boots'))
  s.position=places[0]
  s.gold=50
  assert.ok(!purchase(s,'mail') && !purchase(s,'invalid' as never))
  assert.ok(purchase(s,'boots') && purchase(s,'greaves'))
  assert.equal(s.gold,0)
  assert.ok(!equip(h,'charm','boots'))
  assert.ok(equip(h,'feet','boots'))
  assert.ok(!equip(h,'feet','boots'))
  assert.equal(pace(s),1.5*1.1)
  assert.ok(equip(h,'feet','greaves'))
  assert.equal(pace(s),1.5)
  assert.equal(createBattle(reload(s),0).hero.quickness,15)
  assert.ok(equip(h,'feet',null))
  assert.equal(createBattle(s,0).hero.quickness,0)
  s.gold=99
  assert.ok(!purchase(s,'boots'))
  assert.equal(s.gold,99)
})

test('gear and Valor protection reduce damage in both modes, while rewards settle once',()=>{
  for(const auto of [false,true]) {
    const run=(stage:number)=>{
      const s=start()
      s.position=places[0]
      if(stage>=1) assert.ok(purchase(s,'coat') && equip(s.hero,'outfit','coat'))
      if(stage===2) {
        s.hero.xp.valor=4
        assert.ok(learn(s.hero,'resolve'))
      }
      const b=auto?resolve(s,0):createBattle(s,0)
      if(!auto) {engage(b);while(!b.outcome) step(b)}
      assert.equal(b.outcome,'Victory')
      assert.equal(settle(s,b)?.heroXP,4)
      const loaded=reload(s)
      assert.equal(settle(loaded,b),undefined)
      assert.equal(loaded.hero.xp.valor,stage===2?8:4)
      assert.equal(loaded.hero.fame,2)
      return loaded.health
    }
    const normal=run(0),coat=run(1),perk=run(2)
    assert.ok(normal<coat && coat<perk)
  }
  const s=start()
  const b=createBattle(s,0)
  retreat(b)
  settle(s,b)
  assert.deepEqual(s.hero,newcomer())
})

test('companions earn bonds only in shared victories and escort trips and stay gone after dismissal',()=>{
  const s=start()
  assert.ok(!enlist(s,'linn'))
  s.position=places[1]
  assert.ok(!enlist(s,'tor'))
  s.position=places[0]
  assert.ok(enlist(s,'linn'))
  assert.ok(!enlist(s,'linn'))
  assert.equal(s.gold,96)
  assert.equal(wages(s),3)
  assert.equal(pace(s),1.5*1.05)
  const before=createBattle(s,0).units[1]
  assert.equal(before.name,'Linn')
  assert.equal(settle(s,resolve(s,0))?.outcome,'Victory')
  assert.equal(s.hero.companions.linn?.bond,1)
  assert.ok(learn(s.hero,'captain'))
  assert.equal(createBattle(reload(s),1).units[1].power,before.power+3)
  courier(s)
  s.position=places[5]
  const pay=deliveryPay(s)
  assert.ok(enlist(s,'sella'))
  assert.equal(deliveryPay(s),pay)
  courier(s)
  assert.equal(s.hero.companions.sella?.bond,0)
  assert.equal(s.hero.companions.linn?.bond,2)
  assert.equal(deliveryPay(s),30+6+8+5)
  assert.ok(dismiss(s,before.id))
  assert.equal(pace(s),1.5)
  s.position=places[0]
  assert.ok(!enlist(reload(s),'linn'))
  assert.ok(!serving(s,'linn'))
})

test('recruit checks, healing, morale, wound exclusion and companion loss',()=>{
  const s=start()
  s.position=places[1]
  s.hero.fame=1
  s.gold=17
  assert.ok(!enlist(s,'tor'))
  s.gold++
  assert.ok(enlist(s,'tor'))
  s.health=10
  s.roster[0].wounded=true
  settle(s,resolve(s,0))
  assert.equal(s.hero.companions.tor?.bond,0)
  s.hero.xp.lore=4
  assert.ok(learn(s.hero,'healer'))
  const hp=s.health
  rest(s)
  assert.equal(s.health,hp+50)
  s.gold=s.inventory.supplies=0
  s.morale=50
  midnight(s,1)
  assert.ok(!serving(s,'tor'))
  s.gold=500
  assert.ok(!enlist(reload(s),'tor'))
  for(const i of [0,5]) {
    s.position=places[i]
    assert.ok(hire(s,'guard',3) && hire(s,'rider'))
  }
  assert.equal(size(s),9)
  s.position=places[0]
  assert.ok(!enlist(s,'linn'))
  assert.ok(valid(s))
})

test('town trust, roadside goodwill and commerce perks survive reload with correct prices',()=>{
  const s=start(5,newcomer('Bear','clerk'))
  s.position=places[0]
  assert.ok(purchase(s,'seal') && equip(s.hero,'charm','seal'))
  courier(s)
  s.position=places[5]
  assert.equal(deliveryPay(s),42)
  courier(s)
  assert.equal(s.hero.fame,1)
  assert.equal(s.hero.trust.Bluehaven,1)
  const alt=reload(s)
  assert.ok(learn(alt.hero,'keeper'))
  assert.equal(bounty(alt),12)
  assert.ok(learn(s.hero,'envoy'))
  s.position=places[0]
  s.deliveries=5
  courier(s)
  assert.equal(deliveryPay(s),54)
  s.position={...s.realm.actors[1]}
  for(const cost of [6,6,5,5,4]) {
    assert.equal(roadsidePrice(s,1),cost)
    assert.ok(exchange(s,1))
  }
  assert.ok(!exchange(s,1))
  assert.equal(s.hero.xp.trade,5)
  assert.equal(s.hero.relations[1],5)
  assert.equal(roadsidePrice(reload(s),1),4)
  assert.deepEqual(reload(s),s)
})

test('reject malformed progress, unsafe text, impossible perks and invalid equipment or companion IDs',()=>{
  const s=start()
  const h=s.hero
  for(const patch of [
    {name:'<svg/onload=x>'},{origin:'toString'},{fame:-1},{points:{...h.points,stride:3}},
    {xp:{...h.xp,lore:0.1}},{perks:['captain']},{xp:{...h.xp,valor:4},perks:['resolve','captain']},
    {owned:['boots','boots']},{owned:['fake']},{wear:{...h.wear,feet:'boots'}},
    {owned:['coat'],wear:{...h.wear,feet:'coat'}},{wear:{...h.wear,extra:null}},
    {companions:{tor:{id:1,bond:0}}},{relations:{0:4}},{trust:{Unknown:2}},{visits:['Amberholt','Amberholt']},
  ]) assert.equal(migrate({...s,hero:{...h,...patch}}),undefined,JSON.stringify(patch))
  assert.equal(migrate({...s,version:6}),undefined)
})
