// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 970,
  id: 'web-search',
  group: 'feedback',
  cardHeight: 311,
  title: 'WebSearch 检索来源',
  summary:
    '联网检索的来源：一枚药丸（带进度环的地球、状态文字、叠起来的来源小标）点开是一排来源卡片；WebSearchCitation 是回答正文里的行内引用，悬停或键盘聚焦弹出预览。不存也不开 URL，来源小标是站名首字母。学自 rare-ui。',
  exports: ['WebSearch', 'WebSearchCitation', 'useHoverIntent'],
  propParts: [
    {
      part: 'WebSearch',
      note: '检索中的进度环每来一条结果补上剩下的 30%，不会自己走满；第四条起最后一格是「还有 N 条」。',
    },
    { part: 'WebSearchCitation', note: '悬停停 300ms 才开、离开 150ms 才收；键盘聚焦立即开。' },
    {
      part: 'useHoverIntent',
      note: '钩子 (openDelay = 300, closeDelay = 150)：返回 { active, set(next, delay), hover }，hover 展开到触发处与弹层上。触屏不处理。',
    },
  ],
  states: [
    '药丸：进度环、状态文字、叠起来的来源小标。',
    '点开是一排来源卡片；「还有 N 条」展开全部。',
    '行内引用：悬停或键盘聚焦弹出预览。',
  ],
  donts: [
    '不存也不开 URL：要打开来源由调用方在 onOpen 里处理。',
    '「还有 N 条」「收起」由调用方传（labels.more / labels.less；旧的 moreLabel / lessLabel 留一个版本）。',
    '不要去取网站图标：来源小标是站名首字母（micro 字号），不发网络请求。',
  ],
  composition:
    'WebSearch\n  button（药丸：地球 + 文字 + 小标 + 箭头）\n  ol（来源卡片 / 骨架 / 更多 / 收起）\nWebSearchCitation\n  button（行内小标）\n  span role=tooltip（预览）',
  keys: [
    ['Enter / Space', '展开或收起来源区；在「还有 N 条」上展开全部'],
    ['Tab', '药丸、卡片（给了 onOpen 时）、行内引用；聚焦行内引用立即弹出预览'],
  ],
  guidance: {
    aliases: ['Sources', 'Citations', 'Footnote', 'Reference list'],
    use: ['回答里展示联网检索用了哪些来源。', '正文里用行内引用标出处。'],
    avoid: ['普通外链用链接。', '来源很少且不需要预览时直接写文字。'],
    a11y: [
      '药丸是按钮，用 aria-expanded 表示展开，状态在 aria-live=polite 里播报。',
      '行内引用是按钮，预览是 role=tooltip，聚焦就弹出。',
      '图标与来源小标对读屏隐藏。',
      '「还有 N 条」「收起」是虚线边的按钮，文字 ink-3 在件自己的底上过 4.5:1。',
    ],
  },
} satisfies DocPage
