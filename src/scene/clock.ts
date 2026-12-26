import * as THREE from 'three'
import { brass, lathe, noise, painted, roll } from './ground.ts'

// Корпус часов и всё вокруг: латунь, стеклянный борт с шестернями, красное дерево, бархат и огоньки мастерской.
const TAU = Math.PI * 2
/** Борт это конус: сверху узкий, книзу шире, поэтому стекло видно и сбоку, и спереди. */
const TOP = { r: 6.05, y: -0.24 }, LOW = { r: 7, y: -1.5 }, FLOOR = -2.25
const slant = Math.hypot(LOW.r - TOP.r, LOW.y - TOP.y), lean = Math.atan2(LOW.r - TOP.r, TOP.y - LOW.y)

/** За стеклом латунь тусклее, чем на ободе. */
const worn = new THREE.MeshStandardMaterial({ color: '#a87a30', metalness: 0.85, roughness: 0.5 })

/** Зубчатое колесо: зубья трапецией, спицы и ступица. */
function gearShape(teeth: number, radius: number, spokes: number): THREE.BufferGeometry {
  const s = new THREE.Shape(), high = (radius * 4.4) / teeth, step = TAU / teeth
  for (let i = 0; i < teeth; i++) for (const [k, r] of [[0.06, 0], [0.2, 1], [0.44, 1], [0.58, 0]] as const) { const a = (i + k) * step, d = radius - high / 2 + r * high; if (!i && !r && k < 0.1) s.moveTo(Math.cos(a) * d, Math.sin(a) * d); else s.lineTo(Math.cos(a) * d, Math.sin(a) * d) }
  s.closePath()
  const r0 = radius * 0.24, r1 = radius * 0.74, gap = 0.2
  for (let i = 0; i < spokes; i++) {
    const a0 = (i / spokes) * TAU + gap, a1 = ((i + 1) / spokes) * TAU - gap, h = new THREE.Path()
    h.absarc(0, 0, r1, a0, a1, false); h.absarc(0, 0, r0 + radius * 0.06, a1 - 0.12, a0 + 0.12, true); h.closePath()
    s.holes.push(h)
  }
  return new THREE.ExtrudeGeometry(s, { depth: radius * 0.12, bevelEnabled: true, bevelSize: radius * 0.02, bevelThickness: radius * 0.02, bevelSegments: 1, curveSegments: 8 })
}

/** Шестерни под стеклом: три размера, каждый одной пачкой. Соседние крутятся навстречу, скорость обратна числу зубьев. */
class Works {
  readonly group = new THREE.Group()
  private readonly sizes = [[26, 0.62, 5], [18, 0.43, 4], [12, 0.29, 3]] as const
  private readonly wheels: { size: number; n: number; base: THREE.Matrix4; way: number }[] = []
  private readonly meshes: THREE.InstancedMesh[]
  private angle = 0
  constructor() {
    const count = [0, 0, 0], frame = new THREE.Object3D()
    // Передняя дуга, которую видит игрок: крупные внизу, мелкие между ними выше.
    let a = -2.15, i = 0
    while (a < 2.15) {
      const size = [0, 2, 1, 2][i % 4]!, r = this.sizes[size]![1], down = size === 0 ? 0.56 : size === 1 ? 0.62 : i % 8 === 1 ? 0.3 : 0.34, t = down, ring = TOP.r + (LOW.r - TOP.r) * t - 0.2
      a += r / ring
      frame.position.set(Math.sin(a) * ring, TOP.y + (LOW.y - TOP.y) * t, Math.cos(a) * ring)
      frame.rotation.set(0, a, 0); frame.rotateX(lean - Math.PI / 2); frame.updateMatrix()
      this.wheels.push({ size, n: count[size]!++, base: frame.matrix.clone(), way: i % 2 ? -1 : 1 })
      a += (r * 0.86) / ring; i++
    }
    this.meshes = this.sizes.map(([teeth, radius, spokes], k) => { const m = new THREE.InstancedMesh(gearShape(teeth, radius, spokes), worn, count[k]!); this.group.add(m); return m })
    this.turn(0)
  }
  turn(by: number) {
    this.angle += by
    const spin = new THREE.Matrix4(), at = new THREE.Matrix4()
    for (const w of this.wheels) this.meshes[w.size]!.setMatrixAt(w.n, at.multiplyMatrices(w.base, spin.makeRotationZ((this.angle * w.way * 26) / this.sizes[w.size]![0])))
    for (const m of this.meshes) m.instanceMatrix.needsUpdate = true
  }
}

/** Бархат: складки расходятся от часов, по гребням бежит мягкий блеск. */
function velvet(): THREE.Mesh {
  const g = new THREE.PlaneGeometry(46, 34, 150, 112).rotateX(-Math.PI / 2), p = g.attributes.position!
  const fold = (x: number, z: number) => {
    const r = Math.hypot(x, z), a = Math.atan2(x, z), near = THREE.MathUtils.smoothstep(r, 7.3, 11.5)
    const bend = Math.sin(r * 0.42 + a * 2) * 0.5 + Math.sin(a * 3 + 1.7) * 0.4
    const ray = Math.sin(a * 11 + bend * 2.1) * 0.55 + Math.sin(a * 19 - bend * 3 + 2) * 0.26, wave = Math.sin(x * 0.55 + z * 0.3 + Math.sin(z * 0.4) * 1.4) * 0.4 + Math.sin(x * 0.23 - z * 0.62 + 1) * 0.5
    // Гребень острее впадины: так лежит тяжёлая ткань.
    const mix = ray * (1 - THREE.MathUtils.smoothstep(r, 11, 20) * 0.6) + wave * 0.6
    return near * Math.max(0, 1 - Math.abs(mix)) ** 1.5 * 1.35
  }
  for (let i = 0; i < p.count; i++) p.setY(i, fold(p.getX(i), p.getZ(i)))
  g.computeVertexNormals()
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    // Свет считается по вершинам: складки плавные, а бархат занимает половину экрана.
    vertexShader: `
      varying vec3 vC;
      void main() {
        vec3 p = (modelMatrix * vec4(position, 1.0)).xyz, n = normalize(normal), v = normalize(cameraPosition - p), key = normalize(vec3(-0.55, 0.62, 0.42)), back = normalize(vec3(0.7, 0.35, -0.6));
        float lit = max(0.0, dot(n, key) * 0.75 + 0.25), rim = max(0.0, dot(n, back)), graze = pow(1.0 - max(0.0, dot(n, v)), 2.6);
        float under = smoothstep(7.0, 10.4, length(p.xz)), away = 1.0 - smoothstep(9.0, 21.0, length(p.xz * vec2(0.8, 1.0)));
        vec3 c = vec3(0.0042, 0.0042, 0.0135) + vec3(0.015, 0.016, 0.055) * lit * lit + vec3(0.040, 0.043, 0.14) * rim * rim * 0.7 + vec3(0.105, 0.115, 0.34) * graze * lit * 0.9;
        vC = c * mix(0.12, 1.0, under) * mix(0.3, 1.0, away);
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: 'varying vec3 vC; void main() { gl_FragColor = vec4(vC, 1.0); }',
  }))
  m.position.y = FLOOR
  // Рисуется после часов: закрытое ими не считается.
  m.renderOrder = 1
  return m
}

/** Огоньки мастерской за часами: крупные, размытые, неяркие. */
function bokeh(): THREE.Points {
  const g = new THREE.BufferGeometry(), pos: number[] = [], look: number[] = []
  for (let i = 0; i < 34; i++) { pos.push((noise(i) - 0.5) * 30, -1.6 + noise(i + 60) * 0.8, -6.6 - noise(i + 20) * 6); look.push(0.45 + noise(i + 90) * 0.75, noise(i + 120), 0.35 + noise(i + 150) * 0.65) }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aLook', new THREE.Float32BufferAttribute(look, 3))
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'attribute vec3 aLook; varying vec3 vLook; void main() { vLook = aLook; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = aLook.x * projectionMatrix[1][1] * 480.0 / gl_Position.w; }',
    fragmentShader: `varying vec3 vLook; void main() {
      float r = length(gl_PointCoord - 0.5) * 2.0; float a = smoothstep(1.0, 0.82, r) * (0.55 + 0.45 * smoothstep(0.4, 0.95, r)) * vLook.z;
      gl_FragColor = vec4(mix(vec3(1.0, 0.72, 0.42), vec3(0.42, 0.52, 1.0), step(0.55, vLook.y)) * a * 0.045, 1.0);
      #include <colorspace_fragment>
    }`,
  }))
  m.frustumCulled = false
  return m
}

/** Тонкий свет на стекле: блики нарисованы, поэтому стекло не тускнеет вместе с прозрачностью. */
const glare = () => painted(512, (g, s) => {
  g.fillStyle = '#000'; g.fillRect(0, 0, s, s)
  const top = g.createLinearGradient(0, 0, 0, s); top.addColorStop(0, 'rgba(190,210,255,.5)'); top.addColorStop(0.1, 'rgba(120,150,255,.10)'); top.addColorStop(0.75, 'rgba(90,120,230,.05)'); top.addColorStop(1, 'rgba(255,190,110,.32)')
  g.fillStyle = top; g.fillRect(0, 0, s, s)
  for (const [x, w, a] of [[60, 70, 0.42], [150, 22, 0.3], [330, 110, 0.2], [455, 16, 0.34]] as const) { g.save(); g.transform(1, 0, -0.28, 1, 40, 0); const f = g.createLinearGradient(x, 0, x + w, 0); f.addColorStop(0, 'rgba(205,220,255,0)'); f.addColorStop(0.5, `rgba(215,226,255,${a})`); f.addColorStop(1, 'rgba(205,220,255,0)'); g.fillStyle = f; g.fillRect(x, 0, w, s); g.restore() }
})

export interface Clock { root: THREE.Group; works: Works }
export function buildClock(): Clock {
  const root = new THREE.Group(), works = new Works()
  const wood = new THREE.MeshStandardMaterial({ map: painted(512, (g, s) => {
    g.fillStyle = '#48200f'; g.fillRect(0, 0, s, s)
    for (let i = 0; i < 260; i++) { const y = noise(i) * s; g.strokeStyle = i % 3 ? `rgba(26,8,4,${0.14 + noise(i + 5) * 0.26})` : `rgba(150,84,46,${0.08 + noise(i + 9) * 0.16})`; g.lineWidth = 1 + noise(i + 2) * 3; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(s * 0.3, y + noise(i + 12) * 26 - 13, s * 0.7, y + noise(i + 14) * 26 - 13, s, y); g.stroke() }
  }), roughness: 0.3 })
  wood.map!.repeat.set(10, 1)
  const inside = new THREE.Mesh(new THREE.CylinderGeometry(TOP.r - 0.5, LOW.r - 0.55, TOP.y - LOW.y + 0.1, 96, 1, true).translate(0, (TOP.y + LOW.y) / 2, 0), new THREE.MeshStandardMaterial({ color: '#1c2560', roughness: 0.7, emissive: '#1a2470', emissiveIntensity: 0.35 }))
  const pane = new THREE.CylinderGeometry(TOP.r, LOW.r, TOP.y - LOW.y, 128, 1, true).translate(0, (TOP.y + LOW.y) / 2, 0), shine = glare()
  shine.repeat.set(12, 1)
  const glass = new THREE.Mesh(pane, new THREE.MeshBasicMaterial({ map: shine, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }))
  glass.renderOrder = 2
  const bars = new THREE.InstancedMesh(new THREE.BoxGeometry(0.09, 0.07, slant + 0.06), brass, 24), at = new THREE.Object3D()
  for (let i = 0; i < 24; i++) { const a = ((i + 0.5) / 24) * TAU, r = (TOP.r + LOW.r) / 2; at.position.set(Math.sin(a) * r, (TOP.y + LOW.y) / 2, Math.cos(a) * r); at.rotation.set(0, a, 0); at.rotateX(Math.PI / 2 - lean); at.updateMatrix(); bars.setMatrixAt(i, at.matrix) }
  root.add(
    velvet(), bokeh(), inside, works.group, glass, bars,
    lathe([...roll(5.78, 6.08, 0.02, 0.15, 14), [6.13, -0.04], [6.16, -0.12], [6.1, -0.2], [6.02, -0.24]], brass),
    lathe([[LOW.r - 0.08, LOW.y + 0.06], [LOW.r + 0.02, LOW.y + 0.05], ...roll(LOW.r + 0.02, LOW.r + 0.2, LOW.y, 0.08, 8), [LOW.r + 0.2, LOW.y - 0.06]], brass),
    lathe([[LOW.r + 0.1, LOW.y - 0.02], [LOW.r + 0.24, LOW.y - 0.05], [LOW.r + 0.34, LOW.y - 0.16], [LOW.r + 0.36, LOW.y - 0.3], [LOW.r + 0.46, LOW.y - 0.36], [LOW.r + 0.52, LOW.y - 0.5], [LOW.r + 0.5, LOW.y - 0.7], [LOW.r + 0.3, FLOOR]], wood),
  )
  return { root, works }
}
