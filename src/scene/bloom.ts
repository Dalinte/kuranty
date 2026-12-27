import * as THREE from 'three'
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js'
import type { Finish } from './stage.ts'

const vertexShader = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }'
const pass = (uniforms: Record<string, THREE.IUniform>, fragmentShader: string) => new FullScreenQuad(new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, depthTest: false, depthWrite: false }))

/**
 * Ореол вокруг яркого, виньетка и мелкое зерно против полос на тёмном бархате.
 * Кадр пять раз уменьшается вдвое и собирается обратно: широкое мягкое свечение стоит меньше одного полного прохода.
 */
export class Bloom implements Finish {
  /** Сила ореола и яркость, с которой он начинается. */
  strength = 0.85; threshold = 1
  /** Затемнение краёв кадра. */
  edge = 0.42
  private readonly steps: THREE.WebGLRenderTarget[] = Array.from({ length: 5 }, () => new THREE.WebGLRenderTarget(1, 1, { format: THREE.RGBFormat, type: THREE.UnsignedInt101111Type, depthBuffer: false }))
  private readonly first = { map: { value: null as THREE.Texture | null }, uPixel: { value: new THREE.Vector2() }, uFrom: { value: 1 } }
  private readonly other = { map: { value: null as THREE.Texture | null }, uPixel: { value: new THREE.Vector2() } }
  private readonly last = { map: { value: null as THREE.Texture | null }, uGlow: { value: null as THREE.Texture | null }, uPixel: { value: new THREE.Vector2() }, uPower: { value: 1 }, uEdge: { value: 0 } }
  private readonly start = pass(this.first, `
    uniform sampler2D map; uniform vec2 uPixel; uniform float uFrom; varying vec2 vUv;
    vec3 bright(vec2 o) { vec3 c = min(texture2D(map, vUv + o * uPixel).rgb, vec3(5.0)); float l = max(c.r, max(c.g, c.b)), s = clamp(l - uFrom + 0.25, 0.0, 0.5); return c * max(s * s, l - uFrom) / max(l, 0.0001); }
    void main() { gl_FragColor = vec4((bright(vec2(0.0)) * 4.0 + bright(vec2(1.0)) + bright(vec2(-1.0)) + bright(vec2(1.0, -1.0)) + bright(vec2(-1.0, 1.0))) / 8.0, 1.0); }`)
  private readonly down = pass(this.other, `
    uniform sampler2D map; uniform vec2 uPixel; varying vec2 vUv;
    void main() { gl_FragColor = (texture2D(map, vUv) * 4.0 + texture2D(map, vUv + uPixel) + texture2D(map, vUv - uPixel) + texture2D(map, vUv + vec2(uPixel.x, -uPixel.y)) + texture2D(map, vUv - vec2(uPixel.x, -uPixel.y))) / 8.0; }`)
  private readonly up = pass(this.other, `
    uniform sampler2D map; uniform vec2 uPixel; varying vec2 vUv;
    void main() {
      vec2 p = uPixel;
      gl_FragColor = (texture2D(map, vUv + vec2(-p.x * 2.0, 0.0)) + texture2D(map, vUv + vec2(p.x * 2.0, 0.0)) + texture2D(map, vUv + vec2(0.0, p.y * 2.0)) + texture2D(map, vUv - vec2(0.0, p.y * 2.0))
        + 2.0 * (texture2D(map, vUv + p) + texture2D(map, vUv - p) + texture2D(map, vUv + vec2(p.x, -p.y)) + texture2D(map, vUv + vec2(-p.x, p.y)))) / 12.0;
    }`)
  private readonly mix = pass(this.last, `
    uniform sampler2D map, uGlow; uniform vec2 uPixel; uniform float uPower, uEdge; varying vec2 vUv;
    float grain(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
    void main() {
      vec3 c = texture2D(map, vUv).rgb + texture2D(uGlow, vUv).rgb * uPower;
      // Тени уходят в синеву, свет в золото: так город и бархат становятся одной картиной.
      c *= mix(vec3(0.82, 0.93, 1.22), vec3(1.05, 1.0, 0.93), smoothstep(0.015, 0.42, dot(c, vec3(0.3, 0.59, 0.11))));
      vec2 q = (vUv - vec2(0.5, 0.52)) * vec2(1.0, 0.92);
      c *= 1.0 - uEdge * smoothstep(0.32, 0.78, length(q) * 1.18);
      c += (grain(gl_FragCoord.xy) - 0.5) * 0.0035 * (0.25 + sqrt(max(c, vec3(0.0))));
      gl_FragColor = vec4(max(c, vec3(0.0)), 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`)

  /** Ореол нарисован по прошлому кадру. */
  late = true
  setSize(w: number, h: number) { this.late = true; this.steps.forEach((t, i) => t.setSize(Math.max(2, Math.round(w / 2 ** (i + 1))), Math.max(2, Math.round(h / 2 ** (i + 1))))) }

  render(renderer: THREE.WebGLRenderer, read: THREE.WebGLRenderTarget, hurry = false) {
    const { steps, first, other, last } = this
    const draw = (quad: FullScreenQuad, to: THREE.WebGLRenderTarget | null) => { renderer.setRenderTarget(to); quad.render(renderer) }
    const { autoClear } = renderer, up = (this.up.material as THREE.ShaderMaterial)
    // Каждый шаг закрашивает своё место целиком, стирать его заранее незачем.
    renderer.autoClear = false
    // Дважды подряд ореол не пропускаем: он отстаёт от сцены самое большее на кадр.
    this.late = hurry && !this.late
    if (!this.late) {
      first.map.value = read.texture; first.uPixel.value.set(1 / read.width, 1 / read.height); first.uFrom.value = this.threshold
      draw(this.start, steps[0]!)
      for (let i = 1; i < steps.length; i++) { const from = steps[i - 1]!; other.map.value = from.texture; other.uPixel.value.set(1 / from.width, 1 / from.height); draw(this.down, steps[i]!) }
      // Обратно ступени складываются: узкий яркий ореол поверх широкого слабого.
      up.blending = THREE.AdditiveBlending; up.transparent = true
      for (let i = steps.length - 1; i > 0; i--) { const from = steps[i]!; other.map.value = from.texture; other.uPixel.value.set(0.5 / from.width, 0.5 / from.height); draw(this.up, steps[i - 1]!) }
    }
    last.map.value = read.texture; last.uGlow.value = steps[0]!.texture; last.uPower.value = this.strength / steps.length; last.uEdge.value = this.edge
    draw(this.mix, null)
    renderer.autoClear = autoClear
  }
}
