// Run against a freshly built Vite preview on port 4173 in an isolated Playwright context.
import { chromium, webkit } from '@playwright/test'
import { start, hire } from '../src/simulation.ts'
import { places } from '../src/world.ts'
import { command, createBattle, engage, fields, step } from '../src/battle.ts'

function party(count) {
  const s=start()
  s.gold=500
  const choices=['guard','ranger','rider','guard','guard','ranger','rider','guard']
  for (let i=0;i<count;i++) {
    s.position=places[i<4?0:5]
    if(!hire(s,choices[i])) throw Error('Profile setup failed')
  }
  return s
}
function percentile(a,p) {
  return a.slice().sort((x,y)=>x-y)[Math.floor(p*a.length)].toFixed(3)
}
for(const [field,count] of [[0,0],[1,4],[2,8]]) {
  const s=party(count)
  const times=[]
  for(let run=0;run<30;run++) {
    const b=createBattle(s,field)
    command(b,'all','Charge','Line')
    engage(b)
    while(!b.outcome) {
      const t=performance.now()
      step(b)
      if(run>=5) times.push(performance.now()-t)
    }
  }
  console.log('Simulation',1+count+fields[field].enemies.length,'units,',times.length,
    'steps, median / 95th percentile (ms)',percentile(times,.5),percentile(times,.95))
}
for(const browserType of [chromium,webkit]) {
  const browser=await browserType.launch(browserType===webkit ? {executablePath:process.env.WEBKIT_BIN} : {})
  try {
    const page=await browser.newPage({viewport:{width:1024,height:768},hasTouch:true,isMobile:true,deviceScaleFactor:2})
    await page.goto('http://127.0.0.1:4173/Blade-and-Banner/')
    await page.evaluate(state=>localStorage.setItem('blade-banner:Slot 1',JSON.stringify({state,time:Date.now()})),party(8))
    await page.reload()
    await page.tap('#continue')
    await page.waitForSelector('.place')
    await page.tap('#battles')
    await page.getByRole('button',{name:/^Crown Hill/}).tap()
    await page.getByRole('button',{name:'Lead battle'}).tap()
    await page.getByRole('button',{name:'Charge'}).tap()
    await page.getByRole('button',{name:'Engage'}).tap()
    const intervals=await page.evaluate(async()=>{
      const ctx=document.querySelector('#battle canvas').getContext('2d')
      const clear=ctx.clearRect.bind(ctx)
      const samples=[]
      ctx.clearRect=(...args)=>{samples.push(performance.now());clear(...args)}
      document.querySelector('#halt').click()
      await new Promise(done=>setTimeout(done,4000))
      return samples.slice(1).map((t,i)=>t-samples[i])
    })
    if (!intervals.length) throw Error('No battle frames')
    console.log(browserType.name(),intervals.length,'draw intervals, median / 95th percentile (ms)',
      percentile(intervals,.5),percentile(intervals,.95))
  } finally {await browser.close()}
}
