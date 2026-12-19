// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2720,
  id: 'morph-surface',
  group: 'motion',
  cardHeight: 190,
  title: 'MorphSurface 变形面',
  summary:
    '一颗小药丸点开后自己长成一张面板，宽、高、圆角一起弹簧过渡；点外面或按 Esc 收回。装饰件：适用首页浮在页面一角的「问 AI」入口；交易主界面提问走命令面板或 AI 输入件。',
  exports: ['MorphSurface'],
  propParts: [{ part: 'MorphSurface' }],
  states: ['收起：药丸，圆角 20。', '展开：宽高圆角一起弹簧过渡到面板，内容淡入；收起时延迟 80ms 让内容先淡出。'],
  donts: [
    '不要放进交易主界面：面板盖在内容上，靠点外面收起，盯盘时容易误触。',
    '原件写死的文案与输入框不在这里：外壳只管变形，内容由调用方传。',
  ],
  composition: 'MorphSurface\n  motion.div（变形的外壳）\n    button（药丸）\n    motion.div（面板内容）',
  keys: [],
  guidance: {
    aliases: ['Dynamic island', 'Morphing pill', 'Ask AI pill'],
    use: ['首页浮在页面一角的「问 AI」入口。'],
    avoid: ['交易主界面：提问走命令面板或 AI 输入件。'],
    a11y: ['药丸是 button，带 aria-expanded，名字取自 openLabel；展开时药丸退出 Tab 顺序，Esc 关闭。'],
  },
} satisfies DocPage
