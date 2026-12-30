import { h } from './dom.ts'
import { image, kick } from './kit.ts'
import { rich, type Place } from './tip.ts'

// Обучение: короткая записка и указатель, который постукивает по предмету. Гаснут, когда игрок сделал нужное.
export interface Step {
  /** Уникальное имя: показанные шаги хранятся в профиле и второй раз не приходят. */
  id: string
  text: string
  /** Где стоит предмет. null означает «сейчас его не видно», тогда записка ждёт и пропускает вперёд другую. Вызывается каждый кадр. */
  at: () => Place | null
  /** Имя действия, после которого шаг закончен. Его сообщает игра через guide.did(). */
  until?: string
  /** Кнопка «Понятно». Без until она есть всегда. */
  button?: boolean
}

/** Столько миллисекунд записка должна провисеть, чтобы считаться прочитанной без кнопки. */
const READ = 4000
/** Перерыв между двумя записками: старая успевает погаснуть. */
const GAP = 260
/** Указатель стучит сериями: бесконечная анимация не давала бы браузеру отдыхать. */
const KNOCK = 6000

export class Guide {
  enabled = true
  /** Стопка рассказов, свежий сверху. Внутри рассказа шаги идут по очереди, а рассказы друг друга не держат. */
  private tales: Step[][] = []
  private now: Step | null = null
  /** Когда появилась нынешняя записка и до какого времени стоит перерыв. */
  private since = 0
  private quiet = 0
  private timer = 0
  private readonly bubble = h('div', { class: 'hint', role: 'status' })
  private readonly ring = h('div', { class: 'spot' })
  private readonly arrow = h('div', { class: 'pointer' }, image('icons/pointer', ''))
  private knocked = 0
  private readonly line = h('div', { class: 'hint-line' })
  private readonly seen: Set<string>
  private readonly save: (seen: string[]) => void

  /** Записок стало больше или меньше. */
  onChange: () => void = () => {}

  constructor(seen: string[], save: (seen: string[]) => void) { this.seen = new Set(seen); this.save = save }

  has(id: string) { return this.seen.has(id) }
  /** Записка уже ждёт своей очереди или стоит на экране. */
  holds(id: string) { return this.tales.some((t) => t.some((s) => s.id === id)) }
  /** Об этом игрок узнал без записки. */
  know(id: string) { this.seen.add(id); this.save([...this.seen]) }
  /** Рассказать это ещё раз. */
  renew(ids: readonly string[]) { for (const id of ids) this.seen.delete(id); this.save([...this.seen]) }
  /** Шаг стоит в рассказе не первым: до него ещё не дошла очередь. */
  waits(id: string) { return this.tales.some((t) => t.findIndex((s) => s.id === id) > 0) }

  /** Новый рассказ из одного или нескольких шагов. Уже показанные и ждущие шаги пропускаются. */
  add(...steps: Step[]) {
    if (!this.enabled) return
    const tale = steps.filter((s) => !this.seen.has(s.id) && !this.tales.some((t) => t.some((x) => x.id === s.id)))
    if (!tale.length) return
    this.tales.unshift(tale)
    this.onChange()
    if (!this.timer) this.watch()
  }
  /** Игра сообщает о действии: 'placed', 'launched'. */
  did(action: string) {
    const done: Step[] = []
    for (const tale of this.tales) {
      // Игрок пошёл дальше, не нажав «Понятно»: пояснения перед его действием уже не нужны.
      const i = tale.findIndex((s) => s.until)
      if (tale[i]?.until === action) done.push(...tale.slice(0, i + 1))
    }
    if (action === 'launched' && this.read()) done.push(this.now!)
    this.close(done)
  }
  /** Повод для этих шагов прошёл. Они не показаны, поэтому в профиль не попадают. */
  forget(old: (id: string) => boolean = () => true) { this.cut((s) => old(s.id)) }
  /** Пропустить обучение целиком. */
  skip() { this.close(this.tales.flat()) }
  reset() { this.seen.clear(); this.save([]) }

  /** Пояснение провисело достаточно, чтобы его прочли. Шаг с действием ждёт самого действия. */
  private read() { return !!this.now && !this.now.until && performance.now() - this.since > READ }
  private close(steps: readonly Step[]) {
    if (!steps.length) return
    for (const s of steps) this.seen.add(s.id)
    this.save([...this.seen])
    this.cut((s) => steps.includes(s))
  }
  private cut(gone: (s: Step) => boolean) {
    this.tales = this.tales.map((t) => t.filter((s) => !gone(s))).filter((t) => t.length)
    if (this.now && gone(this.now)) this.show(null)
    this.onChange()
  }

  /** Пока есть что рассказывать, ищем верхний рассказ, предмет которого на экране. */
  private readonly watch = () => {
    let step: Step | null = null, place: Place | null = null
    for (const [first] of this.tales) if ((place = first!.at())) { step = first!; break }
    if (step !== this.now) {
      // Предмет ушёл с экрана вслед за игроком: прочитанное пояснение второй раз не нужно.
      if (this.read() && !this.now!.at()) this.close([this.now!])
      if (this.now) this.show(null)
      else if (performance.now() > this.quiet) this.show(step)
    }
    if (this.now && place) this.put(place)
    // Невидимую записку незачем проверять каждый кадр.
    this.timer = !this.tales.length && !this.now ? 0 : this.now ? requestAnimationFrame(this.watch) : window.setTimeout(this.watch, 80)
  }
  private show(step: Step | null) {
    this.now = step
    this.since = performance.now()
    if (step) {
      this.bubble.replaceChildren(h('p', null, rich(step.text)), ...(step.until && !step.button ? [] : [h('button', { class: 'hint-ok', onclick: () => this.close([step]) }, 'Понятно')]))
      document.body.append(this.line, this.ring, this.bubble, this.arrow)
      this.knocked = 0
    } else {
      this.quiet = this.since + GAP
      this.line.classList.remove('on')
    }
    this.bubble.classList.toggle('on', !!step)
    this.ring.classList.toggle('on', !!step)
    this.arrow.classList.toggle('on', !!step)
  }
  private put(p: Place) {
    const w = p.w ?? 0, hgt = p.h ?? 0, cx = p.x + w / 2, cy = p.y + hgt / 2, bw = this.bubble.offsetWidth, bh = this.bubble.offsetHeight, a = this.arrow.offsetHeight, W = innerWidth, H = innerHeight
    /** Остриё заходит на край предмета. */
    const bite = Math.min(a * 0.35, hgt * 0.16)
    let x: number, y: number, ax = cx, ay: number, turn = 0
    // Рука уже над этим местом: указатель закрыл бы прибавку, а линия остаётся, иначе записка у края висит сама по себе.
    const tag = w ? undefined : document.querySelector('.try.on')?.getBoundingClientRect(), aimed = !!tag && Math.abs(tag.x + tag.width / 2 - p.x) < a * 2 && Math.abs(tag.y - p.y) < a * 2.5
    if (!w) {
      // Точка на циферблате: записка лежит на поле сбоку и не закрывает город, к указателю от неё идёт линия.
      const full = !!document.querySelector('.stand:not(.away)'), right = p.x > W / 2 && !full
      // Под самой полосой раундов указатель приходит сбоку: сверху он закрыл бы счёт монет.
      if (p.y - a * 1.12 < H * 0.13) { ax += (right ? 1 : -1) * (a * 0.62 + H * 0.02); ay = cy; turn = right ? 90 : -90 } else ay = p.y - a * 0.62
      x = right ? W - bw - 12 : 12; y = Math.max(H * (full ? 0.5 : 0.31), Math.min(H * (right ? 0.66 : 0.72) - bh, ay - bh / 2))
      const fx = right ? x : x + bw, fy = y + bh / 2, dx = ax - fx, dy = ay - fy
      this.line.style.transform = `translate(${fx}px, ${fy}px) rotate(${Math.atan2(dy, dx)}rad)`
      this.line.style.width = `${Math.max(0, Math.hypot(dx, dy) - a * (aimed ? 1.7 : 0.6))}px`
    } else if (hgt > H * 0.4) {
      // Створки занимают полэкрана: записка стоит слева от них и не закрывает вопрос над ними.
      ax = p.x - a / 2 + bite * 0.4; ay = cy; turn = -90
      x = Math.max(12, ax - a / 2 - bw - 4); y = cy - bh / 2
    } else {
      // Предметы нижней половины объясняем сверху, верхней снизу. В левом нижнем углу инструменты стоят в два ряда: записка поднимается выше обоих.
      const above = cy > H * 0.5, corner = above && cx < W * 0.25 ? document.querySelector('.corner.bl') : null
      ay = above ? p.y - a / 2 + bite : p.y + hgt + a / 2 - bite; turn = above ? 0 : 180
      y = above ? Math.min(ay - a / 2, corner ? corner.getBoundingClientRect().top : H) - bh - 4 : ay + a / 2 + 4
      // Предмет наверху слева, например звон: записка отходит к краю экрана, иначе ляжет на дома.
      x = Math.max(12, Math.min(W - bw - 12, !above && cx < W * 0.36 ? p.x + w - bw : cx - bw / 2))
    }
    this.arrow.classList.toggle('on', !aimed); this.line.classList.toggle('on', !w)
    this.bubble.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`
    this.arrow.style.transform = `translate(${ax.toFixed(1)}px, ${ay.toFixed(1)}px) rotate(${turn}deg)`
    Object.assign(this.ring.style, { left: `${p.x}px`, top: `${p.y}px`, width: `${w}px`, height: `${hgt}px` })
    if (performance.now() - this.knocked > KNOCK) { this.knocked = performance.now(); kick(this.arrow, 'knock') }
  }
}
