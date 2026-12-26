/**
 * Вторая волна содержимого. Пока для неё нет моделей и значков, в игру она не попадает,
 * но боты её уже считают: WAVE2=1 npm run bots.
 */
export const secondWave = typeof process !== 'undefined' && !!process.env?.WAVE2
