// Сборка настоящей игры: ядро, управление, сцена, интерфейс, звук, обучение.
import { openings, school } from '../content/guide.ts'
import * as core from '../core/index.ts'
import * as profiles from '../core/profile.ts'
import type { Profile, RunState } from '../core/types.ts'
import { createDial } from '../scene/dial.ts'
import type { Stage } from '../scene/stage.ts'
import { preload } from '../ui/kit.ts'
import type { Dial, Game, Music, Performer, Ui, UiSound } from './contract.ts'
import { createGame } from './game.ts'
import { slot } from './save.ts'
import { onSettings, settings, tempo } from './settings.ts'
import { createShow } from './show.ts'
import { createTutorial } from './tutorial.ts'

// Части, которые пишут другие исполнители. Пока файла нет, игра работает без него.
const uiFile = import.meta.glob<{ createUi(root: HTMLElement, game: Game, dial: Dial): Ui }>('../ui/hud.ts')
const musicFile = import.meta.glob<{ createMusic(game: Game): Music }>('../audio/music.ts')
const SYSTEMS = openings.map((o) => o.system)

/** Циферблат, дома которого ещё едут: меню живёт без него, а место любого предмета пока неизвестно. */
function lateDial(coming: Promise<Dial>): Dial {
  let real: Dial | null = null, turned: Dial['turned'], shown = true, veiled: Parameters<Dial['veil']>[0] = new Set()
  coming.then((d) => { real = d; d.turned = (angle) => turned?.(angle); d.visible(shown); d.veil(veiled) }, () => {})
  return {
    sync: (view) => real?.sync(view), event: (e, skipped) => real?.event(e, skipped), place: (what) => real?.place(what) ?? null, shows: (uid) => real?.shows(uid) ?? false, pull: (turn) => real?.pull(turn),
    visible(on) { shown = on; real?.visible(on) },
    veil(parts) { veiled = parts; real?.veil(parts) },
    get turned() { return turned }, set turned(f) { turned = f },
  }
}

/** curtain: заставка поверх всего, пока едут дома. broken: они не приехали. */
export async function start(stage: Stage, root: HTMLElement, { curtain, broken }: { curtain(on: boolean): void; broken(e: unknown): void }) {
  const query = new URLSearchParams(location.search), parts: Performer[] = [], show = createShow(stage, () => parts)
  let ui: Ui | undefined, music: Music | undefined
  const sound = (s: UiSound) => music?.ui(s)
  /** Пауза посреди показа останавливает время сцены, а не только ввод. */
  let frozen = false
  function hush(on: boolean) { frozen = on; stage.speed = on ? 0 : tempo() }
  const host = createGame({
    core, profiles, sound, signLayouts: core.signLayouts,
    // Путь новичка переделан целиком, поэтому прогресс начинается заново. Записи первой версии лежат под старыми именами нетронутыми.
    slots: { run: slot<RunState>('kuranty.2.run', 1), profile: slot<Profile>('kuranty.2.profile', 1), round: slot<RunState>('kuranty.2.round', 1) },
    play: (log) => { music?.prepare(log, host.game.view); return show.play(log) },
    skip: () => { hush(false); show.skip() },
    still: hush,
    emit: (e) => { if ('source' in e && (e.type === 'built' || e.type === 'leveled')) lessonsHear(e.type, !!e.source && 'player' in e.source); if (e.type === 'spun') lessonsHear('spun', true); if (e.type === 'offers' && e.refreshed) lessonsHear('refreshed', true); if (e.type === 'gearAdded') lessonsHear('bought', true); show.emit(e) },
    sync: () => { for (const p of parts) p.sync(host.game.view) },
    refuse: (why) => ui?.refuse(why),
    later: (f, ms) => setTimeout(f, ms),
    slow: () => settings.speed === 1,
    seed: () => query.get('seed') ?? Math.random().toString(36).slice(2, 10),
  })
  const { game } = host
  let lessonsHear: (type: string, byPlayer: boolean) => void = () => {}

  // Меню это картинка: оно открывается сразу, дома приезжают за ним.
  // Слушает игру сцена первой, хоть и приходит позже: число ставится над домом, который она уже подняла.
  const first = new Set<Parameters<Game['on']>[0]>()
  game.on((view, change) => { for (const l of first) l(view, change) })
  const scene: Game = Object.create(game, { on: { value: (l: Parameters<Game['on']>[0]) => { first.add(l); l(game.view, 'run'); return () => { first.delete(l) } } } })
  const coming = createDial(stage, scene), dial = lateDial(coming)
  let arrived = false
  // Значки нужны только в забеге: раньше домов им качаться незачем.
  coming.then((d) => { arrived = true; d.sync(game.view); preload() }).catch(broken)
  parts.push(dial)
  // Начатый забег ждёт дома под заставкой, а не на пустом столе.
  const wait = <A extends unknown[]>(go: (...a: A) => void) => (...a: A) => { if (arrived) { go(...a); return } curtain(true); void coming.then(() => { curtain(false); go(...a) }) }
  game.newRun = wait(game.newRun)
  game.resume = wait(game.resume)
  ui = (await uiFile['../ui/hud.ts']?.())?.createUi(root, game, dial)
  if (ui) parts.push(ui)
  music = (await musicFile['../audio/music.ts']?.())?.createMusic(game)
  if (music) parts.push(music)

  onSettings(() => { if (!frozen) stage.speed = tempo() })
  if (ui) {
    const tutorial = createTutorial(host, ui, dial, sound), { guide } = tutorial
    lessonsHear = tutorial.heard
    parts.push({ sync() {}, event(e) { if (e.type === 'noon' || e.type === 'paid') tutorial.heard(e.type, false) } })
    onSettings((s) => {
      if (guide.enabled && !s.hints) { guide.skip(); host.skipLessons(SYSTEMS) }
      if (!guide.enabled && s.hints) guide.reset()
      guide.enabled = s.hints
      tutorial.veil()
    })
  }
  // Покупка колеса меняет только профиль: гул сердца башни при этом остаётся.
  game.on((view, change) => { if (change !== 'profile') music?.mood(!view.run ? 'menu' : view.playing ? 'play' : view.run.phase === 'won' || view.run.phase === 'lost' ? 'silent' : 'build') })
  addEventListener('mood', (e) => music?.mood((e as CustomEvent<'menu' | 'heart'>).detail))
  // Кнопки интерфейса говорят, каким звуком откликаться: data-sound="page".
  addEventListener('click', (e) => { const el = (e.target as Element | null)?.closest<HTMLElement>('[data-sound]'); if (el) sound(el.dataset.sound as UiSound) }, true)

  if (import.meta.env.MODE === 'work') (window as { game?: unknown }).game = { game, host, stage, dial, ui, music, settings, school }
  if (query.has('play') && game.saved === null) game.newRun({ tower: 'kitchen', hand: 'hour', guilds: ['bakers', 'ringers'] })
  else if (ui) ui.menu()
  else if (game.saved) game.resume()
  else game.newRun({ tower: 'kitchen', hand: 'hour', guilds: ['bakers', 'ringers'] })
}
