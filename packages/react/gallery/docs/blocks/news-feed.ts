// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1230,
  id: 'news-feed',
  group: 'blocks',
  cardHeight: 560,
  title: 'NewsFeed 新闻流',
  summary:
    '快讯与要闻的流：列表（时间、来源、标题、相关品种胶囊、重要标记）与卡片网格（来源 + 时间、标题、两行摘要、胶囊）两种排法；顶上频道分段、来源多选、关键词搜索、暂停。新到的不打断阅读：在顶部且没暂停时淡入插入，否则出「n 条新消息」，点了才插入。功能参照 TradingView News Flow 帮助页（只读到：新闻集中在一处、可设多种过滤）与 uiarc.dev 的卡片结构（待核对），实现原创。演示数据是虚构的。',
  exports: ['NewsFeed'],
  props: [
    {
      part: 'NewsFeed',
      note: '筛选与排法的状态在件内；数据、频道、来源、文字、当前时间都由调用方传，件不认识任何应用。高度由外层给（件撑满外层，列表自己滚）。',
      rows: [
        {
          name: 'items',
          type: 'NewsItem[]',
          desc: '{ id, time（毫秒）, channel, source, title, summary?, symbols?: {code, name?}[], important?, href?, tags?: { label, tone? }[], sourcesCount?, alsoFrom?: string[] }。传入顺序不用排，件按时间新的在前（给了 groupBy 就保持传入的顺序）；新出现的 id 算「新消息」（分页时比已显示最新一条还旧的是翻页来的，直接接在底部）。',
        },
        {
          name: 'channels',
          type: '{ value: string; label: string }[]',
          desc: '频道分段；「全部」由件加在最前，字是 labels.all。',
        },
        {
          name: 'sources',
          type: '{ value: string; label: string }[]',
          desc: '来源多选芯片；一个都不选 = 全部来源。',
        },
        { name: 'now', type: 'number', desc: '当前毫秒时间：相对时间按它算，调用方定时更新（件不在渲染里取时间）。' },
        {
          name: 'labels',
          type: 'NewsFeedLabels',
          desc: '全部文字：all、feed、channels、sources、clearSources、search、layout、layoutList、layoutCard、pause、resume、important、empty，以及 newItems(n)、ago(秒)、absolute(时间)。包里没有语言。',
        },
        { name: 'defaultLayout', type: "'list' | 'card'", desc: '起始排法，默认 list。' },
        {
          name: 'facets',
          type: 'NewsFacet[]',
          desc: '组合过滤（照 TradingView News Flow，主会话 2026-11-15 实测）：{ key, label, options, single?, shown? }；条目用 NewsItem.facets 带取值。每个分面一个胶囊，浮层里复选、可重置、可移除，「+ 添加过滤」再加；取值之间「或」，分面之间「且」。需要 labels.facets 的文字。',
        },
        {
          name: 'categories / onCategoriesChange / NewsItem.category / labels.categories',
          type: '{ value, label }[] / (values) => void / string / string',
          desc: '类别筛选：条目带 category，来源行下面多一行类别芯片（多选，复用 ChipGroup，不选是全部，选了之后没带类别的条目被筛掉）；不传 categories 或没写 labels.categories（读屏名，labels.clearCategories 是清除钮）就没有这一行。',
        },
        { name: 'selected', type: 'string | null', desc: '阅读窗开着的那条：行底色加深。' },
        {
          name: 'onSymbolSelect',
          type: '(symbol, item) => void',
          desc: '点品种胶囊（旧名 onSymbolPick 留一个版本）。',
        },
        {
          name: 'reader',
          type: '(item, { close }) => ReactNode',
          desc: '给了就是左列表右阅读窗的并排排法（照 TradingView News Flow，主会话 2026-11-15 实测）：点标题打开这一条，返回的节点（一般是 NewsReader）画在右边，选中行底色加深；件的宽度不到 900px 时阅读窗改成盖在列表上的浮层。',
        },
        {
          name: 'views / view / onViewChange / onSaveView',
          type: 'ViewOption[] / string / (key) => void / () => void',
          desc: '标题行的已保存过滤视图下拉（Full feed 那样）；需要 labels.views。切换与另存由调用方处理，一般换 key 让件里的过滤状态重置。',
        },
        {
          name: 'symbolStyle',
          type: "'stack' | 'chips'",
          default: "'stack'",
          desc: '相关品种：stack = 重叠的一排徽标（悬停出代码与名称），chips = 带代码的胶囊。',
        },
        {
          name: 'NewsItem.readMinutes / labels.read / labels.collapse',
          type: 'number / (n) => string / string',
          desc: '条目写「n 分钟阅读」（labels.read 与 readMinutes 都有才写）；labels.collapse 给了，标题行右边有收起 / 展开过滤区的按钮。',
        },
        {
          name: 'itemActions',
          type: '(item) => RowAction[]',
          desc: '每条的快捷操作：悬停出前几颗图标按钮，右键出同一份菜单；读屏名在 labels.itemActions（旧名 itemActionsLabel）。',
        },
        {
          name: 'onSelect',
          type: '(item) => void',
          desc: '选中一条：给了，标题是按钮；没给而条目有 href，标题是新窗口链接（旧名 onOpen 留一个版本）。',
        },
        {
          name: 'onChannelChange / onSourcesChange / onPausedChange',
          type: 'callback',
          desc: '筛选或暂停变了通知调用方（可选）。',
        },
        {
          name: 'filtering',
          type: "'internal' | 'external'",
          default: "'internal'",
          desc: 'internal：件用自己的过滤条筛 items（老行为，一点没变）。external：件不筛，只画传进来的 items，过滤条只把用户的选择报给 onFilterChange，由调用方（服务端分页）按条件取回条目；新条目整批换进来时回到顶部，不算「新消息」。',
        },
        {
          name: 'filter / onFilterChange',
          type: 'NewsFilter / (filter: NewsFilter) => void',
          desc: '过滤条的值 { channel, sources, query, categories?, facets? }：给了就是受控（两种 filtering 都一样），不给件自己存。onFilterChange 总是回整份、字段给全；external 时搜索框每敲一个字都回调，防抖由调用方做。',
        },
        {
          name: 'NewsItem.tags',
          type: '{ label: string; tone?: "neutral" | "info" | "warn" }[]',
          desc: '画在标题后面的标签，纯文本，默认 neutral。只有三档语气，没有 up / down：涨跌色给新闻标签用，读起来就是价格判断（方向只写字：利好 / 利空 / 中性 / 未标）。虚拟列表的行高把标签的宽算进去。',
        },
        {
          name: 'NewsItem.sourcesCount / NewsItem.alsoFrom / labels.sourceCount / labels.alsoFrom',
          type: 'number / string[] / (n) => string / (names) => string',
          desc: 'sourcesCount 大于 1 才在标题后写 labels.sourceCount(n)（默认英文「n sources」）；alsoFrom 给了，这段字可聚焦，悬停或聚焦出提示 labels.alsoFrom(names)（默认「Also from A, B」）。注意 labels.sources 是来源芯片组的读屏名，不是来源数。',
        },
        {
          name: 'onEndReached / endState / labels.end',
          type: "() => void / 'more' | 'loading' | 'end' | { error: ReactNode; retry: () => void } / { loadingMore?, endReached?, retry? }",
          desc: '滚到底加载：底部那一行进了视野（离底 400px 内，待定）且 endState 是 more（或没给）就调 onEndReached；调用方取页时把 endState 设成 loading，取到了设回 more 或 end，失败设成 { error, retry }。loading 写转圈与 labels.end.loadingMore，end 写 endReached，error 写原因与重试钮；文字默认英文。都不给就没有这一行。用 IntersectionObserver 盯底部的哨兵，不挂 scroll 监听。',
        },
        {
          name: 'groupBy',
          type: '(item) => { key: string; label: ReactNode; count?: number }',
          desc: '连续同组键的一段前面出一个小标题（role=heading，aria-level 3，高 24px），count 写在旁边，由调用方给（件里可能只有这组的一部分）。组序由调用方排好，所以给了 groupBy 件不按时间排序；组键隔开又回来就再出一个小标题。小标题不占 aria-posinset。',
        },
        {
          name: 'chrome',
          type: "'full' | 'bare'",
          default: "'full'",
          desc: 'bare 只画列表（加「n 条新消息」与读屏播报）：没有标题行、频道、搜索、排法、暂停与过滤区，给侧栏用；行本身照旧（来源、标签、品种都在）。',
        },
      ],
    },
  ],
  states: [
    '在顶部、没暂停：新条目直接淡入插入。',
    '滚离顶部或已暂停：顶上出「n 条新消息」（只数符合当前筛选的），点了才插入并回到顶部。',
    '时间是相对的（3 分钟前），悬停出绝对时间；重要条目有琥珀小方块，读屏名「重要」。',
    '筛选没有命中：写 labels.empty。',
    '底部（endState）：more 是看不见的哨兵，loading 转圈，end 写「到底了」（列表空着时不写），error 写原因和重试。',
  ],
  donts: [
    '不要在件里取当前时间：传 now。',
    '不要用橙色标重要：橙色留给数据，重要标记是琥珀。',
    '不要拿涨跌色画标签：tone 只有 neutral / info / warn。',
    '不要在 external 时再自己筛一遍：条件交给服务端，件里不再筛。',
    '取页期间不要把 endState 留在 more：同一页会被要两次，要设成 loading。',
  ],
  composition:
    'NewsFeed\n  顶行：频道 ToggleGroup、搜索 Input、排法 ToggleGroup、暂停按钮\n  来源 ChipGroup\n  「n 条新消息」按钮\n  ol\n    li × 条目：来源、time、重要标记、标题、摘要（卡片）、品种胶囊（SymbolMark）',
  keys: [
    ['Tab', '在频道、搜索、排法、暂停、来源芯片、新消息按钮、标题、胶囊间移动'],
    ['Enter / Space', '触发当前按钮'],
  ],
  guidance: {
    aliases: ['Activity feed', 'Ticker', 'Newsfeed', 'Live stream'],
    use: [
      '滚动区同样留滚动条位置（scrollbar-gutter: stable），新闻条数从几条到几百条，卡片宽度不跳。虚拟列表自己定位，不加 overflow-anchor。',
      '实时滚入的消息流，要筛选、暂停、搜索。',
      '用户滚离顶部时不被新消息打断。',
      '新消息到达：用户在顶部时直接插入并高亮 1.2 秒，滚离顶部（或已暂停）只在顶上计数「n 条新消息」，点了再合入、高亮并回到顶部；列表与卡片一样，虚拟列表插入时看着的那条不动。',
      '列表标题最多折两行；超过 50 条自动虚拟滚动，行高按标题折行预先算（标签与来源数占的宽也算），滚动不跳。',
      '服务端分页的数据（新闻库、几万条以上的历史）：filtering="external"，件不筛，过滤条受控（filter + onFilterChange），条件交给服务端；滚到底用 onEndReached 取下一页，取页期间 endState 设成 loading，失败给 { error, retry }。条件一换整批换条目、回到顶部，不冒「新消息」。',
      '标的胶囊可带现在的涨跌幅（symbols[].change，调用方给，件不取行情，#272）：chips 样式在代码后写带符号的两位百分比，颜色读 --pnl-up / --pnl-down（这是价格事实，不是方向判断），写成 0.00% 的不上色；null 写「—」；stack 样式不写字，涨跌幅进读屏名与悬停。涨跌色只给这里，标签照旧中性。',
      '方向只写字：利好 / 利空 / 中性 / 未标，放进 tags，tone 用 neutral。标签一律不用涨跌色（tone 只有 neutral / info / warn）：红绿在新闻上读起来就是价格判断，不是新闻的性质。',
      '合并了几家报道：sourcesCount 大于 1 才写「n 源」（labels.sourceCount），alsoFrom 放另外几家的名字，悬停或聚焦时出；只给名字，不带链接。',
      '侧栏里放同一份数据：chrome="bare" 去掉标题行与过滤区，groupBy 按类型或日期分段出小标题（组序、条数由调用方给）。',
      '1 万条以内用虚拟列表：只画看得见的行加上下各 8 行预渲染，DOM 里一直是几十行；每帧滚 120px 的实测（2026-11-27，2 核无头 Chrome，软件渲染）p50 16.5ms、p95 约 22ms，目标 p95 ≤ 16.7ms，没达到，待定（同机的纯 div 滚动 p95 17ms）。',
    ],
    avoid: [
      '要读全文，点进 news-reader。',
      '外部筛选时不要再在件里筛一遍，也不要在 filter 回调里把整批 items 换成别的结构。',
      '几万条以上一次全塞进 items：分页取（onEndReached），件里最多放到 1 万条（实测过的量），再多先加筛选。',
    ],
    a11y: [
      '外层是 section，读屏名取自 labels.feed。',
      '新消息到达由一个 role=status、aria-live=polite 的隐藏播报读条数（labels.newItems），不逐条读。',
      '暂停按钮带 aria-pressed，折叠按钮带 aria-expanded。',
      '重要条目的琥珀方块读屏名是「重要」，不只靠颜色。',
      '时间悬停给绝对时间。',
      '虚拟滚动时每行带 aria-setsize、aria-posinset，读屏知道总条数；分组小标题不占条数。',
      '分组小标题是 role=heading（aria-level 3）；来源数有 alsoFrom 时可用 Tab 聚焦，聚焦与悬停都出提示。',
      '底部那一行：loading 与 end 是 role=status，error 是 role=alert；more 的哨兵对读屏隐藏。',
      '标签是纯文字，语气只是配色：意思都在字里，不靠颜色。',
    ],
  },
} satisfies DocPage
