// SPDX-License-Identifier: MIT
// A 股分析格子（用户 2026-12-06 定的方向：分析模块用现成件组装、行为拟物、克制可读）。三格：主线排行、情绪、盘中异动。
// 全部用包里的件拼：外框 PanelFrame，排布 Sidebar / Stack，表 BoardStrengthRank（行内 HeatStrip + 可展开明细）与 DataGrid，
// 情绪 SentimentGauge（hero 分量、往日刻度、小读数），异动 MoveFeed，口径收进 Popover。页里不写一次性样式，只有排布原语。
// 演示数据全是编的（成员名「示例甲」…），题材名只是概念名，不是行情。
import { Info } from 'lucide-react'
import { useLayoutEffect, useState } from 'react'
import {
  BoardStrengthRank,
  DataGrid,
  PanelFrame,
  PanelFrameBody,
  PanelFrameHeader,
  type BoardStrength,
  type BoardStrengthRankLabels,
  type GridColumn,
  type GridColumnLayout,
  type RankedBoard,
} from '../../src/blocks'
import {
  LimitStatus,
  MoveFeed,
  SentimentGauge,
  StreakBadge,
  type LimitStatusKey,
  type MoveItem,
  type MoveTypeDef,
} from '../../src/cn'
import {
  Button,
  Cluster,
  EmphasisProvider,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Sidebar,
  Stack,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  ToggleGroup,
  ToggleGroupItem,
} from '../../src/index'
import type { Pattern } from './types'

// ———— 演示数据 ————

type Member = { id: string; name: string; code: string; time: string; boards: number; status: LimitStatusKey }
type Theme = BoardStrength & { members: readonly Member[] }

/** 近 20 日每天的涨停只数（从旧到新，最后一天是今天）；NaN 是那天没数据（热力条画空心格）。 */
const HEAT: Record<string, readonly number[]> = {
  robot: [0, 1, 0, 2, 3, 2, 4, 6, 5, 8, 7, 9, 6, 8, 11, 10, 12, 9, 13, 14],
  compute: [6, 8, 7, 9, 10, 8, 6, 5, 7, 6, 4, 5, 3, 4, 6, 5, 7, 8, 6, 9],
  lowAlt: [0, 0, 0, 0, 1, 0, 2, 1, 0, 3, 5, 4, 2, 1, 0, 2, 3, 5, 6, 7],
  battery: [3, 2, 4, 3, 2, 1, 0, 1, 2, Number.NaN, 1, 3, 2, 4, 3, 2, 1, 3, 4, 5],
  pharma: [2, 1, 1, 0, 2, 3, 2, 1, 2, 3, 2, 1, 0, 1, 2, 1, 1, 0, 2, 2],
  defense: [5, 6, 4, 3, 2, 1, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 1],
  chip: [1, 2, 1, 3, 2, 4, 3, 2, 1, 2, 3, 2, 4, 3, 2, 3, 2, 1, 2, 3],
  consumer: [0, 0, 1, 0, 0, 0, 1, 2, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0],
}

const m = (id: string, time: string, boards: number, status: LimitStatusKey = 'sealed'): Member => ({
  id,
  name: `示例${id}`,
  code: `60${String(id.codePointAt(0)! % 10000).padStart(4, '0')}`,
  time,
  boards,
  status,
})

const TODAY: readonly Theme[] = [
  {
    id: 'robot',
    name: '机器人',
    strength: 92.4,
    prevRank: 2,
    limitUps: 14,
    change: 4.82,
    series: HEAT.robot,
    members: [m('甲', '09:31', 4), m('乙', '09:42', 3), m('丙', '10:05', 2, 'resealed'), m('丁', '13:21', 1, 'broken')],
  },
  {
    id: 'compute',
    name: '算力',
    strength: 81.0,
    prevRank: 1,
    limitUps: 9,
    change: 2.15,
    series: HEAT.compute,
    members: [m('戊', '09:25', 5, 'auctionLimit'), m('己', '09:50', 2), m('庚', '14:02', 1)],
  },
  {
    id: 'lowAlt',
    name: '低空经济',
    strength: 74.6,
    limitUps: 7,
    change: 3.4,
    series: HEAT.lowAlt,
    members: [m('辛', '09:35', 2), m('壬', '10:48', 1, 'oneWord')],
  },
  {
    id: 'battery',
    name: '固态电池',
    strength: 61.2,
    prevRank: 6,
    limitUps: 5,
    change: 1.08,
    series: HEAT.battery,
    members: [m('癸', '11:12', 1)],
  },
  {
    id: 'pharma',
    name: '创新药',
    strength: 48.3,
    prevRank: 4,
    limitUps: 2,
    change: -0.36,
    series: HEAT.pharma,
    members: [],
  },
  {
    id: 'chip',
    name: '半导体',
    strength: 44.9,
    prevRank: 5,
    limitUps: 3,
    change: 0.62,
    series: HEAT.chip,
    members: [],
  },
  {
    id: 'defense',
    name: '军工',
    strength: 30.5,
    prevRank: 3,
    limitUps: 1,
    change: -1.27,
    series: HEAT.defense,
    members: [],
  },
  { id: 'consumer', name: '大消费', strength: 18.2, limitUps: 0, change: -0.85, series: HEAT.consumer, members: [] },
]

/** 近 5 日：同一批题材按 5 日合计加今天两倍（示例口径）重排，名次变化跟 5 日前比。 */
const FIVE_DAY: readonly Theme[] = TODAY.map((theme) => {
  const recent = (theme.series ?? []).slice(-5)
  const sum = recent.reduce((a, b) => a + (Number.isFinite(b) ? b : 0), 0)
  return {
    ...theme,
    strength: sum + 2 * (Number.isFinite(recent.at(-1)) ? recent.at(-1)! : 0),
    limitUps: sum,
    prevRank: theme.prevRank === undefined ? undefined : theme.prevRank + 1,
  }
})

const RANK_LABELS: BoardStrengthRankLabels = {
  list: '主线排行',
  columns: { rank: '名次', name: '主线', strength: '强度', trend: '近 20 日涨停', limitUps: '涨停', change: '涨跌幅' },
  move: { up: (n) => `▲${n}`, down: (n) => `▼${n}`, same: '—', new: '新' },
  trend: (board) => `${board.name} 近 20 日涨停热度，今天 ${board.series?.at(-1) ?? '—'} 只`,
  heatCell: (value, back) =>
    `${back === 0 ? '今天' : `${back} 天前`} · ${value === null ? '无数据' : `${value} 只涨停`}`,
  empty: '没有主线',
}

const FIVE_DAY_LABELS: BoardStrengthRankLabels = {
  ...RANK_LABELS,
  columns: { ...RANK_LABELS.columns, strength: '5 日强度', limitUps: '5 日涨停' },
}

type MemberRow = Member
const MEMBER_COLUMNS: readonly GridColumn<MemberRow>[] = [
  { id: 'time', type: 'text', value: (r) => r.time },
  { id: 'name', type: 'text', rowHeader: true, value: (r) => `${r.name} ${r.code}` },
  { id: 'streak', type: 'custom', text: (r) => `${r.boards}`, cell: (r) => <StreakBadge streak={r.boards} /> },
  { id: 'status', type: 'custom', text: (r) => r.status, cell: (r) => <LimitStatus status={r.status} /> },
]
const MEMBER_LAYOUT: readonly GridColumnLayout[] = [
  { id: 'time', label: '涨停时间', width: 64, visible: true },
  { id: 'name', label: '成员', width: 140, visible: true },
  { id: 'streak', label: '连板', width: 64, visible: true },
  { id: 'status', label: '状态', width: 72, visible: true },
]

function Members({ theme }: { theme: Theme }) {
  return (
    <DataGrid
      columns={MEMBER_COLUMNS}
      layout={MEMBER_LAYOUT}
      rows={theme.members}
      rowId={(r) => r.id}
      label={`${theme.name} 当日成员`}
      sort={null}
      onSortChange={() => {}}
      density="compact"
      hideHeader
      interactive={false}
      fit
    />
  )
}

const MOVE_TYPES: readonly MoveTypeDef[] = [
  { key: 'sealUp', label: '封板', tone: 'board' },
  { key: 'openUp', label: '炸板', tone: 'board' },
  { key: 'rocket', label: '急拉', tone: 'up' },
  { key: 'dive', label: '跳水', tone: 'down' },
  { key: 'bigBuy', label: '大单', tone: 'volume' },
]

const MOVES: readonly MoveItem[] = [
  { id: 'v1', time: '14:21:08', name: '示例甲', code: '601001', type: 'sealUp', value: 10.01 },
  { id: 'v2', time: '14:15:30', name: '示例子', code: '300109', type: 'rocket', value: 4.8 },
  { id: 'v3', time: '14:08:44', name: '示例丑', code: '000108', type: 'dive', value: -3.1 },
  { id: 'v4', time: '14:03:19', name: '示例丁', code: '601004', type: 'openUp', value: 8.42 },
  { id: 'v5', time: '13:52:27', name: '示例寅', code: '688106', type: 'bigBuy', value: 23_500_000, unit: 'amount' },
  { id: 'v6', time: '13:45:03', name: '示例乙', code: '601002', type: 'sealUp', value: 10.0 },
  { id: 'v7', time: '13:41:50', name: '示例卯', code: '600104', type: 'rocket', value: 3.6 },
  { id: 'v8', time: '13:36:12', name: '示例辰', code: '300103', type: 'sealUp', value: 20.01 },
  { id: 'v9', time: '13:33:40', name: '示例巳', code: '000102', type: 'dive', value: -4.6 },
]

// ———— 页面 ————

/** 涨跌配色：A 股（红涨绿跌，根上 data-updown="cn"）或国际（绿涨红跌，不设）。离开这一页还原原来的值。 */
function useUpdown(profile: 'cn' | 'intl') {
  useLayoutEffect(() => {
    const root = document.documentElement
    const before = root.dataset.updown
    if (profile === 'cn') root.dataset.updown = 'cn'
    else delete root.dataset.updown
    return () => {
      if (before === undefined) delete root.dataset.updown
      else root.dataset.updown = before
    }
  }, [profile])
}

function MainlineTile() {
  const [range, setRange] = useState('today')
  const [open, setOpen] = useState<string | null>(null)
  const themes = range === 'today' ? TODAY : FIVE_DAY
  const byId = new Map(themes.map((theme) => [theme.id, theme]))
  return (
    <Tabs value={range} onValueChange={setRange} activationMode="manual">
      <PanelFrame aria-label="主线排行">
        <PanelFrameHeader
          heading="主线排行"
          object="12-05 收盘"
          toolbar={
            <TabsList aria-label="统计区间">
              <TabsTrigger value="today">今日</TabsTrigger>
              <TabsTrigger value="5d">近 5 日</TabsTrigger>
            </TabsList>
          }
        />
        <PanelFrameBody>
          {['today', '5d'].map((value) => (
            <TabsContent key={value} value={value}>
              <BoardStrengthRank
                boards={themes}
                labels={range === 'today' ? RANK_LABELS : FIVE_DAY_LABELS}
                formatStrength={range === 'today' ? undefined : (v) => String(v)}
                trend="heat"
                selected={open}
                onSelect={(board: RankedBoard) => setOpen(board.id)}
                renderDetail={(board) => {
                  const theme = byId.get(board.id)
                  return theme && theme.members.length > 0 ? <Members theme={theme} /> : null
                }}
              />
            </TabsContent>
          ))}
        </PanelFrameBody>
      </PanelFrame>
    </Tabs>
  )
}

function SentimentTile() {
  return (
    <PanelFrame aria-label="情绪">
      <PanelFrameHeader
        heading="情绪"
        object="12-05 收盘"
        actions={
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="icon" size="icon" aria-label="情绪分口径">
                <Info aria-hidden />
              </Button>
            </PopoverTrigger>
            <PopoverContent>
              示例口径：规则评分（涨停家数、封板率、连板高度、亏钱效应加权），未做历史校准。大面 = 当日跌幅超 7%
              的家数；大肉 = 涨幅超 7% 的家数；压力高度 = 最高连板。
            </PopoverContent>
          </Popover>
        }
      />
      <PanelFrameBody>
        <Stack gap="space-3" style={{ padding: 'var(--space-3)' }}>
          <EmphasisProvider value="hero">
            <SentimentGauge
              score={62}
              framed={false}
              history={[
                { label: '11-29', score: 31 },
                { label: '12-02', score: 38 },
                { label: '12-03', score: 45 },
                { label: '12-04', score: 57 },
              ]}
              historyLabel="往日情绪分：11-29 31、12-02 38、12-03 45、12-04 57"
              readouts={[
                { id: 'loss', label: '大面', value: 12, unit: '家', tone: 'down' },
                { id: 'gain', label: '大肉', value: 47, unit: '家', tone: 'up' },
                { id: 'height', label: '压力高度', value: 5, unit: '板' },
              ]}
            />
          </EmphasisProvider>
        </Stack>
      </PanelFrameBody>
    </PanelFrame>
  )
}

function MovesTile() {
  const [picked, setPicked] = useState<string | null>(null)
  return (
    <PanelFrame aria-label="盘中异动">
      <PanelFrameHeader heading="盘中异动" object="14:21" />
      <PanelFrameBody>
        <Stack gap="space-2" style={{ padding: 'var(--space-3)' }}>
          <MoveFeed
            items={MOVES}
            types={MOVE_TYPES}
            display={{ framed: false }}
            height={220}
            selectedId={picked}
            onSelect={(item) => setPicked(item.id)}
          />
        </Stack>
      </PanelFrameBody>
    </PanelFrame>
  )
}

function Demo() {
  const [profile, setProfile] = useState<'cn' | 'intl'>('cn')
  useUpdown(profile)
  return (
    <Stack gap="space-3" style={{ width: '100%', maxWidth: 1080 }}>
      <Cluster gap="space-3" align="center">
        <ToggleGroup
          aria-label="涨跌配色"
          value={profile}
          onValueChange={(value: string) => value && setProfile(value as 'cn' | 'intl')}
        >
          <ToggleGroupItem value="cn">A 股 · 红涨绿跌</ToggleGroupItem>
          <ToggleGroupItem value="intl">国际 · 绿涨红跌</ToggleGroupItem>
        </ToggleGroup>
        <p className="gal-note">示例数据：编出来的，不是行情；题材名只是概念名，成员名是「示例甲」这类占位。</p>
      </Cluster>
      <Sidebar side="end" sideWidth={320} contentMin={0.5} gap="space-3" style={{ alignItems: 'start' }}>
        <MainlineTile />
        <Stack gap="space-3">
          <SentimentTile />
          <MovesTile />
        </Stack>
      </Sidebar>
    </Stack>
  )
}

const pattern: Pattern = {
  id: 'ashare-analysis-tile',
  title: 'A 股分析格子',
  summary:
    '盘后与盘中看 A 股的三格：主线排行（哪几条线在走、走了几天）、情绪（今天几度、从哪儿来）、盘中异动（现在发生了什么）。KATANAview 各分析格子照这一页改。',
  Demo,
  use: [
    '一屏回答「今天市场在炒什么、热到什么程度、刚刚发生了什么」，盘后复盘与盘中盯都用',
    '每一格只有一个主角：主线是表、情绪是一个大数、异动是一条流',
  ],
  avoid: [
    '单只票的深挖：用个股页，不要把成员表摊成整屏',
    '要拖拽排版、自定义列：先用固定的三格，别一上来做可配置看板',
    '实时刷新的盘口、逐笔：那是盯盘面，用盘口与成交的件，不放进分析格子',
  ],
  parts: [
    { page: 'panel-frame', role: '每格的外框：标题、当前对象（日期 / 时刻）、标题栏里的页签与口径按钮' },
    { page: 'board-strength-rank', role: '主线排行：名次与变化、强度、行内热力条、涨停、涨跌幅；点行展开当日成员' },
    { page: 'heat-strip', role: '行内近 20 日热力条：一格一天，浓度是涨停只数，今天顶上一道标记' },
    { page: 'data-grid', role: '展开行里的当日成员表（紧凑、无表头、只读）' },
    { page: 'streak-badge', role: '成员的连板高度' },
    { page: 'limit-status', role: '成员的涨停状态（封板、回封、炸板…）' },
    { page: 'sentiment-gauge', role: '情绪：hero 大读数、五档色带、往日刻度、三个小读数' },
    { page: 'move-feed', role: '盘中异动：带计数的类型胶囊筛选、信号胶囊行，点行联动' },
    { page: 'tabs', role: '主线的统计区间（今日 / 近 5 日），选中块弹簧滑动' },
    { page: 'popover', role: '情绪分口径收进标题栏的 ⓘ，不满屏铺小字' },
    { page: 'sidebar', role: '一宽两窄的排布：主线占宽的一侧，放不下整体上下叠' },
  ],
  rules: [
    '结构：一格一个 PanelFrame，标题写「对象」、对象位写数据时点（「12-05 收盘」「14:21」）；格里的件传 display={{ framed: false }}，不卡片套卡片。',
    '排布：Sidebar 一宽一窄，窄栏 320px，宽的一侧不足五成就整体上下叠；格间距 space-3（12px）。主线表窄于约 460px 时先收强度、再收热力条与涨停（DataGrid 列优先级，表头出「+N cols」），名次、主线、涨跌幅留到最后。',
    '读数三档字号：主角数 --text-display-dense 36px（一格只有一个，情绪分；用 EmphasisProvider hero 打开）、次要读数 --text-title 15px（大面、大肉、压力高度）、其余 --text-data 12px / --text-caption 11px。',
    '口径收起来：评分怎么算、指标定义放进标题栏右侧 ⓘ 的 Popover，格里只写数；需要提醒「未校准」这类限制时写进 Popover 第一句。',
    '颜色四种工作：涨跌只读 --pnl-up / --pnl-down（经 --k-tone-*，跟根上 data-updown 换红绿，页面不写死）；热度是大小，用中性 --k-heat-1..5 五档浓度，不用涨跌色、不用橙；状态胶囊（封板、炸板）用信号色并带字；名次变化带 ▲▼ 字，不只靠颜色。',
    '按下有重量：可按件走共用的按下规格（theme/press.css）：按住下沉 2px（--press-sink），有底的件顶边高光消失，按下用 --press-dur（120ms）跟手，松开走 snappy 弹回；行悬停只换底色（--dur-hover），不位移。',
    '展开与切换走弹簧：展开行高度 0 ↔ 内容高用 snappy（motion.tokens.json：刚度 520、阻尼 38，不过冲），收起播完再拆；页签选中块用 --ease-snappy / --dur-snappy 滑动；▸ 转 90° 同一条弹簧。',
    '什么时候不动：数（情绪分、涨停数、涨跌幅）变了直接换，不滚动、不闪烁；热力条、往日刻度、色带标记是数据，不加动效；盈亏与价格没有任何重量反馈。',
    '焦点：键盘焦点用全局 --focus-ring 2px 外环；表格行用 DataGrid 的行内描边，→ 展开、← 收起、Enter 打开。',
    '数据时点与新鲜度：标题对象位写时点；接入实时数据后用新鲜度徽标（FreshnessBadge，XartLab/KatanaUI#316）放标题栏右侧，替换时点文字。',
  ],
}
export default pattern
