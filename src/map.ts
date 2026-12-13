import Phaser from 'phaser'
import { badge } from './realm-panel.ts'
import { parties, sight, visible } from './realm.ts'
import { building } from './art.ts'
import { distance, width, height, places, realms, type Place, type Point } from './world.ts'
import { hour, type Campaign } from './simulation.ts'

type Hooks = {
  tick: (seconds: number) => void
  move: (p: Point) => void
  inspect: (p: Place) => void
  contact:(id:number)=>void
  ready: () => void
  error: () => void
}

const clamp = Phaser.Math.Clamp
const midpoint = (a: Point,b: Point) => ({ x: (a.x+b.x)/2, y: (a.y+b.y)/2 })
const element = (id: string) => document.getElementById(id)!
function position(el: HTMLElement,p: Point) {
  el.style.transform = `translate3d(${p.x}px,${p.y}px,0) translate(-50%,-50%)`
}

export class Atlas extends Phaser.Scene {
  private land!: Phaser.GameObjects.Image
  private trail!: Phaser.GameObjects.Graphics
  private focus = { x: width/2, y: height/2 }
  private ratio = 1
  private dirty = true
  private follow = false
  private tracked = {x:0,y:0}
  private hooks: Hooks
  private mist!:Phaser.Textures.CanvasTexture
  private travellers:HTMLButtonElement[]=[]
  private party = element('party')
  private markers: { el: HTMLElement; point: Point }[] = []
  private state: Campaign
  private map = element('map')
  private activePointers = new Map<number,Point>()
  private dragged = false
  private down = {x:0,y:0}
  private shade = -1
  private lastMove=''
  private lastMist=''
  private lastTrail=''

  constructor(s: Campaign, hooks: Hooks) {
    super('atlas')
    this.state = s
    this.hooks = hooks
  }

  preload() {
    this.load.image('vale',import.meta.env.BASE_URL+'vale.webp')
  }

  create() {
    if (!this.textures.exists('vale')) return this.hooks.error()
    this.land = this.add.image(0,0,'vale').setOrigin(0)
    this.mist=this.textures.createCanvas('sight',1,1)!
    this.add.image(0,0,'sight').setOrigin(0)
    this.trail = this.add.graphics()
    const layer = element('markers')
    for (const [i, realm] of Object.values(realms).entries()) {
      const el = document.createElement('div')
      el.className = 'realm'
      el.textContent = realm.name
      layer.append(el)
      this.markers.push({el,point:{x:i ? 1110 : 424,y: 155}})
    }
    for(const [name,x,y] of [
      ['Willow Ford',740,535],['Crown Peaks',747,127],['Sable Pines',934,764],
      ['Thornwood',173,199],['Bellfield Hills',1360,617],['Orchard Downs',297,685],
    ] as const) {
      const el=document.createElement('div')
      el.className='geography'
      el.textContent=name
      layer.append(el)
      this.markers.push({el,point:{x,y}})
    }
    for(const [id,p] of parties.entries()) {
      const el=document.createElement('button')
      el.hidden=true
      el.className='traveller'
      el.setAttribute('aria-label',p.kind+' · '+p.name)
      el.innerHTML=badge(id)+'<b>'+p.name+'</b>'
      el.onclick=e=>{if(!this.dragged || !e.detail) this.hooks.contact(id)}
      element('travellers').append(el)
      this.travellers.push(el)
    }
    for (const p of places) {
      const el = document.createElement('button')
      el.className = 'place '+p.type
      el.style.setProperty('--realm',realms[p.realm].color)
      el.innerHTML = building(p)+'<b>'+p.name+'</b>'
      el.setAttribute('aria-label',p.name)
      el.onclick = (e) => { if (!this.dragged || !e.detail) this.hooks.inspect(p) }
      layer.append(el)
      this.markers.push({el,point:p})
    }
    this.bindGestures()
    this.scale.on('resize',()=>this.dirty=true)
    // WebKit can dispatch orientationchange before the new viewport is laid out.
    const observer = new ResizeObserver(() => this.fit())
    observer.observe(this.map)
    this.events.once('shutdown',()=>observer.disconnect())
    this.hooks.ready()
  }

  reset(s: Campaign) {
    this.state = s
    this.focus = { x: width/2, y: height/2 }
    this.follow = distance(s.position,this.focus) > 200 || !!s.destination
    this.ratio = 1
    this.dirty = true
    this.activePointers.clear()
    this.fit()
  }

  private fit() {
    const {clientWidth:w, clientHeight:h} = this.map
    if (w && h && (w!==this.scale.width || h!==this.scale.height)) this.scale.resize(w,h)
  }

  private get middle() { return {x:this.scale.width/2,y:this.scale.height/2} }
  private get zoom() {
    return Math.max(this.scale.width/width,this.scale.height/height)*this.ratio
  }
  private screen(p: Point) {
    return {x:this.middle.x+(p.x-this.focus.x)*this.zoom, y:this.middle.y+(p.y-this.focus.y)*this.zoom}
  }
  private world(p: Point) {
    return {x:this.focus.x+(p.x-this.middle.x)/this.zoom,y:this.focus.y+(p.y-this.middle.y)/this.zoom}
  }
  center() {
    this.follow = true
    this.dirty = true
  }
  pan(x: number,y: number) {
    this.follow = false
    this.focus.x -= x/this.zoom
    this.focus.y -= y/this.zoom
    this.dirty = true
  }
  magnify(factor: number, anchor = this.middle) {
    const before = this.world(anchor)
    this.ratio = clamp(this.ratio*factor,1,3.5)
    const after = this.world(anchor)
    this.pan((after.x-before.x)*this.zoom,(after.y-before.y)*this.zoom)
  }

  private bindGestures() {
    const fingers = this.activePointers
    const point = (e: PointerEvent) => ({ x:e.clientX,y:e.clientY })
    this.map.addEventListener('pointerdown',e=>{
      if(e.button !== 0) return
      if (!fingers.size) {
        this.down = point(e)
        this.dragged = false
      } else this.dragged = true
      fingers.set(e.pointerId,point(e))
      // Keep button taps native, even when the pointer crosses an SVG child.
      const target = (e.target as Element).closest('button') ?? this.map
      target.setPointerCapture(e.pointerId)
    })
    this.map.addEventListener('pointermove',e=>{
      const old = fingers.get(e.pointerId)
      if (!old) return
      const now = point(e)
      if (!this.dragged && distance(now,this.down)<7) return
      this.dragged = true
      const other = [...fingers.entries()].find(([id])=>id!==e.pointerId)?.[1]
      if (other) {
        const from = midpoint(old,other), to = midpoint(now,other)
        this.magnify(distance(now,other)/Math.max(1,distance(old,other)),from)
        this.pan(to.x-from.x,to.y-from.y)
      } else this.pan(now.x-old.x,now.y-old.y)
      fingers.set(e.pointerId,now)
    })
    this.map.addEventListener('pointercancel',e=>fingers.delete(e.pointerId))
    this.map.addEventListener('pointerup',e=>{
      if (!fingers.delete(e.pointerId) || this.dragged || (e.target as Element).closest('button')) return
      this.hooks.move(this.world(point(e)))
    })
    this.map.addEventListener('wheel',e=>{
      e.preventDefault()
      this.magnify(Math.exp(-e.deltaY*0.0015),{x:e.clientX,y:e.clientY})
    },{passive:false})
  }

  // Cache the soft sight boundary at logical resolution, even on high-DPI tablets.
  // Following Rowan usually leaves the circle fixed over the scrolling terrain.
  private shadeMap({x,y}:Point,r:number) {
    const {width,height}=this.scale
    const key=[x,y,r,width,height].join()
    if(key===this.lastMist) return false
    this.lastMist=key
    this.mist.setSize(width,height)
    const ctx=this.mist.context
    const color=ctx.createRadialGradient(x,y,0,x,y,r*1.2)
    color.addColorStop(0.76/1.2,'transparent')
    color.addColorStop(0.92/1.2,'#17263208')
    color.addColorStop(0.99/1.2,'#18273626')
    color.addColorStop(1/1.2,'#f1d79865')
    color.addColorStop(1.01/1.2,'#2930383d')
    color.addColorStop(1,'#17222c59')
    ctx.clearRect(0,0,width,height)
    ctx.fillStyle=color
    ctx.fillRect(0,0,width,height)
    this.mist.refresh()
    return true
  }

  update(_time: number, delta: number) {
    if (!this.land || element('campaign').hidden) return
    const s = this.state
    this.hooks.tick(Math.min(delta,500)/1000)
    if (this.follow && (this.dirty || distance(this.tracked,s.position)>0.001)) {
      this.tracked = {...s.position}
      this.focus = {...s.position}
      this.dirty = true
    }
    const project=this.dirty
    if (this.dirty) {
      const z = this.zoom
      const dx = this.middle.x/z, dy = this.middle.y/z
      this.focus.x = clamp(this.focus.x,dx,width-dx)
      this.focus.y = clamp(this.focus.y,dy,height-dy)
      const origin = this.screen({x:0,y:0})
      this.land.setPosition(origin.x,origin.y).setScale(z)
      for (const {el,point} of this.markers) {
        const p=this.screen(point)
        if(el.className==='geography') {
          const margin=(el.textContent?.length??0)*Math.max(5,this.scale.width*0.004)
          el.hidden=p.x<margin || p.x>this.scale.width-margin || p.y<90 || p.y>this.scale.height-90
        }
        position(el,p)
      }
      this.map.classList.toggle('detail',this.ratio > 1.45)
      this.dirty = false
    }
    if (hour(s) !== this.shade) {
      this.shade = hour(s)
      this.map.classList.toggle('night',this.shade<6 || this.shade>=19)
    }
    const from = this.screen(s.position)
    const range=sight(s.minutes)*this.zoom
    const changed=this.shadeMap(from,range)
    if(changed) position(this.party,from)
    const key=[Math.floor(s.minutes),s.position.x,s.position.y,s.destination?.party,s.battles].join()
    if(project || this.lastMove!==key) {
      this.lastMove=key
      let count=0
      this.travellers.forEach((el,id)=>{
        el.hidden=!visible(s,id)
        if(el.hidden) return
        count++
        el.classList.toggle('tracked',s.destination?.party===id)
        position(el,this.screen(s.realm.actors[id]))
      })
      const tally=element('world').querySelector('b')!
      if(tally.textContent!==String(count)) tally.textContent=String(count)
    }
    // The opaque painting covers the canvas. Retain it when only DOM seals or
    // clock text change, including the entire time spent in a modal.
    const route=s.destination?[from.x,from.y,s.destination.x,s.destination.y].join():''
    this.cameras.main.visible=project || changed || route!==this.lastTrail
    if(!this.cameras.main.visible) return
    this.lastTrail=route
    this.trail.clear()
    if (s.destination) {
      const to = this.screen(s.destination)
      const length = distance(from,to)
      for(let i=10; i<length; i+=13) {
        const x=from.x+(to.x-from.x)*i/length, y=from.y+(to.y-from.y)*i/length
        this.trail.fillStyle(0x452719).fillCircle(x,y,4).fillStyle(0xffdc80).fillCircle(x,y,2.5)
      }
      this.trail.lineStyle(4,0x762222).strokeCircle(to.x,to.y,12)
      this.trail.lineStyle(2,0xffdc80).strokeCircle(to.x,to.y,10)
    }
  }
}

export function mount(s: Campaign,hooks: Hooks) {
  const atlas = new Atlas(s,hooks)
  new Phaser.Game({
    type: Phaser.CANVAS, parent:'terrain', clearBeforeRender:false, backgroundColor:'#352d1f',
    scale: { mode:Phaser.Scale.NONE, width:'100%', height:'100%' },
    input: { mouse:false,touch:false,keyboard:false },
    audio: { noAudio:true }, fps:{limit:30,smoothStep:false}, scene: atlas,
  })
  return atlas
}
