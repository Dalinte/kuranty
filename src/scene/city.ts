import * as THREE from 'three'
import type { Building, Cell, RunState } from '../core/types.ts'
import { plots } from './ground.ts'
import { angleOf, cellKey, fitOf, polar, radiusOf, type Layout } from './layout.ts'
import type { Models } from './models.ts'

/** Здание на циферблате. root стоит на участке, body прыгает и сжимается, не трогая место. */
export interface House { uid: number; id: string; level: number; growth: number; ring: number; sector: number; root: THREE.Group; body: THREE.Group; height: number }

/** Кольца и дома на них. offset: на сколько кольцо сейчас повёрнуто глазами относительно своих участков. */
export class City {
  readonly root = new THREE.Group()
  readonly rings: { group: THREE.Group; offset: number; lift: number }[] = []
  readonly houses = new Map<number, House>()
  readonly l: Layout
  private readonly models: Models
  private readonly box = new THREE.Box3()

  constructor(l: Layout, models: Models) {
    this.l = l; this.models = models
    for (let r = 0; r < l.rings; r++) { const group = new THREE.Group(); group.add(plots(l, r)); this.root.add(group); this.rings.push({ group, offset: 0, lift: 0 }) }
  }

  /** Привести дома к состоянию без движения. */
  sync(run: RunState) {
    const seen = new Set<number>()
    run.rings.forEach((ring, r) => ring.forEach((b, s) => { if (b) { seen.add(b.uid); this.put(b, { ring: r, sector: s }) } }))
    for (const uid of [...this.houses.keys()]) if (!seen.has(uid)) this.remove(uid)
    this.rings.forEach((_, r) => this.turn(r, 0))
  }

  put(b: Building, at: Cell): House {
    let h = this.houses.get(b.uid)
    if (!h || h.id !== b.id) {
      if (h) this.remove(b.uid)
      const root = new THREE.Group(), body = new THREE.Group(), model = this.models.make(b.id)
      body.add(model); root.add(body)
      h = { uid: b.uid, id: b.id, level: 0, growth: 0, ring: -1, sector: -1, root, body, height: this.box.setFromObject(model).max.y }
      this.houses.set(b.uid, h)
    }
    h.level = b.level; h.growth = b.growth
    this.place(h, at)
    h.root.visible = !b.hidden
    return h
  }
  place(h: House, at: Cell) {
    if (h.ring !== at.ring) this.rings[at.ring]!.group.add(h.root)
    h.ring = at.ring; h.sector = at.sector
    const p = polar(radiusOf(this.l, at.ring), angleOf(this.l, at.sector))
    h.root.position.set(p.x, 0.06, p.z)
    h.root.scale.setScalar(fitOf(this.l, at.ring) * (0.94 + h.level * 0.06))
    h.root.rotation.y = this.rings[at.ring]!.offset
  }
  remove(uid: number) { const h = this.houses.get(uid); if (h) { h.root.removeFromParent(); this.houses.delete(uid) } }

  /** Повернуть кольцо глазами. Дома при этом всё время смотрят на игрока. */
  turn(ring: number, offset: number) {
    const r = this.rings[ring]!
    r.offset = offset
    r.group.rotation.y = -offset
    for (const h of this.houses.values()) if (h.ring === ring) h.root.rotation.y = offset
  }
  /** Кольцо сдвинулось на сектор по правилам: участки другие, глазами всё на месте. */
  shift(ring: number, by: number) {
    const n = this.l.sectors, r = this.rings[ring]!
    for (const h of this.houses.values()) if (h.ring === ring) this.place(h, { ring, sector: (h.sector + by + n) % n })
    this.turn(ring, r.offset - by * this.l.step)
  }
  at(c: Cell | null): House | undefined { if (!c) return undefined; for (const h of this.houses.values()) if (h.ring === c.ring && h.sector === c.sector) return h; return undefined }
  /** Точка участка в сцене с учётом поворота кольца. */
  point(c: Cell, y = 0.06, out = new THREE.Vector3()) {
    const p = polar(radiusOf(this.l, c.ring), angleOf(this.l, c.sector) + (this.rings[c.ring]?.offset ?? 0))
    return out.set(p.x, y + (this.rings[c.ring]?.lift ?? 0), p.z)
  }
}
export { cellKey }
