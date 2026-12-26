/** Сборка подставляет это из переменной окружения, см. vite.config.ts. У ботов и тестов её нет. */
declare const __WAVE2__: boolean | undefined
/**
 * Вторая волна содержимого. Пока для неё нет моделей и значков, в игру она не попадает,
 * но её можно включить: WAVE2=1 перед npm run bots, test или shot.
 */
export const secondWave = typeof __WAVE2__ === 'boolean' ? __WAVE2__ : typeof process !== 'undefined' && !!process.env.WAVE2
