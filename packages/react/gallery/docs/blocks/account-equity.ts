// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3760,
  id: 'account-equity',
  group: 'blocks',
  cardHeight: 420,
  title: 'AccountEquity 账户权益概览',
  summary:
    '账户四件之一（#104）：总权益、可用、已用保证金、未实现盈亏四个读数，下面是保证金率风险条：安全、警告、危险三段按调用方给的阈值切开（direction 默认越高越危险，维持保证金率那种越低越危险写 lower），指针标当前位置，档位同时写成文字；保证金率不传就按已用保证金 / 总权益算。可选 curve 画迷你权益曲线。',
  exports: ['AccountEquity', 'marginLevel', 'marginRatioOf', 'riskBands', 'riskPosition'],
  propParts: [
    { part: 'AccountEquity', note: '读数都是调用方算好的数；阈值与方向见 MarginThresholds。' },
    { part: 'marginLevel', note: '纯函数：保证金率落在哪一档，阈值上的值算更危险的一档。' },
    { part: 'marginRatioOf', note: '纯函数：已用保证金 / 权益，百分数。' },
    { part: 'riskBands', note: '纯函数：风险条的三段。' },
    { part: 'riskPosition', note: '纯函数：指针位置，0 到 1。' },
  ],
  states: [
    '安全 / 警告 / 危险：指针落在对应段，数字与档位标签同色。',
    '越界：超出刻度时指针贴端点；权益不是正数时写「—」，不画指针。',
    '没传 curve 或点数不足两个，不画曲线。',
  ],
  donts: ['不要在件里定阈值：各家口径不同，warn 与 danger 由调用方传。', '不要把档位只画成颜色：档位标签是文字。'],
  composition: 'AccountEquity\n  Lcd × 4\n  风险条（三段 + 指针 + 档位）\n  曲线（可选）',
  keys: [],
  guidance: {
    aliases: ['Account summary', 'Margin ratio', '账户概览', '保证金率'],
    use: [
      '账户顶部的总权益、可用、已用保证金与风险条。',
      '阈值与方向由调用方传：维持保证金率那种越低越危险写 direction=lower。',
    ],
    avoid: ['不要在件里定阈值，各家交易所口径不同。', '要多日权益走势用 equity-curve，这里的曲线只是缩略。'],
    a11y: ['风险档位同时写成文字标签。', '风险条是 role=meter，带当前值与档位。'],
  },
} satisfies DocPage
