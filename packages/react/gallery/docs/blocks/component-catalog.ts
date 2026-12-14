// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2020,
  id: 'component-catalog',
  group: 'blocks',
  cardHeight: 620,
  title: 'ComponentCatalog 添加组件',
  summary:
    'PanelTabs 的「+」打开的目录（照 OKX 的「添加组件」抽屉，2026-11-19 实测）：标题与「重置布局」、一句说明、搜索框、类别页签，下面按类别分组的卡片，每张一个缩略图加名字；已在工作区里的打勾，当前品种用不了的置灰并写明原因；卡片可拖（带 CATALOG_ITEM_MIME）。variant="menu"（2026-11-26，OKX 页签栏「+」垂下来的清单）是紧凑样式：没有标题、搜索与类别页签，每类一个可折叠标题，每行名字加右边的「+」，已添加的与不可用的置灰、悬停或聚焦时用提示说明原因（已添加写 labels.inUse，不可用写条目自带的 unavailable）。我们加的：搜索（名字与别名）、最前面一组「推荐」：宿主按当前品种与市场包标 recommended，或组件自己声明 pairsWith（适合放在哪种组件旁边），传入 context（当前页签的 kind）后自动推荐，已在用的不再推荐。点卡片回调 onToggle（加或移除）。没给缩略图时按 kind 画一张示意。只是目录本身，放进 Sheet 还是侧栏由宿主定。',
  exports: ['ComponentCatalog', 'CATALOG_ITEM_MIME', 'groupCatalog'],
  propParts: [{ part: 'ComponentCatalog' }],
  states: [
    'variant="menu"：每类一个标题按钮（aria-expanded），点开合；行是名字加「+」，点一行只添加（onToggle(id, true)）；灰的行点了没反应，悬停与键盘聚焦都出提示。',
    '没搜索、没选类别：先「推荐」一组，再按类别各一组；推荐过的不在类别里重复出现。',
    '选了类别：只看这一类，没有「推荐」。',
    '在搜索：按名字与别名筛，不分「推荐」；搜不到写 labels.empty。',
    '已在工作区：缩略图上盖一层并打勾，名字加粗，aria-pressed=true；再点是移除。',
    '用不了：整张置灰、不可拖、点了不回调，名字下面写原因。',
  ],
  donts: [
    '缩略图是示意，不要拿它当真实数据的预览；要真截图由宿主经 thumbnails 传。',
    '不要把「用不了」的项直接藏掉：留着并写原因，用户才知道有这个组件、为什么现在加不了。',
    '「重置布局」是不可撤的，宿主要自己再确认一次（HoldToConfirm 或对话框）。',
    'menu 样式不要塞缩略图与搜索：要那些用抽屉样式；menu 里组件超过三十个就该换抽屉。',
  ],
  composition:
    'ComponentCatalog\n  标题 · Button（重置布局）\n  Input（搜索）\n  Tabs · TabsList line（类别）\n  分组 · 卡片（button aria-pressed：缩略图 · 名字 · 原因）',
  keys: [
    ['Tab', '搜索框、类别页签、各卡片，依次走；menu 样式是各分组标题与各行'],
    ['← →', '在类别页签间移动'],
    ['Enter / 空格', '在卡片上加进工作区或移除；menu 样式里在分组标题上开合、在行上添加（灰的行只出提示）'],
  ],
  guidance: {
    aliases: ['Add widget', 'Widget gallery', 'Component picker', '添加组件', '组件库', '小组件目录'],
    use: [
      '「推荐」有两个来源：宿主按当前品种的市场（永续才有资金费率、股票才有公司资料）与装了的市场包标 recommended；组件自己声明 pairsWith（订单表、成交明细适合放在 K 线旁边），传入 context 后自动推荐。已经在工作区里的不再推荐。',
      '用不了的组件留在目录里、置灰、写原因（「仅股票」「需要连接账户」），不藏。',
      '已在工作区的打勾；再点一次是移除，所以目录同时是这个工作区的组件清单。',
      '类别不超过五个；组件多了靠搜索，别名（英文名、行话）放进 keywords。',
      '两种样式（2026-11-26，OKX 页签栏「+」）：drawer 默认，放进 Sheet 或侧栏，有搜索、类别页签与缩略图；menu 是从「+」垂下来的紧凑清单，放进 Popover，宽 200 到 240，最多三十个组件。',
      'menu 的版式：每类一个可折叠标题（caption 字号、次要色，带小箭头，默认全开）；每行 32 高，名字在左、「+」在右；点一行只添加，要移除走 PanelTabs 上的「×」。',
      'menu 里已添加与不可用的行置灰（不透明度 0.6）、保持可聚焦：悬停与键盘聚焦在右侧出提示，已添加写 labels.inUse（「已添加此组件」），不可用写条目的 unavailable（「组件不适用于当前市场」）。组件在整个工作区只放一份，所以已添加的不能再点。',
    ],
    avoid: ['不要在目录里放组件的设置；加进去以后在面板自己的设置里改。'],
    a11y: [
      'menu 样式：整件是 role=group（读屏名取 labels.title）；分组标题是 h3 里的按钮，aria-expanded 与 aria-controls 指到它的列表，收起的列表是 hidden；行是 ul > li 里的原生按钮。',
      '灰的行是 aria-disabled 而不是 disabled（要能聚焦才看得到提示），读屏名是「名字 · 原因」，提示只是给看得见的人再说一遍。',
      '卡片是 aria-pressed 的按钮，读屏名是组件名，已在工作区的加上 labels.inUse；置灰的是 aria-disabled 并带原因。',
      '缩略图对读屏隐藏。',
    ],
  },
} satisfies DocPage
