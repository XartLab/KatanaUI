// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2330,
  id: 'ai-branch',
  group: 'ai',
  cardHeight: 220,
  title: 'AiBranch 对话分支',
  summary:
    '同一个问题重答出的几个版本，用上一个 / 下一个翻，到头绕回；换分支时新的从下面淡入上来；只有一个版本时翻页条不画。复合件。改自 SmoothUI。',
  exports: ['AiBranch', 'AiBranchMessages', 'AiBranchNext', 'AiBranchPage', 'AiBranchPrevious', 'AiBranchSelector'],
  propParts: [
    { part: 'AiBranch', note: '容器，其余属性透传给 div。' },
    { part: 'AiBranchMessages', note: '每个子元素是一个分支；只渲染当前那个。' },
    { part: 'AiBranchSelector', note: 'from 指翻页条靠哪一侧；只有一个分支时不画。' },
    { part: 'AiBranchPrevious', note: 'label 必传，读屏名。' },
    { part: 'AiBranchNext', note: 'label 必传，读屏名。' },
    { part: 'AiBranchPage', note: 'format(位置, 总数) 写页码文字，如「第 1 个，共 3 个」。' },
  ],
  states: ['多个分支：翻页条出现，到头绕回。', '只有一个分支：翻页条不画。'],
  donts: ['不要在 AiBranch 之外用它的子件。', '分支内容变长时别用固定高度。'],
  composition:
    'AiBranch\n  AiBranchMessages（每个子元素一个分支）\n  AiBranchSelector\n    AiBranchPrevious\n    AiBranchPage\n    AiBranchNext',
  keys: [
    ['Tab', '上一个、下一个'],
    ['Enter / Space', '翻页'],
  ],
  guidance: {
    aliases: ['Regenerate', 'Response variants', 'Alternate replies', 'Version switcher'],
    use: ['同一问题重答出多个版本，让人来回翻。'],
    avoid: ['不同话题的对话用页签或侧栏，不是分支。', '只有一个版本时翻页条自动隐藏，不用自己判断。'],
    a11y: ['上一个、下一个按钮的读屏名必传。', '页码是 role=status，翻页后读出「第几个，共几个」。'],
  },
} satisfies DocPage
