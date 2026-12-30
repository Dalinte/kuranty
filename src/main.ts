// Точка входа. Собирает игру из частей по договору src/app/contract.ts.
import type { Dial, Game, Ui } from './app/contract.ts'
import { createDial } from './scene/dial.ts'
import { Stage } from './scene/stage.ts'

const query = new URLSearchParams(location.search)
const root = document.querySelector<HTMLElement>('#ui')!

/** Пока сцены нет, интерфейс работает с заглушкой: участки стоят по кругу в середине окна. */
function flatDial(game: Game): Dial {
  const at = (ring: number, sector: number) => {
    const rings = game.view.run?.rings ?? [[]], n = rings[0]!.length || 12, a = ((sector + 0.5) / n) * Math.PI * 2, unit = Math.min(innerWidth, innerHeight) * 0.36, r = unit * (0.35 + (0.65 * (ring + 0.5)) / rings.length)
    return { x: innerWidth / 2 + Math.sin(a) * r * 1.35, y: innerHeight * 0.45 - Math.cos(a) * r * 0.8 }
  }
  return {
    sync() {}, event() {}, visible() {}, veil() {}, pull() {}, shows: () => false,
    place(what) {
      if ('cell' in what) return at(what.cell.ring, what.cell.sector)
      if ('building' in what) { const rings = game.view.run?.rings ?? []; for (const [r, ring] of rings.entries()) { const s = ring.findIndex((b) => b?.uid === what.building); if (s >= 0) return at(r, s) } return null }
      return { x: innerWidth / 2, y: innerHeight * 0.45 }
    },
  }
}

const loading = document.querySelector<HTMLElement>('#loading')!
let gone = 0
/** Заставка. Убранная не висит невидимой: её стрелка тикала бы и будила кадры. */
function curtain(on: boolean) {
  clearTimeout(gone)
  if (on) document.body.append(loading)
  loading.classList.toggle('done', !on)
  if (!on) gone = window.setTimeout(() => loading.remove(), 600)
}
/** Заставка уходит, когда стол уже нарисован: иначе он проступал бы кусками. */
async function ready() {
  await document.querySelector<HTMLImageElement>('.menu-table')?.decode().catch(() => {})
  curtain(false)
}
function broken(e: unknown) {
  console.error(e)
  curtain(true)
  loading.classList.add('broken')
  loading.querySelector('p')!.textContent = 'Часы не завелись. Обнови страницу, а если не поможет, открой игру в другом браузере.'
}

const stage = () => new Stage(document.querySelector<HTMLCanvasElement>('#scene')!, { background: '#101741', ambient: 0.5 })

if (import.meta.env.MODE === 'work' && query.has('demo')) {
  const { demoGame } = await import('./app/demo.ts')
  const game = demoGame(query.get('demo')!, query.get('choice'))
  // ?flat оставляет один интерфейс, без сцены.
  const dial = query.has('flat') ? flatDial(game) : await createDial(stage(), game)
  const parts = import.meta.glob<{ createUi(root: HTMLElement, game: Game, dial: Dial): Ui }>('./ui/hud.ts')
  const ui = (await parts['./ui/hud.ts']?.())?.createUi(root, game, dial)
  dial.sync(game.view)
  game.on((view) => ui?.sync(view))
  ;(window as { demo?: unknown }).demo = { game, dial, ui }
  await ready()
} else {
  try {
    const { start } = await import('./app/start.ts')
    await start(stage(), root, { curtain, broken })
    await ready()
  } catch (e) { broken(e) }
}
