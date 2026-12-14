// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 160,
  id: 'tabs',
  group: 'layout',
  cardHeight: 90,
  title: 'Tabs 页签',
  summary: '页签的选中块是一块跟着滑的底（弹簧）；default 是药丸底，line 是下划线。',
  exports: ['Tabs', 'TabsContent', 'TabsList', 'TabsTrigger', 'tabsListVariants'],
  propParts: [
    { part: 'Tabs', note: '其余属性透传给 UI SDK Tabs。' },
    { part: 'TabsList', note: '其余属性透传给 UI SDK TabsList。tabsListVariants 是它的类名函数。' },
    { part: 'TabsTrigger', note: '其余属性透传给 UI SDK TabsTab。' },
    { part: 'TabsContent', note: '其余属性透传给 UI SDK TabsPanel。' },
  ],
  states: [
    '选中、未选、禁用页签。',
    '默认（药丸底）与 line（文字页签、当前项下划线，下单面板的委托类型就用它；只有文字，不带底块）两种样式。',
  ],
  donts: [
    '页签名保持短，一行放得下。',
    '只切换一个值、不换内容时用 ToggleGroup。',
    '页签多到放不下时不要折两行，收进下拉或改导航。',
  ],
  composition: 'Tabs\n  TabsList\n    TabsTrigger\n  TabsContent',
  keys: [
    ['← →', '在页签间走并选中'],
    ['Home / End', '跳到首、末页签'],
    ['Tab', '从页签列表跳进当前内容'],
  ],
} satisfies DocPage
