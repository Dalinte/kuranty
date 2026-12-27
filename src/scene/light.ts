import * as THREE from 'three'
import { Bloom } from './bloom.ts'
import type { Stage } from './stage.ts'

// Мягкая тень берёт пять проб вокруг точки. three.js для каждой заново считает синус и косинус, хотя поворот у всех один:
// считаем его раз, а места проб известны заранее. Если текст three.js изменится, замена не сработает и тень останется прежней.
const probes = Array.from({ length: 5 }, (_, i) => { const r = Math.sqrt((i + 0.5) / 5), a = i * 2.399963229728653; return `( turn * vec2( ${(Math.cos(a) * r).toFixed(8)}, ${(Math.sin(a) * r).toFixed(8)} ) )` })
THREE.ShaderChunk.shadowmap_pars_fragment = THREE.ShaderChunk.shadowmap_pars_fragment.replace(
  /(float phi = interleavedGradientNoise\( gl_FragCoord\.xy \) \* PI2;)((?:(?!\* 0\.2;)[^])*?vogelDiskSample\( 4, 5, phi \))/,
  (_, phi: string, five: string) => `${phi} mat2 turn = mat2( cos( phi ), sin( phi ), - sin( phi ), cos( phi ) );${five.replace(/vogelDiskSample\( (\d), 5, phi \)/g, (_, i: string) => probes[Number(i)]!)}`)

/** Комната часовщика для отражений: темно, сверху слева тёплая лампа, справа холодное окно, вокруг огоньки. В латуни и стекле видны именно они. */
function room(): THREE.Scene {
  const s = new THREE.Scene(), add = (g: THREE.BufferGeometry, color: string, power: number, at: [number, number, number]) => {
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }))
    m.position.set(...at); m.lookAt(0, 0, 0); s.add(m)
  }
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.MeshBasicMaterial({ color: '#1b2352', side: THREE.BackSide })))
  s.add(new THREE.Mesh(new THREE.CircleGeometry(19, 32).rotateX(-Math.PI / 2).translate(0, -4, 0), new THREE.MeshBasicMaterial({ color: '#0c1030' })))
  add(new THREE.PlaneGeometry(9, 6), '#ffe0b0', 3.6, [-8, 11, 5])
  add(new THREE.PlaneGeometry(1.2, 12), '#a9c4ff', 3.4, [13, 6, 2])
  add(new THREE.PlaneGeometry(14, 1), '#ffd9a0', 3, [2, 7, -13])
  add(new THREE.PlaneGeometry(5, 5), '#ffcf90', 1.8, [3, 14, 1])
  // Это окно видно в горизонтальной латуни: стрелка и кнопки без него кажутся коричневыми.
  add(new THREE.PlaneGeometry(18, 8), '#ffe2b8', 1.15, [0, 12, -11])
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.3; add(new THREE.PlaneGeometry(0.7, 0.7), i % 3 ? '#ffc070' : '#9db8ff', 9, [Math.sin(a) * 14, 1.5 + (i % 4), Math.cos(a) * 14]) }
  return s
}

/** Свет сцены. mood 0 это стройка, 1 это оборот: город темнеет, и видно только то, что светится само. */
export function createLight(stage: Stage) {
  const pmrem = new THREE.PMREMGenerator(stage.renderer)
  stage.scene.environment = pmrem.fromScene(room(), 0.02).texture
  pmrem.dispose()
  const { sun } = stage, moon = new THREE.DirectionalLight('#8fa8ff', 1), sky = new THREE.HemisphereLight('#b4c4ff', '#3a3348', 1)
  sun.color.set('#fff0d6'); sun.position.set(-7.5, 12, 7.5)
  const cam = sun.shadow.camera
  cam.left = cam.bottom = -8.2; cam.right = cam.top = 8.2; cam.near = 4; cam.far = 30; cam.updateProjectionMatrix()
  sun.shadow.radius = 3; sun.shadow.normalBias = 0.02
  moon.position.set(9, 6, -9)
  stage.scene.add(moon, sky)
  const bloom = new Bloom()
  stage.finishWith(bloom)
  stage.renderer.shadowMap.autoUpdate = false
  let mood = -1, lamp = 1
  return {
    bloom,
    /** dusk: насколько лампу заслонили. */
    set(k: number, dusk = 0) {
      if (Math.abs(k - mood) < 0.001 && Math.abs(1 - dusk - lamp) < 0.001) return
      mood = k; lamp = 1 - dusk
      sun.intensity = (2.55 - 1.3 * k) * (1 - dusk * 0.22); moon.intensity = 1.5 - 0.3 * k; sky.intensity = 0.95 - 0.4 * k
      stage.scene.environmentIntensity = 0.55 - 0.15 * k
      bloom.strength = 0.6 + 0.15 * k
    },
    /** Кто-то из отбрасывающих тень сдвинулся. */
    shadows() { stage.renderer.shadowMap.needsUpdate = true },
  }
}
