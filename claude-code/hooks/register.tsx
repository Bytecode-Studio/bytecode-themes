import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

// Paleta da Bytecode Studio: fundo escuro, texto osso, UMA faisca ciano.
const VOID = '#07070b'
const CARVAO = '#0e0e15'
const GRAFITE = '#16161f'
const CHUMBO = '#262633'
const NEVOA = '#9a98a8'
const OSSO = '#f4f1ea'
const FAISCA = '#05f5ff'
const VIOLETA = '#8b5cff'

const { theme, problems } = makeColors({
  label: 'Bytecode Studio',
  only: 'dark',
  roles: { accent: FAISCA, danger: '#ff4d5e', success: '#4dff88', warning: '#ffb22e', pro: VIOLETA },
  dark: {
    gray: {
      anchors: {
        'surface-0': VOID,
        'surface-1': '#11111a',
        'surface-2': '#191923',
        'surface-3': '#1b1b26',
        'text-primary': OSSO,
        'text-secondary': '#cdcad6',
        'text-muted': NEVOA,
      },
    },
    git: {
      added: '#4dff88',
      removed: '#ff4d5e',
      modified: '#ffb22e',
      merged: '#a98bff',
      closed: '#ff6a9c',
      conflicting: '#ff9f1c',
      draft: '#b2b0be',
    },
  },
})

// Fundo: "Bytecode ao anoitecer". No alto, poucas estrelas. Embaixo, um horizonte em degrade de pixel
// pontilhado (dither de Bayer, como nos jogos 8 bits), violeta no alto e ciano no pe. Na frente, a
// silhueta de uma cidade de pixel com janelas que acendem e apagam ao acaso e faiscas ciano que sobem
// aos saltos. Montado uma vez, como texto. Em repouso (movimento reduzido)
// cada parte ja tem posicao e opacidade finais.
function buildScene(): string {
  let seed = 20260101
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296

    return seed / 4294967296
  }
  const W = 1600
  const H = 900
  const P = 8 // um pixel da marca

  // ---- estrelas, so no alto e bem discretas
  const stars: string[] = []

  for (let i = 0; i < 32; i += 1) {
    const x = Math.floor(rand() * (W / P)) * P
    const y = Math.floor(rand() * (380 / P)) * P
    const size = rand() < 0.2 ? 6 : 3
    const tone = rand() < 0.3 ? OSSO : NEVOA
    stars.push(`<rect class="s${(i % 3) + 1}" x="${x}" y="${y}" width="${size}" height="${size}" fill="${tone}" opacity="0.3"/>`)
  }

  // ---- dither: um padrao por nivel (1 a 16 de 16 pixels acesos numa celula 4 x 4)
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
  const LEVELS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 14, 16]
  const patterns: string[] = []

  LEVELS.forEach(level => {
    const cells: string[] = []
    BAYER.forEach((v, k) => {
      if (v < level) {
        cells.push(`<rect x="${(k % 4) * P}" y="${Math.floor(k / 4) * P}" width="${P}" height="${P}"/>`)
      }
    })
    patterns.push(`<pattern id="d${level}" width="${4 * P}" height="${4 * P}" patternUnits="userSpaceOnUse"><g fill="#fff">${cells.join('')}</g></pattern>`)
  })

  const TOP = 500
  const BAND = (H - TOP) / LEVELS.length
  const bands = LEVELS.map((level, i) => {
    const y = TOP + Math.round(i * BAND / P) * P
    const y2 = TOP + Math.round((i + 1) * BAND / P) * P

    return `<rect x="0" y="${y}" width="${W}" height="${y2 - y}" fill="url(#d${level})"/>`
  }).join('')

  // ---- cidade de pixel: telhados em degrau, uma antena aqui e ali
  let path = `M0 ${H}`
  const windows: string[] = []
  const windowCss: string[] = []
  // cor de cada janela acesa: quase todas osso ou ambar, poucas ciano (a faisca e pouca, sempre)
  const lampColor = () => {
    const r = rand()

    return r < 0.6 ? OSSO : r < 0.85 ? '#ffb22e' : FAISCA
  }
  let x = 0

  while (x < W) {
    const w = (4 + Math.floor(rand() * 9)) * P
    const h = (3 + Math.floor(rand() * 8)) * P
    const top = H - h
    const stepped = rand() < 0.4
    const antenna = rand() < 0.25
    path += `V${top}`

    if (stepped && w >= 64) {
      path += `H${x + P}V${top - P}H${x + w - P}V${top}`
    }
    if (antenna) {
      const ax = x + Math.floor(w / 2 / P) * P
      path += `H${ax}V${top - 4 * P}H${ax + 4}V${top}`
    }
    path += `H${x + w}`

    // janelas: cada uma com seu proprio ritmo, entao acendem e apagam fora de compasso
    for (let wy = top + P + 4; wy < H - P; wy += 2 * P) {
      for (let wx = x + P; wx < x + w - P; wx += 2 * P) {
        const r = rand()

        if (r < 0.2) {
          const i = windowCss.length
          const dur = 6 + Math.floor(rand() * 16)
          const delay = -Math.floor(rand() * dur)
          const kf = 1 + Math.floor(rand() * 3)
          const rest = rand() < 0.4 ? 0.75 : 0.06
          windowCss.push(`.j${i}{animation:k${kf} ${dur}s steps(1) infinite ${delay}s}`)
          windows.push(`<rect class="j${i}" x="${wx}" y="${wy}" width="6" height="6" fill="${lampColor()}" opacity="${rest}"/>`)
        } else if (r < 0.3) {
          windows.push(`<rect x="${wx}" y="${wy}" width="6" height="6" fill="${NEVOA}" opacity="0.1"/>`)
        }
      }
    }
    x += w
  }
  path += `V${H}Z`

  // ---- faiscas que sobem aos saltos, de pixel em pixel, e se apagam
  const sparks: string[] = []
  const sparkCss: string[] = []

  for (let i = 0; i < 9; i += 1) {
    const sx = Math.floor((80 + rand() * (W - 160)) / P) * P
    const sy = H - (14 + Math.floor(rand() * 10)) * P
    const dur = 9 + Math.floor(rand() * 8)
    const delay = -Math.floor(rand() * dur)
    const rise = (28 + Math.floor(rand() * 16)) * P
    sparkCss.push(`.f${i}{animation:f${i} ${dur}s steps(${rise / P}) infinite ${delay}s}`)
    sparkCss.push(`@keyframes f${i}{0%{transform:translate(0px,0px);opacity:0}10%{opacity:.9}100%{transform:translate(0px,${-rise}px);opacity:0}}`)
    sparks.push(`<rect class="f${i}" x="${sx}" y="${sy}" width="4" height="4" fill="${FAISCA}" opacity="0.5"/>`)
  }

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" shape-rendering="crispEdges">`,
    '<style>',
    '.s1{animation:tw 8s ease-in-out infinite}',
    '.s2{animation:tw 11s ease-in-out infinite 3s}',
    '.s3{animation:tw 14s ease-in-out infinite 6s}',
    '@keyframes tw{0%,100%{opacity:.12}50%{opacity:.5}}',
    '.hz{animation:hz 10s ease-in-out infinite}',
    '@keyframes hz{0%,100%{opacity:.42}50%{opacity:.62}}',
    // tres jeitos de uma janela viver: acende e fica, pisca curto, ou alguem liga e desliga a luz
    '@keyframes k1{0%{opacity:.06}35%{opacity:.75}80%{opacity:.06}}',
    '@keyframes k2{0%{opacity:.75}20%{opacity:.06}}',
    '@keyframes k3{0%{opacity:.06}55%{opacity:.8}62%{opacity:.06}66%{opacity:.8}90%{opacity:.06}}',
    windowCss.join(''),
    sparkCss.join(''),
    '</style>',
    '<defs>',
    patterns.join(''),
    `<mask id="dither" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}">${bands}</mask>`,
    '<linearGradient id="ceu" x1="0" y1="0" x2="0" y2="1">',
    `<stop offset="0" stop-color="${VOID}"/>`,
    `<stop offset="1" stop-color="${CARVAO}"/>`,
    '</linearGradient>',
    `<linearGradient id="brilho" gradientUnits="userSpaceOnUse" x1="0" y1="${TOP}" x2="0" y2="${H}">`,
    `<stop offset="0" stop-color="${VIOLETA}" stop-opacity="0"/>`,
    `<stop offset="0.45" stop-color="${VIOLETA}"/>`,
    `<stop offset="1" stop-color="${FAISCA}"/>`,
    '</linearGradient>',
    '</defs>',
    `<rect width="${W}" height="${H}" fill="url(#ceu)"/>`,
    stars.join(''),
    `<g mask="url(#dither)">`,
    `<rect class="hz" x="0" y="${TOP}" width="${W}" height="${H - TOP}" fill="url(#brilho)" opacity="0.5"/>`,
    '</g>',
    sparks.join(''),
    `<path d="${path}" fill="${VOID}"/>`,
    windows.join(''),
    '</svg>',
  ].join('')
}

const SCENE = buildScene()

// Canto em degrau de pixel (o "cartucho"), com a faisca no pe do balao do usuario.
const STEP_BOX = 'M0 8H4V4H8V0H88V4H92V8H96V88H92V92H88V96H8V92H4V88H0Z'

const LOOK: ThemeSetArgs = {
  colors: theme,
  // vidro fosco escuro: os paineis (inclusive a faixa do campo de texto) deixam o fundo aparecer
  backdrop: { scene: 'bytecode', glass: { blur: 14, tint: VOID, opacity: 0.55 } },
  style: {
    Text: { color: OSSO },
    Heading: { fontFamily: ['mono'], fontWeight: 'bold', color: OSSO },
    UserMessage: {
      color: OSSO,
      backgroundColor: GRAFITE,
      padding: 14,
      fill: {
        vector: {
          viewBox: 96,
          slice: 12,
          paths: [
            { d: STEP_BOX, color: GRAFITE },
            { d: 'M8 88H16V92H8Z', color: FAISCA },
          ],
        },
      },
    },
    AssistantMessage: {
      color: OSSO,
      backgroundColor: CARVAO,
      radius: 0,
      borderColor: CHUMBO,
      borderWidth: 1,
      padding: 14,
    },
    ToolUse: { color: NEVOA, fontFamily: ['mono'], backgroundColor: CARVAO, radius: 0, paddingX: 8 },
  },
}

export const register: Register = on => {
  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Cidade de pixel ao anoitecer, com horizonte em degrade pontilhado e faiscas ciano subindo" isInteractive />
  })

  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }

    try {
      const set = await $.theme.set(LOOK)

      if (!set.isDrawn) {
        $.ui.status(set.reason)
      }
    } catch (error) {
      // Build sem `style` ou valor fora da faixa: aplica so cores e fundo.
      $.ui.log(String(error))
      await $.theme.set({ colors: theme, backdrop: LOOK.backdrop })
    }

    return next(e)
  })
}
