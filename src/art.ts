import { realms, type Place } from './world.ts'

const paths = {
  crown: 'M3 7l4 4 5-7 5 7 4-4-2 11H5zM5 15h14M6 21h12',
  outlaw: 'M2 17L6 6l6-4 6 4 4 11-6 4H8ZM5 15l2-5 5-2 5 2 2 5-7 5ZM9 13l1 1m5-1-1 1',
  cart: 'M2 15h20l-2-8-4-3H8L4 7ZM9 4L7 15m8-11 2 11M6 16a2.6 2.6 0 1 0 .01 0M18 16a2.6 2.6 0 1 0 .01 0',
  eye: 'M1 12Q12-3 23 12 12 27 1 12ZM12 8a4 4 0 1 0 .01 0',
  company: 'M8 4a4 4 0 1 0 .01 0M1 21v-2a7 6 0 0 1 14 0v2zM16 4a4 4 0 0 1 0 8M17 14q6 0 6 7h-5',
  guard: 'M12 2q4 3 9 3v6q0 6-9 11-9-5-9-11V5q5 0 9-3zM12 3v18M4 10h16',
  leaf: 'M4 20Q-1 4 21 3q0 19-17 17zM2 22L16 8M8 16V9m2 5h6',
  horse: 'M3 21h16l-3-3q-2-3-1-6l4 2 3-3-5-7V2l-4 2C6 4 3 11 3 21ZM16 8h.5M9 10q-3 4-3 8',
  honey: 'M5 4V2h14v2M6 6h12l3 4v8l-3 4H6l-3-4v-8zM3 10h18M12 12l3 3-1 3h-4l-1-3z',
  compass: 'M12 2v4m0 12v4M2 12h4m12 0h4M9 15l1-5 5-1-1 5z M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0',
  atlas: 'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17m6-14v17',
  menu: 'M3 5h18M3 12h18M3 19h18',
  gold: 'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 6l4 6-4 6-4-6z',
  food: 'M5 21L18 5M9 16Q2 16 4 9q5 2 5 7zm4-5Q6 11 9 4q4 3 4 7zm2-2q-2-6 5-7 0 6-5 7zm-2 3q4-4 9-1-4 6-9 1zm-4 5q4-4 9-1-4 6-9 1z',
  heart: 'M12 21L3 12C-2 4 7 0 12 6c5-6 14-2 9 6z',
  pause: 'M7 5h3v14H7zm7 0h3v14h-3z',
  play: 'M6 4l13 8-13 8Z',
  sun: 'M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
  moon: 'M18 16A10 10 0 0 1 8 3a10 10 0 1 0 13 13z',
  banner: 'M5 22V2m0 2c6-5 9 5 16 0l-2 5 2 5c-7 5-10-5-16 0',
  mail: 'M2 5h20v14H2zM2 5l10 9L22 5',
}
export function icon(key: keyof typeof paths) {
  return `<svg aria-hidden="true" class="icon ${key}" viewBox="0 0 24 24"><path d="${paths[key]}"/></svg>`
}

// Small illuminated buildings. Roof and pennant colors identify allegiance.
export function building(p: Place) {
  const roof = realms[p.realm].color
  function tower(x: number,y: number,h: number,fort = false) {
    return `<g transform="translate(${x} ${y})">
      <path fill="#fae7b5" d="M-8 0v-${h}h16V0z"/>
      <path stroke="none" fill="#aa895c" d="M2 -1v-${h-2}h5v${h-2}z"/>
      <path fill="#352b23" d="M-3 0v-5q3-5 6 0v5"/>
      <g transform="translate(0 -${h})">
        <path fill="#43332a" d="M-4 4h1v3h-1zm7 0h1v3H3z"/>
        ${fort ? '<path fill="#e9d8ae" d="M-10 1v-7h4v3h4v-3h4v3h4v-3h4v7z"/>' :
          `<path fill="${roof}" d="M-11 1L0 -13 11 1z"/><path stroke="#f4c580" stroke-width="1" d="M-8 0L0-11"/>`}
      </g></g>`
  }
  const village = p.type === 'Village'
  return `<svg viewBox="-48 -80 96 90" aria-hidden="true" class="building" stroke="#39241b" stroke-width="1.7" stroke-linejoin="round">
    <ellipse cy="0" rx="${village?25:43}" ry="7" fill="#382714" opacity=".4"/>
    ${village ? tower(-9,-2,17)+tower(8,1,13) :
      `<path stroke-width="2" d="M0-36V-77"/><path d="M0-76q10-5 24 0l-5 5 5 6q-11-5-24 0Z" fill="${roof}" stroke="#f4cf80"/>
      ${tower(0,-12,37,p.type==='Castle')}
      ${p.type==='Town' ? tower(-33,-3,17)+tower(32,-4,17) : ''}
      <path fill="#c7a67b" d="M-23-19H23V0H-23Z"/>
      ${tower(-20,0,30,p.type==='Castle') + tower(20,0,30,p.type==='Castle') + tower(0,3,18,true)}`}
    </svg>`
}
