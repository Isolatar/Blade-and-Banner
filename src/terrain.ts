import { distance, width, height, type Point } from './world.ts'

// Axis-aligned districts on the painted map. The first match wins at crossings.
const plains = {name:'Open plains', factor:1}
const districts = [
  {name:'Willow Ford',factor:0.85,west:700,east:778,north:435,south:530},
  {name:'River Arven',factor:0.5,west:700,east:778,north:0,south:height+1},
  {name:'Crown Peaks',factor:0.55,west:0,east:width+1,north:0,south:165},
  {name:'Whitecap Range',factor:0.55,west:0,east:width+1,north:825,south:height+1},
  {name:'Thornwood',factor:0.7,west:0,east:315,north:165,south:330},
  {name:'The Greenfold',factor:0.7,west:1090,east:width+1,north:165,south:285},
  {name:'Bellfield Hills',factor:0.8,west:1170,east:width+1,north:545,south:825},
  {name:'Sable Pines',factor:0.7,west:815,east:1070,north:655,south:825},
  {name:'Orchard Downs',factor:0.8,west:0,east:400,north:600,south:825},
]
export function terrain(p:Point) {
  for(const d of districts)
    if(p.x>=d.west && p.x<d.east && p.y>=d.north && p.y<d.south) return d
  return plains
}
const vertical = [...new Set(districts.flatMap(d=>[d.west,d.east]))]
const horizontal = [...new Set(districts.flatMap(d=>[d.north,d.south]))]

// Spend a distance budget in plain-ground units. Split at every crossed boundary
// and sample inside the interval, so reversing direction has the same cost.
export function traverse(from:Point,to:Point,budget=Infinity) {
  const length=distance(from,to)
  if(!length) return {x:to.x,y:to.y,cost:0,arrived:true}
  const dx=(to.x-from.x)/length, dy=(to.y-from.y)/length
  const limit=Math.min(length,budget)
  const cuts=[limit]
  function cross(edges:number[],start:number,delta:number) {
    if(!delta) return
    for(const edge of edges) {
      const d=(edge-start)/delta
      if(d>0 && d<limit) cuts.push(d)
    }
  }
  cross(vertical,from.x,dx)
  cross(horizontal,from.y,dy)
  if(cuts.length>1) cuts.sort((a,b)=>a-b)
  const point=(d:number)=>({x:from.x+dx*d,y:from.y+dy*d})
  let cost=0, last=0
  for(const d of cuts) {
    const factor=terrain(point((d+last)/2)).factor
    const next=cost+(d-last)/factor
    if(next>budget+1e-9) return {...point(last+(budget-cost)*factor),cost:budget,arrived:false}
    cost=next
    last=d
  }
  const arrived=length<=limit+1e-9
  return {...(arrived?{x:to.x,y:to.y}:point(limit)),cost,arrived}
}
