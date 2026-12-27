import * as THREE from 'three'

// День и ночь на циферблате: правая половина от двенадцати до шести дневная, левая ночная.
// Граница лежит на линии 12–6 циферблата. Кольца крутятся над ней, поэтому цвет зависит от места, а не от предмета.
// Весь город под аркой поворачивается вместе с границей, для этого шейдеры знают, где сейчас восток.

/** 0 обычный вечер, 1 половины разделены. Одно число на все материалы. */
export const night = { value: 0 }
/** Куда на экране смотрит дневная сторона циферблата. */
export const east = { value: new THREE.Vector2(1, 0) }

type Shader = Parameters<THREE.Material['onBeforeCompile']>[0]
/** Дописать в материал окраску половин. Собственный свет окон и фонарей ночь не гасит. */
export function splitDay(s: Shader) {
  s.uniforms.uNight = night; s.uniforms.uEast = east
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vEast; uniform vec2 uEast;').replace('#include <project_vertex>', `#include <project_vertex>
    vec4 dayAt = vec4(transformed, 1.0);
    #ifdef USE_INSTANCING
      dayAt = instanceMatrix * dayAt;
    #endif
    #ifdef USE_BATCHING
      dayAt = batchingMatrix * dayAt;
    #endif
    vEast = dot((modelMatrix * dayAt).xz, uEast);`)
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vEast;\nuniform float uNight;')
    .replace('vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;', `
      vec3 half_ = mix(vec3(0.34, 0.47, 0.95), vec3(1.22, 1.08, 0.86), smoothstep(-0.16, 0.16, vEast));
      vec3 outgoingLight = (totalDiffuse + totalSpecular) * mix(vec3(1.0), half_, uNight) + totalEmissiveRadiance;`)
}
/** Обычный материал, который умеет делиться на день и ночь. */
export function dayAndNight<T extends THREE.Material>(m: T): T {
  m.onBeforeCompile = splitDay
  m.customProgramCacheKey = () => 'day'
  return m
}
