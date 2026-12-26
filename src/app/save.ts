// Сохранение в localStorage. Профиль и забег лежат отдельно, у каждого своя версия.
export interface Slot<T> {
  load(): T | null
  save(value: T): void
  clear(): void
}

/** migrate получает данные старой версии и возвращает новые или null, если перенести нельзя. */
export function slot<T>(key: string, version: number, migrate?: (old: unknown, from: number) => T | null): Slot<T> {
  return {
    load() {
      try {
        const raw = localStorage.getItem(key)
        if (!raw) return null
        const box = JSON.parse(raw) as { v: number; data: unknown }
        if (box.v === version) return box.data as T
        return migrate ? migrate(box.data, box.v) : null
      } catch {
        return null
      }
    },
    save(value) {
      try {
        localStorage.setItem(key, JSON.stringify({ v: version, data: value }))
      } catch {
        // Хранилище переполнено или закрыто настройками браузера: игра продолжается без сохранения.
      }
    },
    clear() {
      try { localStorage.removeItem(key) } catch { /* см. выше */ }
    },
  }
}
