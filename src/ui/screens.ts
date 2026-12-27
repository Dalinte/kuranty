import { hideTip } from './tip.ts'

// Экраны лежат стопкой: сверху открытый, под ним игра. Esc закрывает верхний, фокус возвращается туда, откуда пришли.
interface Entry { el: HTMLElement; back: Element | null; closable: boolean; onClose?: () => void; enter?: () => void; born: number }

export class Screens {
  private readonly stack: Entry[] = []
  private readonly root: HTMLElement
  /** Что делать по Esc, когда закрывать нечего: обычно пауза. */
  onEscape: () => void = () => {}
  /** Экранов стало больше или меньше. */
  onChange: () => void = () => {}

  constructor(root: HTMLElement) {
    this.root = root
    addEventListener('keydown', (e) => {
      const top = this.stack.at(-1)
      if (!top?.enter || (e.code !== 'Space' && e.code !== 'Enter')) return
      e.preventDefault(); e.stopImmediatePropagation()
      // Пробел, которым пропускали показ, не должен закрыть экран непрочитанным.
      if (!e.repeat && performance.now() - top.born > 500) top.enter()
    }, true)
    addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return
      const top = this.stack.at(-1)
      if (top?.closable) this.close()
      else this.onEscape()
    })
  }
  get open() { return this.stack.length > 0 }
  get top() { return this.stack.at(-1)?.el ?? null }

  /** enter: главная кнопка экрана, её нажимают и пробелом. */
  show(el: HTMLElement, o: { closable?: boolean; onClose?: () => void; enter?: () => void } = {}) {
    hideTip()
    this.stack.at(-1)?.el.setAttribute('inert', '')
    this.stack.push({ el, back: document.activeElement, closable: o.closable ?? true, onClose: o.onClose, enter: o.enter, born: performance.now() })
    this.onChange()
    el.classList.add('screen')
    el.setAttribute('role', 'dialog')
    this.root.append(el)
    requestAnimationFrame(() => el.classList.add('on'))
    // Фокус берёт сам экран: первая кнопка не выглядит выбранной, а Tab ведёт к ней.
    el.tabIndex = -1
    ;(el.querySelector<HTMLElement>('[autofocus]') ?? el).focus({ preventScroll: true })
    return el
  }
  /** Закрыть всё: пауза или справочник, открытые во время показа, не должны остаться под следующим экраном. */
  clear() { while (this.open) this.close() }
  close(el?: HTMLElement) {
    const i = el ? this.stack.findIndex((s) => s.el === el) : this.stack.length - 1
    if (i < 0) return
    hideTip()
    const [entry] = this.stack.splice(i, 1)
    this.onChange()
    entry!.el.classList.remove('on')
    entry!.el.setAttribute('inert', '')
    window.setTimeout(() => entry!.el.remove(), 260)
    this.stack.at(-1)?.el.removeAttribute('inert')
    if (entry!.back instanceof HTMLElement) entry!.back.focus({ preventScroll: true })
    entry!.onClose?.()
  }
}
