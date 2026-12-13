import { fieldHeight, fieldWidth, hill, marsh, type Battle, type Group, type Unit } from './battle.ts'
import type { Point } from './world.ts'

const sprite={hero:0, guard:1, ranger:2, rider:3}

export function painter(canvas:HTMLCanvasElement) {
  const ctx=canvas.getContext('2d')!
  const sheet=new Image()
  let current:Battle|undefined
  let selected:Group='all'
  sheet.onload=()=>{ if(current) draw(current,selected) }
  sheet.src=import.meta.env.BASE_URL+'company.webp'
  let width=1,height=1,scale=1
  function resize() {
    const dpr=Math.min(1.25,devicePixelRatio)
    width=canvas.width=Math.round(canvas.clientWidth*dpr)
    height=canvas.height=Math.round(canvas.clientHeight*dpr)
    scale=Math.min(width/fieldWidth,height/fieldHeight)
  }
  const x=(p:Point)=>p.x*width/fieldWidth
  const y=(p:Point)=>p.y*height/fieldHeight
  const observer=new ResizeObserver(resize)
  observer.observe(canvas)
  resize()

  function zone(center:Point & {r:number},color:string,caption:string) {
    const radius=center.r
    ctx.beginPath()
    ctx.ellipse(x(center),y(center),radius*width/fieldWidth,radius*height/fieldHeight,0,0,Math.PI*2)
    ctx.fillStyle=color
    ctx.fill()
    ctx.strokeStyle='#fff2afbf'
    ctx.lineWidth=1.5*scale
    ctx.setLineDash([6*scale,4*scale])
    ctx.stroke()
    ctx.setLineDash([])
    label(caption,x(center),y(center)+(center===hill?-1:1)*(radius-14)*height/fieldHeight,14)
  }
  function label(text:string,px:number,py:number,size:number) {
    ctx.font='bold '+Math.max(12,size*scale)+'px Georgia,serif'
    ctx.textAlign='center'
    ctx.lineJoin='round'
    ctx.strokeStyle='#2c2216d9'
    ctx.lineWidth=3.5*scale
    ctx.strokeText(text,px,py)
    ctx.fillStyle='#fff1c8'
    ctx.fillText(text,px,py)
  }
  function ring(p:Point,r:number,color:string) {
    ctx.strokeStyle=color
    ctx.lineWidth=2.6*scale
    ctx.beginPath()
    ctx.ellipse(x(p),y(p)+scale*8,r*scale,r*scale*0.52,0,0,Math.PI*2)
    ctx.stroke()
  }
  function drawUnit(u:Unit,b:Battle,g:Group) {
    const ally=u.side==='company'
    const hero=u===b.hero
    const selected=ally && !hero && (g==='all'||u.kind===g)
    const color=hero?'#ffdd67':ally?'#ef5642':'#7ec4ff'
    const w=hero?70:u.kind==='rider'?66:56
    const h=w*scale
    const bob=u.moving?Math.sin((b.ticks+u.id)*0.67)*scale*2:0
    ctx.fillStyle='#23190c77'
    ctx.beginPath()
    ctx.ellipse(x(u),y(u)+10*scale,h*0.39,h*0.15,0,0,Math.PI*2)
    ctx.fill()
    if(hero || selected || b.target===u.id) ring(u,hero?33:25,b.target===u.id?'#fff':color)
    ctx.save()
    ctx.translate(x(u),y(u)+bob)
    if((u.facing<0)===ally) ctx.scale(-1,1)
    if(sheet.naturalWidth) {
      ctx.globalAlpha=u.flash>0?0.7:1
      ctx.drawImage(sheet,sprite[u.kind]*200,ally?0:200,200,200,-h/2,-h*0.78,h,h)
    } else {
      ctx.fillStyle=color
      ctx.fillRect(-h/4,-h/2,h/2,h/2)
    }
    ctx.restore()
    if(u.name && !hero) label(u.name,x(u),y(u)-h*0.81,13)
    const left=x(u)-20*scale,top=y(u)+21*scale
    ctx.fillStyle='#1d1712'
    ctx.fillRect(left-1,top-1,40*scale+2,8*scale+2)
    ctx.fillStyle=color
    ctx.fillRect(left,top,40*scale*u.hp/u.max,4*scale)
    ctx.fillStyle=u.stamina<20?'#ff7755':'#aede83'
    ctx.fillRect(left,top+5*scale,40*scale*u.stamina/100,2*scale)
    if (u.cohesive) {
      ctx.fillStyle='#fff7c6'
      ctx.fillRect(left-4*scale,top,2*scale,7*scale)
    }
  }
  function draw(b:Battle,g:Group) {
    current=b
    selected=g
    ctx.clearRect(0,0,width,height)
    zone(hill,'#fff09d44','Rise · +20%')
    zone(marsh,'#25485956','Marsh · Slow')
    for (const u of b.units) {
      if (u.hp && u.order==='Move' && (g==='all'||u.kind===g)) {
        ring({x:Math.min(961,Math.max(39,u.anchor.x+u.slot.x)),y:Math.min(490,Math.max(60,u.anchor.y+u.slot.y))},12,'#ffeca8')
      }
    }
    if(b.destination) ring(b.destination,16,'#fff3a0')
    const sorted=b.units.filter(u=>u.hp>0).sort((a,c)=>a.y-c.y)
    for(const u of sorted) drawUnit(u,b,g)
    for(const fx of b.effects) {
      const f=Math.min(1,fx.age*7)
      const dx=x(fx.to)-x(fx.from),dy=y(fx.to)-y(fx.from)
      if(f<1) {
        ctx.strokeStyle=fx.ranged?'#fff8ce':'#ffe2a1'
        ctx.lineWidth=(fx.ranged?2:5)*scale
        ctx.beginPath()
        ctx.moveTo(x(fx.from)+dx*f*0.65,y(fx.from)+dy*f*0.65)
        ctx.lineTo(x(fx.from)+dx*f,y(fx.from)+dy*f)
        ctx.stroke()
      }
      label('−'+fx.amount,x(fx.to),y(fx.to)-(42+fx.age*50)*scale,19)
    }
  }
  return {draw,dispose:()=>{sheet.onload=null;observer.disconnect()}}
}
