import { h } from './dom.ts'
import { rich, type Place } from './tip.ts'

// Обучение: подсказка стоит рядом с предметом, о котором говорит, и гаснет, когда игрок сделал нужное.
export interface Step {
  /** Уникальное имя: показанные шаги хранятся в профиле и второй раз не приходят. */
  id: string
  text: string
  /** Где стоит предмет. null означает «ещё не на экране», тогда подсказка ждёт. Функция вызывается каждый кадр. */
  at: () => Place | null
  /** Имя действия, после которого шаг закончен. Его сообщает игра через guide.did(). Без него есть кнопка «Понятно». */
  until?: string
  /** Затемнить всё, кроме предмета. */
  spot?: boolean
}

export class Guide {
  enabled = true
  private queue: Step[] = []
  private now: Step | null = null
  private frame = 0
  private readonly bubble = h('div', { class: 'hint', role: 'status' })
  private readonly ring = h('div', { class: 'spot' })
  private readonly line = h('div', { class: 'hint-line' })
  private readonly seen: Set<string>
  private readonly save: (seen: string[]) => void

  constructor(seen: string[], save: (seen: string[]) => void) { this.seen = new Set(seen); this.save = save }

  /** Поставить шаги в очередь. Уже показанные пропускаются. */
  add(...steps: Step[]) {
    if (!this.enabled) return
    this.queue.push(...steps.filter((s) => !this.seen.has(s.id) && s !== this.now && !this.queue.some((q) => q.id === s.id)))
    if (!this.now) this.next()
  }
  /** Игра сообщает о действии: 'placed', 'launched'. */
  did(action: string) {
    // Игрок пошёл дальше, не нажав «Понятно»: пояснения перед его действием уже не нужны.
    // Шаг, который ждёт другого действия, так не пропускается.
    const steps = [...(this.now ? [this.now] : []), ...this.queue], i = steps.findIndex((s) => s.until)
    if (steps[i]?.until !== action) return
    for (const s of steps.slice(0, i)) this.seen.add(s.id)
    this.now = steps[i]!
    this.queue = steps.slice(i + 1)
    this.done()
  }
  has(id: string) { return this.seen.has(id) }
  get active() { return this.now?.id ?? null }
  /** Пропустить обучение целиком. */
  skip() { for (const s of [...(this.now ? [this.now] : []), ...this.queue]) this.seen.add(s.id); this.save([...this.seen]); this.queue = []; this.now = null; this.hide() }
  reset() { this.seen.clear(); this.save([]) }

  private done() {
    if (this.now) { this.seen.add(this.now.id); this.save([...this.seen]) }
    this.now = null
    this.hide()
    window.setTimeout(() => this.next(), 260)
  }
  private hide() { cancelAnimationFrame(this.frame); for (const el of [this.bubble, this.ring, this.line]) el.classList.remove('on') }
  private next() {
    if (this.now) return
    const step = (this.now = this.queue.shift() ?? null)
    if (!step) return
    this.bubble.replaceChildren(h('p', null, rich(step.text)), ...(step.until ? [] : [h('button', { class: 'hint-ok', onclick: () => this.done() }, 'Понятно')]))
    this.ring.classList.toggle('dim', !!step.spot)
    document.body.append(this.line, this.ring, this.bubble)
    const follow = () => {
      this.frame = requestAnimationFrame(follow)
      const p = step.at()
      this.bubble.classList.toggle('on', !!p)
      this.ring.classList.toggle('on', !!p)
      if (!p) { this.line.classList.remove('on'); return }
      const w = p.w ?? 0, hgt = p.h ?? 0, bw = this.bubble.offsetWidth, bh = this.bubble.offsetHeight, W = innerWidth, H = innerHeight
      let x: number, y: number
      this.line.classList.toggle('on', !w)
      if (w) {
        const gap = 26, above = p.y - bh - gap > 8
        // У левого края записка растёт к середине экрана и не закрывает соседние приборы.
        x = Math.max(12, p.x + w / 2 < W * 0.4 ? p.x : 0, Math.min(W - bw - 12, p.x + w / 2 - bw / 2)); y = above ? p.y - bh - gap : Math.min(H - bh - 12, p.y + hgt + gap)
        this.bubble.dataset.side = above ? 'top' : 'bottom'
        this.bubble.style.setProperty('--tail', `${Math.max(24, Math.min(bw - 24, p.x + w / 2 - x))}px`)
      } else {
        // Точка на циферблате: записка лежит на поле сбоку и не закрывает город, к участку от неё идёт линия.
        const full = !!document.querySelector('.stand:not(.none)'), right = p.x > W / 2 && !full
        x = right ? W - bw - 12 : 12; y = Math.max(H * (full ? 0.44 : 0.31), Math.min(H * (right ? 0.66 : 0.75) - bh, p.y - bh / 2))
        const fx = right ? x : x + bw, fy = y + bh / 2, dx = p.x - fx, dy = p.y - fy
        this.bubble.dataset.side = 'none'
        this.line.style.transform = `translate(${fx}px, ${fy}px) rotate(${Math.atan2(dy, dx)}rad)`
        this.line.style.width = `${Math.max(0, Math.hypot(dx, dy) - 12)}px`
      }
      this.bubble.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`
      Object.assign(this.ring.style, { left: `${p.x - 8}px`, top: `${p.y - 8}px`, width: `${w + 16}px`, height: `${hgt + 16}px` })
    }
    follow()
  }
}
