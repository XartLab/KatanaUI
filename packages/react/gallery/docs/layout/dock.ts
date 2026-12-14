// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2580,
  id: 'dock',
  group: 'layout',
  cardHeight: 110,
  title: 'Dock 坞',
  summary:
    '一排工具图标，指针靠近时按距离放大（升余弦衰减，邻居跟着长）；悬停或聚焦出标签；选中时往上弹跳；active 的在底下画一个点。',
  exports: ['Dock', 'falloff'],
  propParts: [{ part: 'Dock' }, { part: 'falloff', note: '放大的衰减曲线：指针正下是 1，影响半径外是 0。' }],
  states: [
    '静止：所有图标原大小。',
    '指针靠近：按距离放大，标签出现。',
    '键盘聚焦：标签出现。',
    '选中：图标弹跳一次。',
  ],
  donts: [
    '不要当主导航：它是工具坞，放四到八个常用动作。',
    '不要在触屏为主的界面放它：放大靠指针。',
    '没有简化的积分布局：整排的中心会随指针略有漂移。',
  ],
  composition: 'Dock\n  div role=toolbar\n    div（一格）\n      button（图标）\n      span（标签，隐藏时不进读屏）',
  keys: [
    ['← →', '在图标间走（竖排为 ↑ ↓）'],
    ['Enter / Space', '选中'],
  ],
  guidance: {
    aliases: ['App dock', 'Launcher', 'Magnifying toolbar'],
    use: ['底部或侧边的一排常用工具（图表、回测、新闻），指针靠近时放大。'],
    avoid: ['主导航用 side-nav。', '触屏为主的界面不要用：放大靠指针。'],
    a11y: [
      'role=toolbar，读屏名 label 必填；每格是 button，名字取自 label；标签是装饰、aria-hidden，不靠它给名字。',
      '← → 走（竖排 ↑ ↓）；放大只是视觉，点击区不依赖它。',
    ],
  },
} satisfies DocPage
