import type { BonusDef } from '../core/types.ts'

// Бонусы арки. Порядок это порядок знакомства: первый приходит вместе с аркой, остальные по одному.
// Они сильные нарочно: с монетами ×2 вокзал не окупал порядка, который теряется от поворота (docs/BALANCE.md).
// Каждый хочет своего места, иначе ответ всегда один: монеты просятся к лавкам в конце круга, звон в начало,
// «ещё раз» к полям и колоколам, уровень туда, где здание простоит весь забег.
export const bonuses: readonly BonusDef[] = [
  { id: 'coins', name: 'Монеты', icon: 'coin', badge: '×3', tint: '#ffd257', coins: 3,
    text: 'Здания сектора приносят втрое больше монет.' },
  { id: 'again', name: 'Ещё раз', icon: 'launch', badge: '×2', tint: '#ff9f6b',
    text: 'Здания сектора срабатывают дважды.',
    effects: [{ when: 'activate', by: 'hand', to: { area: 'source' }, do: { type: 'launch' } }] },
  { id: 'chime', name: 'Звон', icon: 'chime', badge: '×2', tint: '#8fd6ff',
    text: 'Звон в этом секторе вырастает вдвое.',
    effects: [{ when: 'sector', if: [{ count: { of: 'buildings', in: { area: 'sector' } }, min: 1 }], do: { type: 'chimeTimes', amount: 2 } }] },
  { id: 'star', name: 'Уровень', icon: 'level-2', badge: '+1', tint: '#d3a6ff', level: true,
    text: 'Одно здание сектора навсегда получает уровень.' },
]
