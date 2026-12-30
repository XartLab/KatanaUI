// SPDX-License-Identifier: MIT
// 模式：图表契约 · 阈值、标注轨道、缺数据、十字线联动（#283，总票 #281「图表契约」的模块 B）。
// 规则取自 Dynatrace Strato 数据可视化规范（developer.dynatrace.com/design/data-visualizations，2026-12-02 读），只取「每张图都该有的那一层」怎么定，不取它的组件、样子和代码；样子照 dataviz.md。
// 状态、图例、提示框模式、变矮规则是模块 A，纵轴单位在接入批次里做，不在这一页。示例用固定种子的演示数据，不连真实数据。
import { useState } from 'react'
import { AnnotationTrack } from '../../src/lib/chart/chart-kit/annotation-track.tsx'
import type { AnnotationEvent } from '../../src/lib/chart/chart-kit/annotation-track-model.ts'
import type { ChartThresholdSpec } from '../../src/lib/chart/chart-kit/chart-threshold-model.ts'
import { Switch, ToggleGroup, ToggleGroupItem } from '../../src/index'
import { EquityCurve, UnderwaterChart, type EquityCurveInputPoint } from '../../src/quant'
import type { GapMode } from '../../src/lib/chart/series-geometry'
import { DEMO_EQUITY, DEMO_RANGE, DEMO_UNDERWATER, dateText, duration, pct1 } from '../research-data'
import type { Pattern } from './types'

const GROUP = 'chart-contract-demo'
const WEEK = 7 * 86_400_000

// 缺数据的演示：一段长缺口（8 点）、一个单点缺口、一个 2 点缺口，结尾再缺一个（结尾的缺口不画）。
const NULLED = new Set([30, 31, 32, 33, 34, 35, 36, 37, 70, 100, 101, 143])
const POINTS: readonly EquityCurveInputPoint[] = DEMO_EQUITY.map((point, index) =>
  NULLED.has(index) ? { ...point, equity: null, drawdown: null, equityText: '—', drawdownText: '—' } : point,
)
const BENCH = DEMO_EQUITY.map((point, index) => (NULLED.has(index) ? null : 100_000 + index * 220))
const LOW = Math.min(...DEMO_EQUITY.map((point) => point.equity))
const HIGH = Math.max(...DEMO_EQUITY.map((point) => point.equity))
const SPAN = HIGH - LOW
const thousands = (value: number) => Math.round(value).toLocaleString('en-US')

const LABELS = {
  drawdown: '回撤',
  time: '时刻',
  scale: { group: '纵轴', linear: '线性', log: '对数' },
  brush: { start: '窗口起点', end: '窗口终点', window: '窗口位置' },
  actions: { group: '图的操作', table: '表格视图', exportCsv: '导出 CSV', fullscreen: '全屏' },
}
const UW_LABELS = {
  drawdown: '回撤',
  maxDrawdown: '最大回撤',
  fall: '前高到谷底',
  recovery: '恢复',
  notRecovered: '尚未恢复',
  noDrawdown: '没有回撤',
}

// 标注轨道：4 条轨（折成 3 条加「+1」）；第一条轨同一时刻 5 个事件合并成「5」；一个维护时段是胶囊。
const T0 = DEMO_RANGE[0]
const at = (weeks: number) => T0 + weeks * WEEK
const EVENTS: AnnotationEvent[] = [
  ...[1, 2, 3, 4, 5].map((n) => ({ key: `d${n}`, time: at(40), track: 'deploy', label: `发布 ${n}` })),
  { key: 'd6', time: at(90), track: 'deploy', label: '发布 6' },
  { key: 'a1', time: at(55), track: 'alert', label: '回撤告警', tone: 'danger' as const },
  { key: 'a2', time: at(60), track: 'alert', label: '告警恢复', tone: 'ok' as const },
  { key: 'm1', time: at(70), end: at(82), track: 'maintenance', label: '数据源维护', tone: 'warn' as const },
  { key: 'n1', time: at(20), track: 'note', label: '改了参数' },
]
const TRACKS = [
  { key: 'deploy', label: '发布' },
  { key: 'alert', label: '告警' },
  { key: 'maintenance', label: '维护' },
  { key: 'note', label: '备注' },
]

const GAP_VALUES = { break: 'break', connect: 'connect', maxGap: 'maxGap' } as const

function Demo() {
  const [gap, setGap] = useState<keyof typeof GAP_VALUES>('break')
  const [far, setFar] = useState(false)
  const gaps: GapMode = gap === 'maxGap' ? { maxGap: 2 } : gap
  const thresholds: ChartThresholdSpec[] = [
    { kind: 'point', key: 'target', value: LOW + SPAN * 0.7, label: thousands(LOW + SPAN * 0.7), tone: 'ok' },
    {
      kind: 'range',
      key: 'risk',
      from: LOW,
      to: LOW + SPAN * 0.18,
      label: `${thousands(LOW)}–${thousands(LOW + SPAN * 0.18)}`,
      tone: 'danger',
    },
    ...(far
      ? [{ kind: 'point' as const, key: 'far', value: HIGH * 3, label: thousands(HIGH * 3), tone: 'warn' as const }]
      : []),
  ]
  return (
    <div className="gal-stack" style={{ width: '100%', maxWidth: 760 }}>
      <p className="gal-note">
        演示数据（固定种子合成）：权益里挖掉了 12 个点——第 30 至 37 周缺 8 个、第 70 周缺 1 个、第 100 至 101 周缺 2
        个、最后一周缺 1 个。 指针在权益曲线或水下回撤上移动，另一张在同一时刻画线（联动组「{GROUP}
        」）；移到阈值线上，虚线变实线。
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 16 }}>
        <ToggleGroup
          size="sm"
          aria-label="缺数据的画法"
          value={gap}
          onValueChange={(next) => next && setGap(next as keyof typeof GAP_VALUES)}
        >
          <ToggleGroupItem value="break">break 断开</ToggleGroupItem>
          <ToggleGroupItem value="connect">connect 连上</ToggleGroupItem>
          <ToggleGroupItem value="maxGap">maxGap: 2</ToggleGroupItem>
        </ToggleGroup>
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <Switch checked={far} onCheckedChange={setFar} aria-label="加一条在纵轴范围之外的阈值" />
          范围之外的阈值
        </label>
      </div>
      <EquityCurve
        points={POINTS}
        title="权益曲线"
        name="权益"
        benchmark={{ name: '基准', values: BENCH }}
        label="示例：带缺数据、阈值与联动十字线的权益曲线"
        axis={thousands}
        formatTime={dateText}
        labels={LABELS}
        gaps={gaps}
        thresholds={thresholds}
        linkGroup={GROUP}
      />
      <UnderwaterChart
        points={DEMO_UNDERWATER}
        title="水下回撤"
        label="示例：和权益曲线联动十字线的回撤"
        xDomain={DEMO_RANGE}
        formatTime={dateText}
        formatPercent={pct1}
        formatDuration={duration}
        labels={UW_LABELS}
        actionLabels={LABELS.actions}
        tableLabel="回撤表"
        tableHead={['日期', '回撤']}
        linkGroup={GROUP}
      />
      <div className="k-eq-body" style={{ ['--k-plot-gutter' as string]: '56px' }}>
        <AnnotationTrack events={EVENTS} domain={DEMO_RANGE} tracks={TRACKS} label="事件轨道" />
      </div>
      <p className="gal-note">
        轨道：4 条轨显示 3 条加「+1」，点「+1」展开；「发布」轨第 40 周同一时刻 5
        个事件合并成「5」；维护是时段，画成胶囊。 单独用时轨道放在图下方；接进图里时放在绘图区与横轴之间（EquityCurve 的
        annotations，见它的页）。
      </p>
    </div>
  )
}

const pattern: Pattern = {
  id: 'chart-contract-marks',
  title: '图表契约：阈值、标注、缺数据与联动',
  summary:
    '每张时间序列图都该有的四件事：阈值（线与带）、标注轨道（事件的圆点与胶囊）、缺数据怎么画（断开、连上、限长连）、十字线跨图联动。规则取自 Dynatrace Strato 的图表规范，样子照我们自己的图表规则。这一页是总票 #281 的模块 B。',
  Demo,
  use: [
    '序列里会缺数据（停牌、数据源断线、回测没覆盖的区间）：值写 null，别写 0 或上一个值',
    '要在图上画红线、止损线、目标位，或一段风险区、正常区：用阈值',
    '要标出发布、告警、维护窗口这类事件，一张图上有好几类：用标注轨道',
    '页面上有两张以上共用时间轴的图（权益曲线加水下回撤）：用同一个联动组，十字线一起走',
  ],
  avoid: [
    '按交易日聚合、颜色表示影响类型的新闻带：那是「图上事件标记」，颜色取分类色 series-*，这里的轨道只有状态色',
    '要把事件画在某一根 K 线的价位上（成交箭头、策略标记）：那是挂在 K 线上的标记，不是时间轴下的轨道',
    '用阈值表达涨跌：阈值的颜色是状态（ok / warn / danger），涨跌色只给文字',
    '用缺数据的画法掩盖数据问题：connect 会把一段没有数据的区间画得像有数据，要连之前先问缺口是不是该让读图的人看见',
  ],
  parts: [
    {
      page: 'equity-curve',
      role: '接了阈值（thresholds）、缺数据（gaps，points 里 equity / drawdown 可为 null）与联动十字线（linkGroup）',
    },
    { page: 'underwater-chart', role: '接了联动十字线（linkGroup），与同组的权益曲线一起动' },
    { page: 'kpi-chart', role: '纵轴两种单位（series.unit）与联动读数的示例' },
    { page: 'derivatives-board', role: '接入 3（#291）：六张卡同一周期互相联动，资金费率卡的区间阈值与标注轨道' },
    { page: 'trace-waterfall', role: '接入 3（#291）：竖线阈值（超时线、SLA）' },
    { page: 'cost-waterfall', role: '接入 3（#291）：竖线阈值（预算线，按花费 / token 轴分开）' },
    { page: 'toggle-group', role: '示例里切换缺数据的画法' },
    { page: 'switch', role: '示例里加一条在纵轴范围之外的阈值' },
    { page: 'link-group', role: '联动组：十字线时刻写在 crosshairTime 里，只订阅这一个字段' },
  ],
  rules: [
    '【缺数据】序列值可以是 null；null 才是缺数据，NaN 与 Infinity 沿用旧行为（线断开、面跳过）。',
    '【缺数据】三种画法：break 在缺口断开（默认，不画假数据）；connect 连过去；{ maxGap: n } 连续缺的点数不超过 n 才连，更长的缺口断开（maxGap 0 等于 break，小数向下取整）。',
    '【缺数据】开头与结尾的 null 不画；整段都是 null 什么都不画，不补一条零线；被缺口隔成单个点的有数点，折线上看不见，补一个 2px 的圆点（stroke-linecap: round 的零长度线段）；末点圆点照画。',
    '【缺数据】面积同样按缺数据的画法：break 每一段各自闭合到基线，connect 连成一块；不足两个点的一段不画。柱不受影响，缺一根就少一根。',
    '【缺数据】缺的点悬停：提示窗的读数写调用方给的字（示例写「—」），不画点。末点标记停在最后一个有数的点上。',
    '【缺数据】不带 null 的旧调用，输出的路径字符串逐字不变（series-geometry.test 对拍改动前的实现，含 NaN 与 Infinity）。',
    '【阈值】点阈值：1px 虚线（4 实 3 空），指针到线上（命中区 12px 宽）变实线，淡入 120ms（--dur-hover），只在能悬停的设备上；右端标数值，文字由调用方传。',
    '【阈值】区间阈值：一条带，填充用点阵（4px 实 2px 空，--chart-fill-hatch 切成斜线），不用实色面；上下沿各一条 1px 细边。',
    '【阈值】颜色走 lib/severity：neutral / ok / warn / danger 对应 --k-status-*-foreground，不写色值；带的纹理用同一个颜色混 60%。',
    '【阈值】在纵轴范围之外的阈值不画线与带，在上沿或下沿画一个指向那一边的小三角加数值，同一边多个按 14px 往里排；不为它们撑大纵轴（一个很远的阈值会把数据压成一条线）。要一定看见，把 thresholdValues(阈值) 并进纵轴范围。',
    '【阈值】区间只有一部分在范围里时，带裁到绘图区边缘。',
    '【阈值】数值文字（一行 14px）不叠在一起：点阈值先放线的上面，放不下放线的下面，再一行一行往下挪；区间的文字放在带的上沿里；区间与范围之外的记号垫一块底色（--k-surface-sunken-background），免得压在纹理上读不出。',
    '【标注轨道】在绘图区下方、横轴之上，一轨一行，行高 18px，不画底色；左侧留白 --k-plot-gutter（56px）与图一致，轨名在留白里右对齐。',
    '【标注轨道】时刻是圆点（8px），时段是胶囊（高 14px，最短 14px，文字放不下截断、窄到只剩一个圆时不露字，完整文字在悬停提示）。',
    '【标注轨道】同一轨里同一时刻（毫秒相等）的事件合并成一个圆点（14px），里面写个数（9px），100 及以上写「99+」；颜色取合并事件里最重的状态；不同轨不合并，差 1 毫秒也不合并。',
    '【标注轨道】最多显示 3 条轨，多的折成「+N」（N 是被折起的轨数），点它展开，再点收起；悬停列出被折起的轨名。「+N」的写法由调用方传。',
    '【标注轨道】横向位置按图的起止时刻线性摆；落在范围外的时刻不画，时段裁到范围内，整个在外面的不画；同一轨里的时段重叠会叠画，会重叠的放不同轨。',
    '【标注轨道】文字全由调用方传（事件文字、轨名、「+N」），包里不带语言；给了 onSelect 圆点与胶囊才是按钮，拿到合并进去的全部事件的键。',
    '【标注轨道】与「图上事件标记」一致的地方：行高 18px、圆里写个数、99+、不画底色、不挂在 K 线上。不同的地方：那一页是一条带，这里最多 3 条轨。',
    '【标注轨道】分类色（#288，用户 2026-12-02 定）：事件带 category（分类表的序号 i，从 0 起）时颜色取 --series-{i+1}，第 7 类起与负数取 --series-other，同「图上事件标记」；合并的圆点取条数最多的那类（并列取序号小的），里面不止一类时圆外一圈 1px 的 series-other 细环。胶囊的底是分类色混 18%、边混 55%，字用主墨色（文字不用序列色）。不带 category 的照旧用状态色。',
    '【标注轨道】接进图里时放在绘图区与横轴之间（EquityCurve：回撤区之下、横轴之上，上下各留 4px），轨名在左侧 56px 留白里；外框矮于 160px 时不画（变矮三档）。',
    '【十字线联动】联动的一方写读数（#288，用户 2026-12-02 定，照 TradingView 多窗格同步十字线：每格更新自己左上角的读数）：在绘图区左上角写一行「时刻 · 色块 名字 数值」，字号同轴字、数值等宽，底是面板色混 85%，不接指针、不加动效，放不下截断；读数取这张图里离联动时刻最近的那一格（相等取前一格），时刻在首末格之外不写。地平线图右边一列本来就是读数位，直接用它。',
    '【纵轴单位】一张图最多两种单位（#288，先在 KpiChart 落地）：series.unit 第一种在左轴、第二种在右轴（右侧也留 56px，两根轴顶上各写单位），第三种起不画并在开发时 console.warn 一次；都不写单位时不变。注意：dataviz.md §1 写了「不做双 Y 轴」，与契约表冲突，待用户定。',
    '【十字线联动】指针（或 ←→ Home End）在一张图上走，把那一格的时刻写进联动组的 crosshairTime；同组的图在同一时刻画 1px 十字线，不出提示窗（读数写在自己的读数位，见下）。',
    '【十字线联动】联动的是时刻，不是格号：两张图点数、间隔不同也对得上；时刻落在某张图的定义域外，那张不画线。',
    '【十字线联动】指针离开写 null，两张都消失；握着线的图卸载、换组、格数变少导致选中格越界，也会把线收掉，不在别的图上留残线。',
    '【十字线联动】只订阅 crosshairTime 一个字段：品种、周期、可见区间变了，这张图不重画。linkGroup 不给或为 null 就不联动，行为同以前。',
    '【十字线联动】十字线带一点滑（用户 2026-12-24 定）：线、浮窗、当前点同一拍滑到下一格，120ms 走到 95%、240ms 停，不回弹；第一次出现不滑，读数立刻换。K 线图选价要准，不滑。',
    '【阈值】竖线（#291）：横轴是数值的瀑布（链路瀑布的超时线、花费瀑布的预算线，blocks/trace-waterfall/axis-threshold.tsx）阈值画成竖的 1px 虚线，穿过每一行的轨道，指针在表上时变实线；数值字写在列头下面一行、靠线的一侧，不跟刻度字抢位置；超出轴的不撑大轴，在轴端写「←」或「→」。区间阈值在瀑布里用不上，不做。',
    '【阈值】点阈值的数值字垫一层面板色混 85%（同联动读数，#291）：小图里字压在柱上也读得出。56px 高的小图只放得下一个数值字，两条以上的阈值要 90px 以上。',
    '【十字线联动】按周期分组（#291，衍生品看板）：组名是「看板的组 + 周期」，只有同一周期的卡互相联动，切了周期的那张自动退出；单卡的 linkGroup 可以是函数 (period) => 组名。',
    '【十字线联动】只跟随的件（#291，RegimeStrip）：带上没有扫读，只订阅不发布；别的图在走时画竖线，图例里那一刻所处的状态名加粗，就是它的读数。',
    '【十字线联动】阵列里的浮窗（#291，SmallMultiples）：阵列里各张共用一个选中格，只有指针下那一张出浮窗，别的张画线、标题行换成那一刻的数（以前每张都出，窄格里互相压住、出界）；键盘扫读时浮窗在第一张。',
    '【标注轨道】柱形图（每格是带）挂轨道时，横轴首末各外扩半格，圆点落在柱的正中（#291：资金费率小图、衍生品卡、盈亏探索）。',
    '待用户定：①范围之外的阈值只留边缘记号、不撑大纵轴，对吗；②双纵轴与 dataviz.md「不做双 Y 轴」冲突，以哪条为准。（原来的②分类色、③联动读数已在 #288 按 issue 落地。）',
  ],
  source: {
    label: 'Dynatrace Strato · Data visualizations（2026-12-02 读，只取规则）',
    href: 'https://developer.dynatrace.com/design/data-visualizations/',
  },
}
export default pattern
