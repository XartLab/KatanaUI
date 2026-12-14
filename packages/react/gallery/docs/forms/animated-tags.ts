// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2830,
  id: 'animated-tags',
  group: 'forms',
  cardHeight: 320,
  title: 'AnimatedTags 标签挑选',
  summary:
    '上面是「已选」，下面是「可选」，点一个标签它就飞到另一边（布局动画加模糊淡出淡入）。拿来选关注板块、策略标签、自选分组。与 ChipGroup 的分工：ChipGroup 是原地开关的筛选芯片，选中不换位置；AnimatedTags 把选中的拎出来单独放，适合要看清「我选了哪几个」。',
  exports: ['AnimatedTags'],
  propParts: [
    { part: 'AnimatedTags', note: 'selected 受控；labels 五项必填（两个区的小标题、空态、移除与添加的读屏名）。' },
  ],
  states: ['已选区：标签带 ×，点一下移走；空时显示 empty。', '可选区：标签带 +，点一下加入。'],
  donts: [
    '不要超过 20 个标签：两个区都会换行成一堆；多的用 MultiSelect 带搜索。',
    '不要拿它做互斥选择：互斥用 ToggleGroup 或 RadioGroup。',
  ],
  composition: 'AnimatedTags\n  div\n    div（已选）\n      motion.button\n    div（可选）\n      motion.button',
  keys: [
    ['Tab', '在标签间走'],
    ['Enter / Space', '加入或移除'],
  ],
  guidance: {
    aliases: ['Tag picker', 'Tag input', 'Token field', 'Chips'],
    use: ['选关注板块、策略标签、自选分组，要看清选了哪几个。', '选中的要单独放一处。'],
    avoid: ['原地开关的筛选用 chip-group。', '选项很多用 multi-select 带搜索。'],
    a11y: ['每个标签是按钮，读屏名由 labels.add / labels.remove 给（带标签名）。', '焦点环取自全局 focus-ring。'],
  },
} satisfies DocPage
