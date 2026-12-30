import type { BuildingDef } from '../core/types.ts'

// Часовщики: путь стрелки. Сами дают мало, зато сильный сектор срабатывает три-четыре раза.
export const clockmakers: readonly BuildingDef[] = [
  // Сектор, через который стрелка проходит снова и снова: 3, 6, 9, 12 монет.
  { id: 'metronome', name: 'Метроном', guild: 'clockmakers', kind: 'device', rarity: 'copper', note: 7,
    text: 'Приносит {0.amount.per:coin}, а с каждым следующим срабатыванием за ход на {0.amount.per} больше.',
    where: { text: 'Ставь туда, где стрелка проходит несколько раз.', by: 'near', row: ['device', 'self'], vs: ['Вдали от механизмов', 'Рядом с механизмом'] },
    master: 'Раз за ход [[запуск|запускает]] сам себя.',
    effects: [
      { when: 'activate', do: { type: 'coins', amount: { per: [3, 6, 9], count: { of: 'runs' } } } },
      { master: true, when: 'activate', limit: 1, do: { type: 'launch' } },
    ] },
  // Дешёвый повтор одного сектора: два сильных соседа по сектору работают вдвое.
  { id: 'anchor', name: 'Анкер', guild: 'clockmakers', kind: 'device', rarity: 'copper', note: 3,
    text: 'Приносит {0.amount:coin}. Раз за ход задерживает стрелку: его сектор срабатывает снова.',
    where: { text: 'Ставь в один сектор с сильными зданиями.', by: 'near', row: ['self', 'market'], vs: ['В другом секторе', 'В одном секторе'] },
    master: 'Каждая задержка добавляет {2.amount:chime}.',
    effects: [
      { when: 'activate', do: { type: 'coins', amount: [2, 6, 10] } },
      { when: 'activate', limit: 1, do: { type: 'hand', move: 'stay' } },
      { master: true, when: 'hand', do: { type: 'chime', amount: 0.5 } },
    ] },
  // Перед пустыми секторами или перед садами и певчими, которым стрелка не нужна.
  { id: 'springboard', name: 'Трамплин', guild: 'clockmakers', kind: 'device', rarity: 'copper', note: 9,
    text: 'Перебрасывает стрелку через {0.sectors:sector}. Каждый пропущенный участок добавляет {1.amount.per:chime}.',
    where: { text: 'Ставь перед пустыми секторами.', by: 'way', row: ['self', 'empty', 'empty', 'market'], vs: ['Перед зданиями', 'Перед пустым местом'], bad: ['self', 'house', 'house', 'market'] },
    master: 'Раз за ход даёт {2.amount:coil}.',
    effects: [
      { when: 'activate', do: { type: 'hand', move: 'jump', sectors: 2 } },
      { when: 'hand', do: { type: 'chime', amount: { per: [0.1, 0.2, 0.3], count: { of: 'event' } } } },
      { master: true, when: 'activate', limit: 1, do: { type: 'coils', amount: 1 } },
    ] },
  // Дорогой товар без цепочки: каждый повтор сектора кладёт ещё один брегет.
  { id: 'atelier', name: 'Мастерская', guild: 'clockmakers', kind: 'workshop', rarity: 'copper', note: 5,
    text: 'Кладёт в [[корзина|корзину]] {0.amount:watch}.',
    where: { text: 'Ставь раньше рынка.', by: 'way', row: ['self', 'market'], vs: ['После рынка', 'До рынка'] },
    master: 'Каждый ход брегеты дорожают на {1.amount:coin}.',
    effects: [
      { when: 'activate', do: { type: 'put', good: 'watch', amount: [1, 2, 3] } },
      { master: true, when: 'noon', do: { type: 'price', good: 'watch', amount: 1 } },
    ] },
  // Город из трёх-четырёх механизмов: каждый манёвр поднимает звон, где бы спуск ни стоял.
  { id: 'escapement', name: 'Спуск', guild: 'clockmakers', kind: 'device', rarity: 'silver', note: 8,
    text: 'Каждый [[манёвр]] стрелки добавляет {0.amount:chime}.',
    where: { text: 'Ставь куда угодно: манёвры он видит отовсюду.', by: 'any', row: ['device', 'self', 'device'] },
    master: 'И приносит {1.amount:coin}.',
    effects: [
      { when: 'hand', from: { area: 'all' }, do: { type: 'chime', amount: [0.3, 0.6, 0.9] } },
      { master: true, when: 'hand', from: { area: 'all' }, do: { type: 'coins', amount: 6 } },
    ] },
  // Два соседних сектора, набитых сильными зданиями.
  { id: 'lever', name: 'Рычаг', guild: 'clockmakers', kind: 'device', rarity: 'silver', note: 2,
    text: 'Приносит {0.amount:coin} и раз за ход отводит стрелку на сектор назад.',
    where: { text: 'Ставь сразу после сильного сектора.', by: 'way', row: ['market', 'self'], vs: ['Перед сильным', 'После сильного'] },
    master: 'Отводит сразу на {1.sectors:sector}.',
    effects: [
      { when: 'activate', do: { type: 'coins', amount: [2, 7, 12] } },
      { when: 'activate', limit: 1, do: { type: 'hand', move: 'back', sectors: [1, 1, 2] } },
    ] },
  // Рынок и монетные дома в первых секторах: они сработают в конце, на полном звоне.
  { id: 'hourglass', name: 'Песочные часы', guild: 'clockmakers', kind: 'device', rarity: 'silver', note: 10,
    text: 'После двенадцати стрелка проходит ещё {1.sectors:sector} с начала круга.',
    where: { text: 'Ставь куда угодно, а лавки в начало круга.', by: 'any', row: ['shop', 'self'] },
    master: 'Перед этим добавляют {0.amount:chime}.',
    effects: [
      { master: true, when: 'twelve', do: { type: 'chime', amount: 1 } },
      { when: 'twelve', do: { type: 'hand', move: 'over', sectors: [2, 3, 4] } },
    ] },
  // Кто крутит город каждый ход, получает звон ещё до первого сектора.
  { id: 'turntable', name: 'Поворотный круг', guild: 'clockmakers', kind: 'device', rarity: 'copper', note: 4,
    text: 'Если город в этот ход повернули, сразу добавляет {0.amount.per:chime}.',
    where: { text: 'Ставь куда угодно: он звонит раньше всех.', by: 'any', row: ['self'] },
    master: 'Раз за ход даёт {1.amount:coil}.',
    effects: [
      { when: 'start', do: { type: 'chime', amount: { per: [0.5, 1, 1.5], count: { of: 'rotations' } } } },
      { master: true, when: 'activate', limit: 1, do: { type: 'coils', amount: 1 } },
    ] },
  // Большой город с повторами: сорок срабатываний будят ходики шесть раз.
  { id: 'wallclock', name: 'Ходики', guild: 'clockmakers', kind: 'house', rarity: 'silver', note: 6,
    text: 'Приносят {0.amount:coin}. Каждое {1.every}-е срабатывание в городе [[запуск|запускает]] их ещё раз.',
    where: { text: 'Ставь куда угодно: они слышат весь город.', by: 'any', row: ['house', 'self', 'market'] },
    master: 'Запускают [[сосед|соседние]] лавки.',
    effects: [
      { when: 'activate', do: { type: 'coins', amount: [5, 10, 15] } },
      { when: 'activate', from: { area: 'all' }, every: [6, 5, 4], do: { type: 'launch' } },
      { master: true, when: 'activate', to: { area: 'near', kind: 'shop' }, do: { type: 'launch' } },
    ] },
  // Конец самой плотной четверти круга.
  { id: 'pendulum', name: 'Маятник', guild: 'clockmakers', kind: 'device', rarity: 'gold', note: 0,
    text: 'Раз за ход отводит стрелку на {0.sectors:sector} назад.',
    where: { text: 'Ставь в конце самой плотной части круга.', by: 'way', row: ['house', 'market', 'self'], vs: ['До зданий', 'После зданий'] },
    master: 'И добавляет {1.amount:chime}.',
    effects: [
      { when: 'activate', limit: 1, do: { type: 'hand', move: 'back', sectors: [3, 4, 5] } },
      { master: true, when: 'activate', do: { type: 'chime', amount: 0.5 } },
    ] },
]
