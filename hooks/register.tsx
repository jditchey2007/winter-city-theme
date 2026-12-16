import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

// A snowy Christmas night in the city: towers, lit windows, a tree in the square, cabs below.
const { theme, problems } = makeColors({
  label: 'Winter city',
  only: 'dark',
  roles: { accent: '#e2b75a', danger: '#c8403a', success: '#4f9a6a', warning: '#d99a3a', pro: '#8f8ad0' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0e131c',
        'surface-1': '#131a25',
        'surface-2': '#18202d',
        'surface-3': '#1d2634',
        'text-primary': '#eef2f7',
        'text-secondary': '#c3ccd8',
        'text-muted': '#9aa6b6',
      },
    },
  },
})

// Seeded so the scene is the same on every load; built once when the module loads.
let seed = 7
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
const r1 = (n: number) => Math.round(n * 10) / 10

const flakes = (count: number, size: number, opacity: number) => {
  let out = ''
  for (let i = 0; i < count; i++) {
    out += `<circle cx="${r1(rnd() * 1600)}" cy="${r1(rnd() * 1000)}" r="${r1(size * (0.6 + rnd() * 0.8))}"/>`
  }
  return `<g fill="#ffffff" fill-opacity="${opacity}">${out}</g>`
}

// One tower: a rect with a grid of windows, some lit warm.
const tower = (x: number, w: number, top: number, color: string) => {
  let win = ''
  for (let y = top + 18; y < 900; y += 22) {
    for (let wx = x + 8; wx < x + w - 10; wx += 16) {
      const v = rnd()
      if (v < 0.2) win += `<rect x="${wx}" y="${y}" width="7" height="10"${v < 0.06 ? ' class="tw"' : ''}/>`
    }
  }
  return `<rect x="${x}" y="${top}" width="${w}" height="${1000 - top}" fill="${color}"/><g fill="#f3c873" fill-opacity=".75">${win}</g>`
}

const far = [[0, 120, 420], [130, 90, 360], [230, 140, 300], [380, 100, 440], [1060, 130, 330], [1200, 110, 400], [1320, 150, 280], [1480, 120, 380]]
const near = [[40, 170, 560], [220, 150, 620], [1150, 180, 540], [1340, 200, 600]]

const tree = () => {
  let lights = ''
  for (let i = 0; i < 46; i++) {
    const t = rnd()
    const y = 640 + t * 220
    const half = 18 + t * 92
    const x = 800 + (rnd() * 2 - 1) * half
    const c = ['#ffd36b', '#ff6b5a', '#8fd0ff', '#ffffff'][i % 4]
    lights += `<circle cx="${r1(x)}" cy="${r1(y)}" r="2.6" fill="${c}" class="${i % 3 === 0 ? 'tl' : ''}"/>`
  }
  return `<path d="M800 610L690 870h220Z" fill="#123222"/><path d="M800 610L728 760h144Z" fill="#17402b"/><rect x="792" y="870" width="16" height="30" fill="#2a1c12"/>${lights}<path d="M800 594l5 11h12l-10 7 4 12-11-7-11 7 4-12-10-7h12Z" fill="#ffd36b" class="st"/>`
}

const cab = `<g><rect x="0" y="-22" width="92" height="20" rx="5" fill="#e0b23a"/><path d="M18-22l12-14h30l12 14Z" fill="#d1a332"/><rect x="34" y="-34" width="10" height="9" fill="#9fb4c8" opacity=".6"/><circle cx="20" cy="-2" r="7" fill="#111"/><circle cx="74" cy="-2" r="7" fill="#111"/><rect x="88" y="-16" width="4" height="4" fill="#fff6c8"/></g>`

const SNOW_FAR = flakes(70, 1.2, 0.5)
const SNOW_MID = flakes(70, 2, 0.7)
const SNOW_NEAR = flakes(30, 3.2, 0.85)

const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
<style>
.f1{animation:fall 40s linear infinite}
.f2{animation:fall 26s linear infinite}
.f3{animation:fall 16s linear infinite}
.sway{animation:sway 9s ease-in-out infinite alternate}
.tw{animation:tw 11s ease-in-out infinite alternate}
.tl{animation:tl 4s ease-in-out infinite alternate}
.st{animation:tl 6s ease-in-out infinite alternate}
.cabr{animation:right 22s linear infinite}
.cabl{animation:left 30s linear infinite;animation-delay:-12s}
.steam{animation:steam 12s ease-in-out infinite}
@keyframes fall{from{transform:translateY(-1000px)}to{transform:translateY(0)}}
@keyframes sway{from{transform:translateX(-14px)}to{transform:translateX(14px)}}
@keyframes tw{from{opacity:1}to{opacity:.25}}
@keyframes tl{from{opacity:1}to{opacity:.45}}
@keyframes right{from{transform:translate(-160px,958px)}to{transform:translate(1760px,958px)}}
@keyframes left{from{transform:translate(1760px,985px) scale(-1,1)}to{transform:translate(-160px,985px) scale(-1,1)}}
@keyframes steam{0%{transform:translateY(0);opacity:0}30%{opacity:.35}100%{transform:translateY(-120px);opacity:0}}
</style>
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070b14"/><stop offset=".6" stop-color="#16203a"/><stop offset="1" stop-color="#3a3550"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".45"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient>
<radialGradient id="puff"><stop offset="0" stop-color="#dfe6ee" stop-opacity=".5"/><stop offset="1" stop-color="#dfe6ee" stop-opacity="0"/></radialGradient>
</defs>
<rect width="1600" height="1000" fill="url(#sky)"/>
<!-- far towers -->
${far.map(([x, w, t]) => tower(x, w, t, '#0d1322')).join('')}
<!-- a tall spire in the distance -->
<path d="M700 1000V300h30v-60h16v-70h8v-90h4v90h8v70h16v60h30v700Z" fill="#0b1020"/>
<rect x="752" y="80" width="2" height="40" fill="#e65a5a" class="tw"/>
<!-- snow, far layer -->
<g class="f1"><g class="sway">${SNOW_FAR}<g transform="translate(0 1000)">${SNOW_FAR}</g></g></g>
<!-- near towers -->
${near.map(([x, w, t]) => tower(x, w, t, '#080c16')).join('')}
<!-- the square and its tree -->
<ellipse cx="800" cy="760" rx="260" ry="200" fill="url(#glow)"/>
${tree()}
<!-- snow on the ground and street -->
<path d="M0 905c200-12 400 4 600-4s400 8 600 0 300-6 400 2V1000H0Z" fill="#c9d3df"/>
<rect y="940" width="1600" height="60" fill="#1a1f29"/>
<path d="M0 940H1600" stroke="#dfe6ee" stroke-width="3"/>
<!-- street lamps -->
<g fill="#0a0d14"><rect x="470" y="800" width="5" height="140"/><rect x="1110" y="800" width="5" height="140"/></g>
<circle cx="472" cy="798" r="46" fill="url(#glow)"/><circle cx="1112" cy="798" r="46" fill="url(#glow)"/>
<circle cx="472" cy="798" r="5" fill="#ffe3a6"/><circle cx="1112" cy="798" r="5" fill="#ffe3a6"/>
<!-- steam from the street -->
<ellipse class="steam" cx="620" cy="935" rx="40" ry="26" fill="url(#puff)"/>
<ellipse class="steam" cx="1320" cy="935" rx="36" ry="24" fill="url(#puff)" style="animation-delay:-6s"/>
<!-- cabs -->
<g class="cabr">${cab}</g>
<g class="cabl">${cab}</g>
<!-- snow, mid and near layers -->
<g class="f2"><g class="sway">${SNOW_MID}<g transform="translate(0 1000)">${SNOW_MID}</g></g></g>
<g class="f3">${SNOW_NEAR}<g transform="translate(0 1000)">${SNOW_NEAR}</g></g>
</svg>`

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'winter-city', glass: { blur: 14, tint: '#0e131c', opacity: 0.5 } },
}

const STYLE: ThemeSetArgs['style'] = {
  Heading: { fontWeight: 'semibold', color: '#f0cf85', letterSpacing: 0.5 },
  UserMessage: { backgroundColor: '#1a2230', borderColor: '#8c2f2b', borderWidth: 1, radius: 10, padding: 12, color: '#eef2f7' },
  AssistantMessage: { backgroundColor: '#131a25', radius: 8, paddingX: 14, paddingY: 10, color: '#eef2f7' },
  ToolUse: { color: '#e2b75a', backgroundColor: '#131a25', radius: 6, paddingX: 8 },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))
    if (unpainted !== undefined) $.ui.toast(unpainted)
    try {
      const set = await $.theme.set({ ...LOOK, style: STYLE })
      if (!set.isDrawn) $.ui.status(set.reason)
    } catch (error) {
      $.ui.log(String(error))
      await $.theme.set(LOOK)
    }
    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') return next(e)
    const { Svg } = $.ui.resolve(e)
    return <Svg source={SCENE} alt="Snow falling on a city at night, a lit Christmas tree in the square and cabs passing" />
  })
}
