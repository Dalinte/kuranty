// Путь новичка глазами ботов: одна система за забег, одно новое здание за раунд, наугад не победить.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { openings } from '../src/content/index.ts'
import { type Job, playRun } from '../tools/bots.ts'

const job = (more: Partial<Job>): Job => ({ tower: 'kitchen', bot: 'pupil', hand: 'hour', step: 0, pair: ['bakers', 'ringers'], seed: '1', immortal: false, love: [], once: '', gift: false, without: [], journey: 0, ...more })

test('восемь забегов подряд: не больше одной новой системы за забег и одного нового здания за раунд', () => {
  for (const bot of ['pupil', 'random'] as const) for (let i = 0; i < 3; i++) {
    const { path } = playRun(job({ bot, tower: 'townhall', seed: `путь ${i}`, journey: 8 }))
    assert.equal(path.length, 8)
    assert.ok(path[0]!.win, 'урок проходят до конца')
    const guilds = new Set<string>(['bakers'])
    for (const [k, step] of path.entries()) {
      // Незнакомую гильдию показывает её первое здание, оно стоит в городе. Выбрал сразу две, увидишь два.
      const both = step.guilds.every((g) => !guilds.has(g))
      step.guilds.forEach((g) => guilds.add(g))
      assert.ok(step.opened.length <= 1, `забег ${k + 1}: открылось ${step.opened}`)
      if (k) assert.ok(step.most <= (both ? 2 : 1), `забег ${k + 1}: новых зданий за раунд ${step.most}`)
      assert.ok(step.gears <= (step.tower === 'kitchen' ? 5 : 11), `забег ${k + 1}: шестерён ${step.gears}`)
    }
    assert.deepEqual(path.flatMap((s) => s.opened), openings.slice(0, 8).map((o) => o.system))
  }
})

test('кухню не выиграть наугад, а тому, кто понял урок, она по силам', () => {
  const wins = (bot: Job['bot']) => Array.from({ length: 40 }, (_, i) => playRun(job({ bot, seed: `кухня ${i}` })).win).filter(Boolean).length
  const blind = wins('random'), pupil = wins('pupil')
  assert.ok(blind <= 6 && pupil >= 18, `наугад ${blind} из 40, ученик ${pupil} из 40`)
})
