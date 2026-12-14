// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1010,
  id: 'data-grid',
  group: 'blocks',
  cardHeight: 520,
  title: 'DataGrid 数据表',
  summary:
    '拼面板用的数据表：TanStack Table 管排序、列宽、顺序、显隐，虚拟滚动只画看得见的行；列声明一个类型（价格、数量、盈亏、涨跌幅、方向、时间、品种……），格式化、对齐、着色、排序由类型给。列的状态受控（调用方存）；应用的能力经 DataGridHost 注入。',
  exports: [
    'DataGrid',
    'DataGridHostProvider',
    'tableCsv',
    'ColumnPicker',
    'usePersistedState',
    'readPersisted',
    'useSavedViews',
    'reorderColumn',
    'moveColumn',
    'setColumnVisible',
    'setColumnFixed',
    'applyColumnSet',
    'activeColumnSet',
    'useRowOrder',
    'moveRows',
    'moveRowsBy',
    'normalizeOrder',
    'expandMoving',
    'applyRowOrder',
    'mergeVisibleOrder',
  ],
  propParts: [
    {
      part: 'DataGrid',
      note: '示例数据写死在页里，不是行情。行高档：compact 20、default 24、relaxed 32（面板密表）、comfortable 40（整页表，表头 48、正文 14px、默认行间线，#90）。没有 DataGridHost 时能点、能排序、能键盘选行，只是没有快捷键与标准右键项。',
    },
    {
      part: '列类型 ColumnType',
      note: '数字类默认靠右，用等宽数字；pnl、change、side 用 ToneText 跟 data-updown 着色（红涨绿跌时互换）。bar 是以 0 为中线的居中条（正在右用涨色、负在左用跌色，长度按本列绝对值最大者归一，数字写在条旁；format 的 digits 与 suffix 同 pnl）。pill 是一格多枚短标签（值是字符串或 { label, tone } 的数组，tone 只有 up / down / muted / accent 四种，不传色值），一行放不下的按格子宽度收成「+n」、悬停的 title 写全部，format.maxPills 可再限个数。progress 是分子 / 分母加一条 3px 细条（值是 { done, total } 或 [done, total]，分母不是正数不画条，排序按比例）。任何列都可以再声明 heat: { domain, rank? }：格子底色按值深浅（跨 0 的 domain 里正数用涨色、负数用跌色，不跨 0 的按单边从最小到最大），rank 给了就在格子右上角写名次小字，不占行高行宽；颜色只由 token 给，不传色值。#90 新增 percent、compact（K/M/B/T 或 万/亿）、rating、spark、range、date，复用 RatingText、Sparkline、RangeBar；bar 给了 format.barMax 改画单边中性横条（满格 = barMax，给相对成交量这类有大小没正负的量）；分类标签用 pill；format.unit 写小字单位。',
    },
    {
      part: 'DataGridHost（经 DataGridHostProvider 提供）',
      symbol: 'DataGridHost',
      note: '应用才有的能力；包里不带语言，文案都是宿主经 labels（DataGridLabels）传的；旧名 texts / DataGridTexts 留一个版本（G6）。',
    },
    {
      part: 'ColumnPicker',
      symbol: 'ColumnPicker',
      note: '触发按钮加弹层：上面列集芯片（整套列一键切换，亮着哪个由看得见的列恰好等于它的列推出来），下面逐列勾选。不存状态，layout 受控；最后一列看得见的不许藏。',
    },
    {
      part: 'usePersistedState(key, initial, { version, storage?, validate? })',
      note: '像 useState，值存进存储（默认 localStorage，读写包 try/catch）；版本不符、坏了、validate 不过都当没存过，不写迁移。返回 [值, 设值, 重置]。',
    },
    {
      part: 'readPersisted(key, { version, storage?, validate? })',
      note: '读 usePersistedState 存的值；没有、坏了、版本不符、validate 不过都返回 undefined。',
    },
    {
      part: 'useSavedViews({ key, version, storage?, recentLimit? })',
      note: '命名视图的快照仓库（值由调用方定，件只当不透明 JSON）：saveAs 另存、save 覆盖、remove、setDefault、use（记进最近并返回值）、recent、exportJson / importJson。',
    },
    {
      part: 'reorderColumn / moveColumn / setColumnVisible / setColumnFixed / applyColumnSet / activeColumnSet',
      note: '列摆法（layout）的纯函数，列头菜单、拖动重排与 ColumnPicker 用的同一份，都返回新数组。reorderColumn(layout, from, to) 拖到目标位置；moveColumn(layout, id, ±1) 跳过藏起来的列移一格；setColumnVisible 不许藏最后一列；setColumnFixed 固定的列挨着排在最前；applyColumnSet(layout, columns) 套列集；activeColumnSet(layout, sets) 返回看得见的列恰好等于的那个列集 id。',
    },
    {
      part: 'useRowOrder({ ids, value?, defaultValue?, onValueChange?, isSection? })',
      note: '手动行序（#77 G7，照 TradingView 自选表拖放排序）：返回 order、move(ids, before)、moveBy(ids, ±1)、reset 与 gridProps（rowOrder、onRowOrderChange，直接摊到 DataGrid 上）。要存盘把 value 接 usePersistedState。DataGrid 上配 rowSection 就有分节标题行：拖标题带整节走。',
    },
    {
      part: 'moveRows / moveRowsBy / normalizeOrder / expandMoving / applyRowOrder / mergeVisibleOrder',
      note: '行序的纯函数：moveRows(order, ids, before | null, isSection?) 挪到某行之前或最后、多选保持相对次序、拖整节时落点吸到节边界；moveRowsBy 上下一格（普通行跨过标题就换节，整节跨过相邻一节）；normalizeOrder 去掉不在的行、新行接最后；mergeVisibleOrder 过滤中挪完填回整份次序，藏起来的行不动（DataGrid 给了 rowOrder 时自己做）。',
    },
    {
      part: 'tableCsv(header, rows)',
      symbol: 'tableCsv',
      note: '导出的 CSV：含逗号、引号、换行的格子加引号，公式开头的补单引号。',
    },
  ],
  states: [
    '无行：显示 emptyText 或空白，表头仍在。',
    '有选中行：一整行底色，Esc 清掉。',
    '有选中行且给了 selectionActions（#355）：表头原地换成选中栏「N 已选」（labels.selectedCount，默认复用 selectedRows）+ 批量操作 + 清除（labels.clearSelection），同高叠放，表体不动；清空后退回表头。',
    '键盘所在行：焦点环；排序列：表头带升降箭头。',
    '只读（interactive=false）：table 语义，表头不是按钮。',
    '子行：有子行的行带 aria-expanded（true 摊开、false 收起）；没有子行的行没有这个属性，按 → 没反应。',
    '分节（rowSection）：标题行跨满整行，左端三角收起 / 展开（collapsedSections 受控或 defaultCollapsedSections 不受控），写这一节的行数，sectionAggregates 按列写组内汇总（对齐到列下，聚合同表尾 summary），sectionSummary 是靠右的自由槽；表尾 summary 只算数据行；收起的节只留标题行，挪它时藏着的行跟着走。按列排序时标题行不参与排序，各节里的行在节内排（照 TradingView 自选表）。',
    'custom 列没有 text 时复制与导出是空字；有按钮的格子别指望整行点击。',
    '列优先级（standard 与 hero 分量，有表头）：可见列放不下容器时按 GridColumn.priority 从低到高收起（没写的按声明顺序，第一列 1、第二列 2……），至少留两列，固定在左边的列不收；表头右端出「+N 列」胶囊（文案 texts.moreColumns，默认英文 +N cols），点了切成横向滚动、显示全部列，胶囊变 texts.collapseColumns，再点收起。出胶囊时表头与数据行在右端让出它的宽度，不盖住最后一列（stretch 的表，保留的列撑满的是容器宽减胶囊宽）。状态只在组件里，不存；容器变宽放得下了胶囊就消失。只影响显示：复制与导出仍是全部可见列。compact 分量与不画表头的表不走这一套；collapseColumns={false} 关掉，一直横向滚动。',
  ],
  donts: [
    '不要把例子里的数据当真实行情；调用方要传真实行。',
    '不要为了放进窄容器自己去藏列或截断：给列写 priority，放不下的由表收起并写出收了几列。',
    '不要给数值列自己写 text-align；列类型决定对齐。',
    '不要靠颜色以外没有符号的方式表达涨跌。',
    '不要在 custom 列里重画 price、pnl 这类有类型的格子；有类型的用类型，custom 留给类型表达不了的。',
    '不要把整张子表塞进子行；子行放一两段说明或一个表单，更多的另开页面。',
  ],
  composition:
    'DataGrid\n  ContextMenu（行与空白处的右键菜单）\n  表头行（列头按钮、拖动把手）\n  选中栏（selectionActions：N 已选 · 批量操作 · 清除，叠在表头上）\n  虚拟滚动的行（单元格：文字 | ToneText | 品种两段 | 调用方 render / cell）\n  子行（renderSubRow，展开的行后面）\n  foot',
  keys: [
    ['↑ / ↓', '移一行；Home / End 到头尾'],
    ['Enter', '打开键盘所在的行（onOpen）'],
    ['→ / ←', '展开 / 收起键盘所在行的子行（renderSubRow）；在分节标题行上展开 / 收起这一节'],
    ['Enter（分节标题行）', '收起 / 展开这一节'],
    ['Shift / Ctrl 点击', '选一段 / 点选加减'],
    ['Esc', '清掉选择（右键菜单开着时归菜单）；在选中栏里按也一样，焦点回到表格'],
    ['Ctrl / ⌘+A', '全选（宿主键位表占了这个键时归宿主）'],
    ['列头右键', '列头菜单：排序、固定、隐藏、左右移、重置列'],
    ['拖动列头', '重排列（放在目标列的位置）'],
    ['拖动行', '挪行（给了 onRowOrderChange、没按列排序时；选中的几行一起走；拖到一半 Esc 取消）'],
    ['Alt+↑ / Alt+↓', '把选中的行（没选就是键盘所在的行）上下挪一格；按列排序时读出原因'],
    ['菜单键 / Shift+F10', '开右键菜单（宿主的 matchKey 提供）'],
    ['Ctrl+C / Ctrl+S / Ctrl+R', '复制所选行 / 导出 CSV / 重置列（宿主的键位表）'],
  ],
} satisfies DocPage
