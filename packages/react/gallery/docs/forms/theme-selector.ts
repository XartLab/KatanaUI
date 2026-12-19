// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 950,
  id: 'theme-selector',
  group: 'forms',
  cardHeight: 457,
  title: 'ThemeSelector 主题选择',
  summary:
    '每个主题一张缩略预览（迷你控制台），选中的那张加一圈环，环在选项之间用弹簧滑过去。缩略颜色由调用方传，所以能同时预览别的主题。学自 rare-ui。',
  exports: ['ThemeSelector'],
  propParts: [{ part: 'ThemeSelector', note: 'role=radiogroup；tab 只停在选中那张。value 传 null 表示受控但还没选。' }],
  states: ['选中的那张加一圈环，环在选项之间用弹簧滑过去。', '禁用：不响应。'],
  donts: [
    '缩略颜色由调用方传，不要在包里写死主题色。',
    '不要拿它选主题以外的东西：缩略图画的是一块控制台，别的选项用 ToggleGroup 或 Select。',
    '主题超过四五个时别全摆成缩略：改成下拉，缩略只放常用的。',
  ],
  composition: 'ThemeSelector\n  button role=radio（缩略 SVG + 选中环）\n  span（名字）',
  keys: [
    ['Tab', '进入 / 离开整组（停在选中那张）'],
    ['← → ↑ ↓', '移到上一张 / 下一张并选中，到头循环'],
    ['Home / End', '第一张 / 最后一张'],
  ],
  guidance: {
    aliases: ['Theme picker', 'Theme switcher', '主题切换', '外观选择'],
    use: ['设置页里选界面主题，要看到缩略预览。', '主题不止深浅两种的场合。'],
    avoid: ['只有明暗两档用 Switch 或 ToggleGroup。', '选字体、字号这类非主题项用 RenderingSettings。'],
    a11y: [
      '整组 role=radiogroup，名字取 label；每张预览 role=radio，aria-checked 表示选中。',
      '每张的读屏名取该主题的 label，缩略图 aria-hidden。',
      '整组禁用时 aria-disabled。',
    ],
  },
} satisfies DocPage
