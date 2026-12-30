// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { WorkspaceLibrary, type WorkspaceEntry } from '../../src/blocks'
import { ToggleGroup, ToggleGroupItem } from '../../src/index'

const labels = {
  toolCount: (n: number) => n + ' 个工具',
  search: '搜模板、面板或工具',
  all: '全部',
  favorites: '已收藏',
  sort: '排序',
  view: '显示方式',
  cards: '卡片',
  list: '列表',
  empty: '没有匹配的结果',
  clear: '清除筛选',
  apply: '加入工作区',
  offline: '尚未连接数据源',
  featured: '精选',
  shuffle: '换一批',
  inUse: '已添加',
  orders: {
    recommended: '推荐',
    recent: '最近用过',
    name: '名称',
    shuffle: '随机',
    category: '分组',
    tools: '工具数',
    created: '最新',
    updated: '最近更新',
    match: '最匹配',
  },
}
const categories = [
  { id: 'open', name: '盘前' },
  { id: 'live', name: '盘中' },
  { id: 'close', name: '盘后' },
]
const templates: WorkspaceEntry[] = [
  {
    id: 'auction',
    name: '竞价观察',
    category: 'open',
    description: '集合竞价与隔夜消息',
    market: 'A 股',
    cells: [
      { x: 0, y: 0, width: 2, height: 2, label: '竞价' },
      { x: 2, y: 0, width: 1, height: 1, label: '快讯' },
      { x: 2, y: 1, width: 1, height: 1, label: '自选' },
    ],
  },
  {
    id: 'flow',
    name: '板块轮动',
    category: 'live',
    description: '轮动强度与分时走势',
    market: 'A 股',
    cells: [
      { x: 0, y: 0, width: 3, height: 1, label: '板块' },
      { x: 0, y: 1, width: 1, height: 1, label: '排名' },
      { x: 1, y: 1, width: 2, height: 1, label: '分时' },
    ],
  },
  {
    id: 'review',
    name: '席位复盘',
    category: 'close',
    description: '活跃席位与成交分布',
    market: 'A 股',
    cells: [
      { x: 0, y: 0, width: 1, height: 1, label: '龙虎榜' },
      { x: 1, y: 0, width: 1, height: 1, label: '席位' },
    ],
  },
  {
    id: 'desk',
    name: '交易工作台',
    category: 'live',
    description: '报价、深度与委托',
    market: '交易所',
    cells: [
      { x: 0, y: 0, width: 2, height: 2, label: '图表' },
      { x: 2, y: 0, width: 1, height: 3, label: '深度' },
      { x: 0, y: 2, width: 2, height: 1, label: '委托' },
    ],
  },
  {
    id: 'news',
    name: '开盘简报',
    category: 'open',
    description: '公告与盘前事件',
    market: '通用',
    cells: [
      { x: 0, y: 0, width: 1, height: 1, label: '公告' },
      { x: 0, y: 1, width: 1, height: 1, label: '日历' },
    ],
  },
  {
    id: 'account',
    name: '账户复盘',
    category: 'close',
    description: '净值走势与风险归因',
    market: '通用',
    cells: [
      { x: 0, y: 0, width: 2, height: 1, label: '净值' },
      { x: 2, y: 0, width: 1, height: 1, label: '风险' },
    ],
  },
]
const panels: WorkspaceEntry[] = [
  { id: 'watch', code: 'WL', name: '自选列表', description: '查看当前工作区的自选分组', category: 'open' },
  { id: 'depth', code: 'DOM', name: '深度盘口', description: '分档查看挂单数量', category: 'live' },
  {
    id: 'rank',
    code: 'LHB',
    name: '龙虎榜',
    description: '查看营业部成交排名',
    category: 'close',
    unavailable: '仅支持 A 股',
  },
]
export function WorkspaceLibraryUsage() {
  const [showCase, setShowCase] = useState(false)
  const [mode, setMode] = useState('templates')
  const [items, setItems] = useState(templates)
  const [added, setAdded] = useState<string[]>([])
  const [result, setResult] = useState('')
  const panel = mode === 'panels'
  return (
    <div className="gal-stack" style={{ width: '100%', maxWidth: 800 }}>
      <ToggleGroup
        size="sm"
        aria-label="目录类型"
        value={mode}
        onValueChange={(v) => {
          if (v) {
            setMode(v)
            setResult('')
          }
        }}
      >
        <ToggleGroupItem value="templates">工作区模板</ToggleGroupItem>
        <ToggleGroupItem value="panels">添加面板</ToggleGroupItem>
      </ToggleGroup>
      <WorkspaceLibrary
        key={mode}
        items={panel ? panels.map((p) => ({ ...p, inUse: added.includes(p.id) })) : items}
        categories={categories}
        labels={labels}
        onFavorite={
          panel
            ? undefined
            : (id, favorite) => setItems((old) => old.map((i) => (i.id === id ? { ...i, favorite } : i)))
        }
        formatTime={(n) => new Date(n).toLocaleTimeString('zh-CN')}
        preview={panel ? (item) => (item.id === 'watch' ? <p>当前自选列表为空</p> : null) : undefined}
        onApply={(item) => {
          if (panel) setAdded((old) => [...old, item.id])
          else {
            const lastUsed = Date.now()
            setItems((old) => old.map((i) => (i.id === item.id ? { ...i, lastUsed } : i)))
          }
          setResult((panel ? '已添加 ' : '已选择 ') + item.name)
        }}
      />
      <span role="status" className="gal-note">
        {result || '示例工作区 · 收藏和最近使用只保留在当前示例中'}
      </span>
      <details onToggle={(e) => setShowCase(e.currentTarget.open)}>
        <summary>窄屏与长模板名</summary>
        {showCase && <WorkspaceLibraryWorst />}
      </details>
    </div>
  )
}

export function WorkspaceLibraryWorst() {
  const [chosen, setChosen] = useState('')
  const items = Array.from({ length: 24 }, (_, i) => ({
    ...templates[i % templates.length]!,
    id: 'plan-' + i,
    name: '多策略执行复盘与跨市场归因 · 账户组 ' + (i + 1),
    description: '成交、费用和目标权重 · execution-review-multimarket-20261231-' + i,
  }))
  return (
    <div style={{ width: '100%', maxWidth: 360 }}>
      <WorkspaceLibrary
        items={items}
        categories={categories}
        labels={labels}
        onApply={(item) => setChosen(item.name)}
      />
      {chosen && <output>{chosen}</output>}
    </div>
  )
}
