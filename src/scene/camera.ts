import * as THREE from 'three'
import { settings } from '../app/settings.ts'
import type { Stage } from './stage.ts'

/** Камера: сверху место полосе раундов, снизу подносу, циферблат между ними. Чуть плывёт за мышью и вздрагивает от боя часов. */
export function createCamera(stage: Stage) {
  const target = new THREE.Vector3(0, 0, 0.75), tilt = THREE.MathUtils.degToRad(50), home = new THREE.Vector3(), look = new THREE.Vector3()
  const want = new THREE.Vector2(), drift = new THREE.Vector2()
  let trauma = 0, time = 0
  function aim() {
    const shake = trauma * trauma * 0.09
    stage.camera.position.copy(home); stage.camera.position.x += drift.x * 0.75 + Math.sin(time * 61) * shake; stage.camera.position.y -= drift.y * 0.35 - Math.sin(time * 47) * shake
    stage.camera.lookAt(look.copy(target).addScalar(0).setX(drift.x * 0.16 + Math.sin(time * 53) * shake * 0.6))
    stage.camera.updateMatrixWorld()
  }
  stage.onResize((w, h) => {
    const byHeight = 23.2, byWidth = (13.2 / ((w / h) * 0.6)) / (2 * Math.tan(THREE.MathUtils.degToRad(stage.camera.fov / 2))), dist = Math.max(byHeight, byWidth)
    home.set(0, Math.sin(tilt) * dist, Math.cos(tilt) * dist).add(target)
    stage.camera.setViewOffset(w, h, 0, h * 0.012, w, h)
    aim()
    stage.invalidate()
  })
  return {
    /** Мышь в долях окна от -0.5 до 0.5. */
    follow(x: number, y: number) { if (settings.calm) want.set(0, 0); else want.set(x, y) },
    kick(k: number) { if (!settings.calm) trauma = Math.min(1, trauma + k) },
    update(dt: number): boolean {
      const far = drift.distanceTo(want)
      if (far < 0.002 && !trauma) return false
      time += dt
      drift.lerp(want, 1 - Math.exp(-dt * 5)); if (far < 0.004) drift.copy(want)
      trauma = Math.max(0, trauma - dt * 1.9)
      aim()
      return true
    },
  }
}
