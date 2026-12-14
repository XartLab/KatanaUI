// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1110,
  id: 'side-nav',
  group: 'layout',
  cardHeight: 520,
  title: 'SideNav 侧栏导航',
  summary:
    '分组的侧栏导航：组名小号大写；没选中的字淡，悬停变亮，当前项最亮。每组左边一条 1px 虚线从组顶走到当前项、用 6px 弯钩拐进去，悬停另一项时以淡色画一条到悬停项，切换时 200ms 滑过去。顶上过滤框（Mod+K 聚焦：经 useHotkeys 登记在快捷键注册表里，只认这一个组合、Ctrl+Shift+K 不拦，页上别处登记了 Mod+K 就让给它；searchHotkey 改键或给 null 关掉；Enter 打开第一项，Esc 清空），底部淡出。照 rareui.com 组件站左栏（2026-11-17 实测），实现原创。件不管路由：链接给 href，当前项由调用方传。轨迹颜色走 --k-sidenav-trail，默认品牌橙。',
  exports: ['SideNav'],
  props: [
    {
      part: 'SideNav',
      rows: [
        {
          name: 'groups',
          type: 'SideNavGroup[]',
          desc: '{ id, title, items: { id, label, href, keywords?, title? }[] }；keywords 只用来搜。',
        },
        { name: 'current', type: 'string', desc: '当前项的 id；轨迹画到它。' },
        { name: 'header', type: 'ReactNode', desc: '顶部（品牌、面包屑、收起按钮）。' },
        { name: 'footer', type: 'ReactNode', desc: '底部。' },
        {
          name: 'labels',
          type: '{ search?, empty? }',
          desc: '过滤框的占位与读屏名（不给就没有过滤框）、过滤没有结果时的文字；旧名 searchLabel / emptyLabel 留一个版本。',
        },
      ],
    },
  ],
  states: [
    '当前项：最亮，轨迹用 --k-sidenav-trail',
    '悬停：变亮，淡色轨迹画到悬停项',
    '过滤中：没命中的组整组隐藏，全没命中显示 emptyLabel',
  ],
  donts: ['不要一组放太多项：超过二十来项拆组', '不要把轨迹颜色设成跟正文一样亮：它是指引，不是内容'],
  composition: 'SideNav\n  头部（header）\n  过滤框\n  分组 × n（组名、轨迹、链接）\n  底部（footer）',
  keys: [
    ['Mod+K（Mac 是 ⌘K，别处 Ctrl+K）', '聚焦过滤框（经快捷键注册表；searchHotkey 可改）'],
    ['Enter', '在过滤框里：打开第一项'],
    ['Esc', '在过滤框里：清空'],
  ],
  guidance: {
    aliases: ['Sidebar', 'Vertical navigation', 'Navigation rail', 'Nav drawer'],
    use: ['应用里页面多、要分组列出并能搜索。', '要一直看着自己在哪一页，当前项始终高亮。'],
    avoid: ['同一页里切视图，用 tabs。', '少于五六个入口，放顶部工具条更省地方。'],
    a11y: [
      '外层是 nav，读屏名取自 aria-label。',
      '当前项带 aria-current="page"。',
      '搜索框有自己的 aria-label；按键提示（Mac 是 ⌘K，别处 Ctrl+K）与图标对读屏隐藏。',
      '聚焦搜索的 Mod+K 经 useHotkeys 登记（#87），快捷键总览里列得出；只认这一个组合，Ctrl+Shift+K 这类留给别人。页里要把 Mod+K 给命令面板时，在更近的注册表（挂在 document 上）或非 global 作用域里登记就盖过它，或给 searchHotkey={null}。',
    ],
  },
} satisfies DocPage
