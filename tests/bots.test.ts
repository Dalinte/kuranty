// Путь новичка глазами ботов: одна система за забег, одно новое здание за раунд, наугад не победить.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { type Job, playRun } from '../tools/bots.ts'

const job = (more: Partial<Job>): Job => ({ tower: 'kitchen', bot: 'pupil', hand: 'hour', step: 0, pair: ['bakers', 'ringers'], seed: '1', immortal: false, love: [], once: '', gift: false, without: [], journey: 0, ...more })

test('путь новичка: за раунд не больше одной новой системы и одного нового здания', () => {
  for (const bot of ['pupil', 'random'] as const) for (let i = 0; i < 3; i++) {
    const { path } = playRun(job({ bot, seed: `путь ${i}`, journey: 5 }))
    assert.equal(path.length, 5)
    assert.ok(path[0]!.win && path[1]!.tower === 'townhall', 'после урока сразу ратуша')
    const guilds = new Set<string>(['bakers'])
    for (const [k, step] of path.entries()) {
      // Незнакомую гильдию показывает её первое здание, оно стоит в городе. Выбрал сразу две, увидишь два.
      const both = step.guilds.every((g) => !guilds.has(g))
      step.guilds.forEach((g) => guilds.add(g))
      if (!k) continue
      if (!path[k - 1]!.win) assert.equal(step.tower, path[k - 1]!.tower, 'проигранную башню проходят ещё раз')
      for (const [h, r] of step.rounds.entries()) {
        // Гильдия приходит вместе с забегом, поэтому в первом раунде рядом с ней может стоять ещё одна новинка этого раунда.
        assert.ok(r.systems.length <= 1, `забег ${k + 1}, раунд ${h + 1}: ${r.systems}`)
        assert.ok(r.buildings.length <= (both && !h ? 2 : 1), `забег ${k + 1}, раунд ${h + 1}: ${r.buildings}`)
      }
      assert.ok(step.opened.length <= 1 && step.gears <= 14, `забег ${k + 1}`)
    }
  }
})

test('кухню не выиграть наугад, а тому, кто понял урок, она по силам', () => {
  const wins = (bot: Job['bot']) => Array.from({ length: 40 }, (_, i) => playRun(job({ bot, seed: `кухня ${i}` })).win).filter(Boolean).length
  const blind = wins('random'), pupil = wins('pupil')
  assert.ok(blind <= 6 && pupil >= 18, `наугад ${blind} из 40, ученик ${pupil} из 40`)
})
