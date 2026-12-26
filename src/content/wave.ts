/** Сборка подставляет это из переменных окружения, см. vite.config.ts. У ботов и тестов их нет. */
declare const __WAVE2__: boolean | undefined
declare const __WAVE3__: boolean | undefined
/**
 * Следующие волны содержимого. Пока для них нет моделей и значков, в игру они не попадают,
 * но их можно включить: WAVE2=1 (лунатики, контрабандисты) или WAVE3=1 (ещё алхимики и призраки) перед npm run bots, test или shot.
 */
export const thirdWave = typeof __WAVE3__ === 'boolean' ? __WAVE3__ : typeof process !== 'undefined' && !!process.env.WAVE3
export const secondWave = thirdWave || (typeof __WAVE2__ === 'boolean' ? __WAVE2__ : typeof process !== 'undefined' && !!process.env.WAVE2)
