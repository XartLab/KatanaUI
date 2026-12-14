// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1210,
  id: 'news-reader',
  group: 'blocks',
  cardHeight: 520,
  title: 'NewsReader 新闻阅读窗',
  summary:
    'NewsFeed 点开一条后的阅读窗：来源与操作（复制链接、举报、关闭）、标题、元信息、品种胶囊带涨跌、「要点」列表（闪电图标）、正文。照 TradingView 新闻流的阅读窗（主会话 2026-11-15 实测）。件不取数：标题、元信息、要点、正文都由调用方传；正文里的品种胶囊用 NewsSymbolChip 内联。',
  exports: ['NewsReader', 'NewsSymbolChip'],
  props: [
    {
      part: 'NewsReader',
      rows: [
        {
          name: 'title / source / sourceLogo / meta',
          type: 'string',
          desc: '标题、来源、来源徽标、写好的元信息一行。',
        },
        {
          name: 'symbols',
          type: 'NewsReaderSymbol[]',
          desc: '{ code, name?, logo?, change?（涨跌幅百分数） }；涨跌色走 pnl token。',
        },
        { name: 'keyPoints', type: 'string[]', desc: '要点；空数组不画这一块。' },
        { name: 'children', type: 'ReactNode', desc: '正文。' },
        {
          name: 'version',
          type: 'string | number',
          desc: '内容版本（修订号或更新时间）：正文改了但标题、要点没变时，靠它让件知道这一条被更新了。',
        },
        {
          name: 'labels',
          type: 'NewsReaderLabels',
          desc: '读屏名与「要点」「关闭」「举报」「复制链接」；updated（「已更新」）传了，这一条被更新时标题闪一次并留标记，不传就不闪。',
        },
        {
          name: 'onClose / onReport / onCopyLink / onSymbolSelect',
          type: 'function',
          desc: '给了才画对应的按钮；点品种胶囊回调。',
        },
      ],
    },
  ],
  states: ['品种涨跌：正涨色、负跌色，0 不上色。', '被更新：标题闪警示色，旁边留「已更新」。'],
  donts: [
    '不要在件里取数或翻译：文字由调用方传。',
    '品种胶囊的涨跌不要用橙色或蓝色：只用涨跌色（pnl token，跟 data-updown 互换）。',
    '「已更新」不要当警告：只在同一条被改了时闪一次（新信息的蓝），不要拿它提示别的条。',
  ],
  composition: 'NewsReader（article）\n  header：来源 + 操作\n  标题、元信息\n  品种胶囊\n  要点\n  正文',
  keys: [['Tab', '在操作与品种胶囊间移动']],
} satisfies DocPage
