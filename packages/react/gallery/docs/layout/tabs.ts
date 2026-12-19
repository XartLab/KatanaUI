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
  guidance: {
    aliases: ['Tab', 'Tab bar', 'Segmented control', 'Tabbed pane'],
    use: [
      '同一块区域里切换几个并列的视图，一次只看一个。',
      '视图之间是平级关系，切换不换页、不丢上下文。',
      '选中项字重变粗，宽度不变：文字按粗体占位（lib/stable-weight），点哪项都不推开旁边的页签。出处 kubai 028。',
    ],
    avoid: [
      '要在页面之间跳转，用 side-nav。',
      '要像文件一样开关、拖动排序的标签，用 workspace-tabs。',
      '只是开关一个选项，用 toggle-group。',
    ],
    a11y: [
      '基于 UI SDK Tabs：tablist、tab、tabpanel 角色齐全，选中项带 aria-selected。',
      '页签读屏名取自它的文字；纯图标页签要自己加 aria-label。',
    ],
  },
} satisfies DocPage
