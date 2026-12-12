import { test, expect, type Page } from '@playwright/test'

function controls(page: Page, touch: boolean) {
  return async (name: string | RegExp) => {
    const button = page.getByRole('button',{ name, exact:typeof name==='string' })
    if (touch) await button.tap()
    else await button.click()
  }
}
test.beforeEach(async ({page})=>{
  page.on('pageerror',err=>{throw err})
  page.on('response',res=>{if (res.status()>=400) throw Error(res.url())})
  await page.goto('./')
})

test('cross the Vale, earn gold, reload a manual slot and continue',async({page},info)=>{
  const select = controls(page,info.project.name==='tablet')
  await expect(page.locator('#continue')).toBeDisabled()
  await select('New Game')
  await expect(page.locator('.place')).toHaveCount(10)
  await select('4×')
  await select('Amberholt')
  await select(/^Travel here/)
  await select(/^Take letter to Bluehaven/)
  await select(/^Buy 1 supply/)
  await expect(page.locator('.balance')).toContainText('114 gold')
  await select('Rest for 8 hours')
  await select('Leave')
  await select('Game menu')
  await select('Save Game')
  await select(/^Slot 1/)
  await select('Settlement directory')
  await select(/^Bluehaven Town/)
  await select(/^Travel here/)
  await select(/^Deliver letter/)
  await expect(page.locator('.balance')).toContainText('144 gold')
  await select('Leave')
  await select('Game menu')
  await select('Load Game')
  await select(/^Slot 1/)
  await select('Load game')
  await expect(page.locator('#resources')).toContainText('114')
  await page.reload()
  await select('Continue')
  await expect(page.locator('#route')).toContainText('Amberholt')
  await select('Game menu')
  await select('Main Menu')
  await select('New Game')
  await select('Start new game')
  await expect(page.locator('#resources')).toContainText('120')
  await expect(page.locator('#route')).toContainText('The Wilds')
})

test('movement, pause, pan and zoom',async({page},info)=>{
  const touch = info.project.name==='tablet'
  const select = controls(page,touch)
  await select('New Game')
  await expect(page.locator('.place')).toHaveCount(10)
  await select('Pause time')
  const time = await page.locator('#date').textContent()
  const party = page.locator('#party')
  const x = async()=> (await party.boundingBox())!.x
  const start = await x()
  const w = page.viewportSize()!.width
  const h = page.viewportSize()!.height
  if (touch) await page.touchscreen.tap(w*.54,h*.5)
  else await page.mouse.click(w*.54,h*.5)
  await expect(page.locator('#route')).toContainText('Travelling')
  await page.waitForTimeout(250)
  expect(await x()).toBe(start)
  expect(await page.locator('#date').textContent()).toBe(time)
  if (touch) await select('Resume time')
  else await page.keyboard.press('Space')
  await expect.poll(x).toBeGreaterThan(start+3)
  await select('Pause time')
  await select('Zoom in')
  await expect.poll(x).toBeLessThan(start)
  const zoomed = await x()
  await page.mouse.move(w/2,h/2)
  await page.mouse.down()
  await page.mouse.move(w/2+60,h/2,{steps:6})
  await page.mouse.up()
  await expect.poll(x).toBeGreaterThan(zoomed+35)
  await select('Center on party')
  await expect.poll(x).toBeCloseTo(w/2-27,0)
  await select('Zoom out')
  await select('Character statistics')
  await expect(page.locator('dialog')).toContainText(/adventurer/i)
})

test('landscape sizes keep controls on screen without overlap', async({page},info)=>{
  const select = controls(page,info.project.name==='tablet')
  await select('New Game')
  await expect(page.locator('.place')).toHaveCount(10)
  for (const [width,height] of [[1180,820],[1024,690],[1366,1024],[820,620],[768,1024],[1024,768]]) {
    await page.setViewportSize({width,height})
    await expect(page.locator('canvas')).toHaveAttribute('width',String(width))
    await expect(page.locator('canvas')).toHaveAttribute('height',String(height))
    const collisions = await page.evaluate(()=>{
      const nodes = Array.from(document.querySelectorAll('header > *, footer, .zoom, #route'))
      const boxes = nodes.map(n=>n.getBoundingClientRect())
      return boxes.filter((a,i)=>a.left<0 || a.right>innerWidth || a.bottom>innerHeight ||
        boxes.some((b,j)=> j!==i && a.left<b.right && a.right>b.left && a.bottom>b.top && a.top<b.bottom))
    })
    expect(collisions).toEqual([])
  }
})

test('two-finger pinch zooms without setting a travel order',async({page},info)=>{
  test.skip(info.project.name!=='desktop','Multi-touch injection uses Chromium CDP')
  await page.locator('#new').click()
  await expect(page.locator('.place')).toHaveCount(10)
  const devtools = await page.context().newCDPSession(page)
  await devtools.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2})
  const x = async()=> (await page.locator('#party').boundingBox())!.x
  const before = await x()
  const fingers = (spread:number)=>[{x:720-spread,y:450,id:1},{x:720+spread,y:450,id:2}]
  await devtools.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:fingers(60)})
  await devtools.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:fingers(115)})
  await devtools.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  await expect.poll(x).toBeLessThan(before-40)
  await expect(page.locator('#route')).toContainText('The Wilds')
})
