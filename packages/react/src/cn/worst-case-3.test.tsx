// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { boardKindOf, streakText } from './badge-model.ts'
import { cnLabelsZh } from './labels.ts'
import { StreakBadge } from './streak-badge.tsx'

// A 股件 break-ui 第 3 批（#501）：文档页「最坏情况」示例里暴露的问题，每条在修之前都是红的。示例数据都是编的，不是行情。
const text = (html: string) => html.replace(/<[^>]+>/g, '')

describe('StreakBadge', () => {
  it('天数不是有限数（NaN、Infinity）时不写「Infinity天3板」，照板数写', () => {
    expect(streakText({ boards: 3, days: Number.POSITIVE_INFINITY }, cnLabelsZh.streak)).toBe('3板')
    expect(streakText({ boards: 3, days: Number.NaN }, cnLabelsZh.streak)).toBe('3板')
    expect(text(renderToStaticMarkup(<StreakBadge streak={{ boards: 27, days: Number.POSITIVE_INFINITY }} />))).toBe(
      '27板',
    )
    // 有限的照旧。
    expect(streakText({ boards: 27, days: 41 }, cnLabelsZh.streak)).toBe('41天27板')
    expect(streakText(999, cnLabelsZh.streak)).toBe('999板')
  })
})

describe('BoardMark / boardKindOf', () => {
  it('八位的期权代码不是 A 股：不从中间截出六位当主板', () => {
    expect(boardKindOf('10004568')).toBeNull()
    expect(boardKindOf('90001234')).toBeNull()
    expect(boardKindOf('1234567')).toBeNull()
    // 带前后缀的六位照旧认得。
    expect(boardKindOf('300750.SZ')).toBe('gem')
    expect(boardKindOf('SH600000')).toBe('main')
    expect(boardKindOf('BJ430047')).toBe('bj')
  })

  it('名字用全角星号「＊ST」也是 ST', () => {
    expect(boardKindOf('600002', '＊ST示例')).toBe('st')
    expect(boardKindOf('600002', '*ST示例')).toBe('st')
  })
})
