export type Point = { x: number; y: number }
export const width = 1536
export const height = 1024
export const realms = {
  valen: { name: 'Valen', color: '#862d24', motto: 'Granaries of the western crown' },
  eastrill: { name: 'Eastrill', color: '#215465', motto: 'Wardens of the high passes' },
}
export type Place = Point & {
  name: string
  realm: keyof typeof realms
  type: 'Town' | 'Castle' | 'Village'
  lore: string
}

export const places: Place[] = [
  { name: 'Amberholt', realm: 'valen', type: 'Town', x: 430, y: 463,
    lore: 'Every harvest, the millers of Amberholt send the first white loaves across the river as a pledge of peace.' },
  { name: 'Kestrel Keep', realm: 'valen', type: 'Castle', x: 615, y: 295,
    lore: 'From the red watchtower, a lone rider can be spotted a league before the ford.' },
  { name: 'Thornwick', realm: 'valen', type: 'Village', x: 274, y: 273,
    lore: 'Families here gather resin from the high pines and trade it for salt at the autumn fair.' },
  { name: 'Fallowden', realm: 'valen', type: 'Village', x: 218, y: 573,
    lore: 'Cider presses creak in the orchards below the old hill road.' },
  { name: 'Sunmead', realm: 'valen', type: 'Village', x: 530, y: 721,
    lore: 'At dusk, shepherds drive their flocks back through a ring of standing stones.' },
  { name: 'Bluehaven', realm: 'eastrill', type: 'Town', x: 1120, y: 456,
    lore: 'Blue dye runs in the gutters of the cloth quarter. The guild keeps its recipe under three separate locks.' },
  { name: 'Greyspire', realm: 'eastrill', type: 'Castle', x: 889, y: 620,
    lore: 'A bell cast from old temple bronze warns the valleys whenever the river floods.' },
  { name: 'Alderfen', realm: 'eastrill', type: 'Village', x: 940, y: 260,
    lore: 'Weavers soak flax in the cold waters that descend from the northern peaks.' },
  { name: 'Highmere', realm: 'eastrill', type: 'Village', x: 1294, y: 320,
    lore: 'Mule trains gather in the square to hire guides for the eastern pass.' },
  { name: 'Bellfield', realm: 'eastrill', type: 'Village', x: 1232, y: 704,
    lore: 'Each field bears the name of the family that cleared it from the woods.' },
]
export function place(name: string) {
  return places.find(p => p.name === name)
}
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
export function onMap(p: Point) {
  return !!p && Number.isFinite(p.x) && Number.isFinite(p.y)
    && p.x >= 0 && p.y >= 0 && p.x <= width && p.y <= height
}
