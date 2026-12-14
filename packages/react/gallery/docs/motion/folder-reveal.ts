// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2680,
  id: 'folder-reveal',
  group: 'motion',
  cardHeight: 300,
  title: 'FolderReveal 文件夹展开',
  summary:
    '一个合着的文件夹，悬停（或点击）时前盖翻开、里面几张卡扇形展开。装饰件：适用首页、营销页里「一组东西收在一起」的示意；不进交易主界面。',
  exports: ['FolderReveal'],
  propParts: [{ part: 'FolderReveal' }],
  states: ['合着：只露最上面一张卡的边。', '悬停或聚焦：前盖翻开，卡依次扇出。', 'trigger=click：点开合；触屏一律点。'],
  donts: ['不要放进交易主界面：它是插画式交互，不是数据容器。', '卡里不要放要点的东西：卡合着时 aria-hidden。'],
  composition: 'FolderReveal\n  div（透视）\n    svg（后板）\n    div aria-hidden（卡）\n    button（前盖）',
  keys: [],
  guidance: {
    aliases: ['Folder', 'File stack', 'Reveal'],
    use: ['首页、营销页里「一组东西收在一起」的示意。'],
    avoid: ['交易主界面：它是插画式交互。', '卡里要放可点的东西。'],
    a11y: [
      '前盖是 button，带 aria-expanded，名字取自 label；Enter 或 Space 开合（trigger=hover 时聚焦即开）。',
      '卡合着时 aria-hidden。',
    ],
  },
} satisfies DocPage
