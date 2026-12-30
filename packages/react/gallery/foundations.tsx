// SPDX-License-Identifier: MIT
// 「基础」一组页（照 Salt 文档站的 Foundations：颜色、字体、间距、圆角、阴影、边框、密度、语义特征）。
// 内容全从 @katana-ui/tokens 的 tokens.json 读（名称、各主题的值、用途说明），不手抄：令牌改了，这几页跟着变。
// 预览都用 CSS 变量画，所以切页头的主题就能看到当前主题下的样子；值表把三套主题并排列出。

import type { ReactNode } from 'react'
import tokens from '../src/tokens-json'
import { Button } from '../src/index'
import { DECISION_PAGES } from './decisions'
import { phrased } from './phrased'
import { TYPESETTING_PAGES } from './typesetting-page'
import { HEAT, MORE_PAGES as BASE_PAGES, RadiusRules } from './foundations-more'

const MORE_PAGES = { ...BASE_PAGES, ...DECISION_PAGES, ...TYPESETTING_PAGES }

type Valued = string | Record<string, string>
type Token = {
  name: string
  value: Valued
  usage?: string
  size?: string
  weight?: string
  line?: string
  source?: string
}
type Group = { note?: string; tokens: Token[] }

const T = tokens as unknown as {
  color: { themes: { id: string; name: string }[]; tokens: Token[] }
  type: {
    families: Record<string, { value: string; role: string; note?: string }>
    scale: { tokens: Token[] }
  }
  spacing: Group
  radius: Group
  shadow: Group
  border: Group
  foundation: Group
  density: Group & { levels: string[]; default: string }
  characteristics: Group
}
const THEMES = T.color.themes

/** 入门、基础、Token 与主题三组页（照 Salt 文档站的目录）；顺序就是目录顺序。 */
export const FOUNDATION_PAGES = [
  { id: 'developing', title: '开发接入', section: 'start' },
  { id: 'styling', title: '样式引入', section: 'start' },
  { id: 'color', title: '颜色', section: 'foundations' },
  { id: 'typography', title: '字体与文字档', section: 'foundations' },
  { id: 'typesetting', title: '中英排版开关', section: 'foundations' },
  { id: 'spacing', title: '间距', section: 'foundations' },
  { id: 'size', title: '尺寸', section: 'foundations' },
  { id: 'density', title: '密度', section: 'foundations' },
  { id: 'radius', title: '圆角', section: 'foundations' },
  { id: 'border', title: '边框', section: 'foundations' },
  { id: 'shadow', title: '层级与阴影', section: 'foundations' },
  { id: 'materials', title: '材质', section: 'foundations' },
  { id: 'duration', title: '时长与动效', section: 'foundations' },
  { id: 'modes', title: '主题与模式', section: 'foundations' },
  { id: 'responsiveness', title: '响应式', section: 'foundations' },
  { id: 'cursor', title: '光标', section: 'foundations' },
  { id: 'assets', title: '图标与资源', section: 'foundations' },
  { id: 'dataviz', title: '数据可视化', section: 'foundations' },
  { id: 'foundations', title: '三层 token', section: 'tokens' },
  { id: 'characteristics', title: '语义特征', section: 'tokens' },
  { id: 'token-naming', title: 'Token 命名', section: 'tokens' },
  { id: 'theming', title: '主题接入', section: 'tokens' },
  { id: 'first-principles', title: '第一性原理', section: 'decisions' },
  { id: 'choosing-chart', title: '选图', section: 'decisions' },
  { id: 'choosing-container', title: '读数、卡片还是表', section: 'decisions' },
  { id: 'choosing-overlay', title: '弹层怎么选', section: 'decisions' },
  { id: 'state-changes', title: '状态切换', section: 'decisions' },
  { id: 'overlay-room', title: '浮层避让', section: 'decisions' },
] as const
export type FoundationId = (typeof FOUNDATION_PAGES)[number]['id']
export const FOUNDATION_SECTIONS = [
  { id: 'start', title: '入门' },
  { id: 'foundations', title: '基础' },
  { id: 'tokens', title: 'Token 与主题' },
  { id: 'decisions', title: '设计决策' },
] as const
export const isFoundation = (id: string): id is FoundationId => FOUNDATION_PAGES.some((page) => page.id === id)

/** 值表里的一格：引用写成 {name}，显示成 var(--name)。 */
const show = (value: string) => value.replace(/\{([a-z0-9-]+)\}/g, 'var(--$1)')

function Values({ value }: { value: Valued }) {
  if (typeof value === 'string') return <code>{show(value)}</code>
  const keys = Object.keys(value)
  const themed = keys.every((key) => THEMES.some((theme) => theme.id === key))
  return (
    <dl className="gal-fd-values">
      {(themed ? THEMES.map((theme) => theme.id) : keys).map((key) => (
        <div key={key}>
          <dt>{THEMES.find((theme) => theme.id === key)?.name ?? key}</dt>
          <dd>
            <code>{show(value[key] ?? '—')}</code>
          </dd>
        </div>
      ))}
    </dl>
  )
}

function TokenTable({ rows, preview }: { rows: readonly Token[]; preview: (token: Token) => ReactNode }) {
  return (
    <table className="gal-fd-table">
      <thead>
        <tr>
          <th>预览</th>
          <th>名称</th>
          <th>值</th>
          <th>用途</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((token) => (
          <tr key={token.name}>
            <td className="gal-fd-preview">{preview(token)}</td>
            <td>
              <code>--{token.name}</code>
            </td>
            <td>
              <Values value={token.value} />
            </td>
            <td className="gal-fd-usage">{token.usage}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

const Note = ({ text }: { text?: string }) => (text ? <p className="gal-lede">{text}</p> : null)
const swatch = (name: string) => <span className="gal-fd-swatch" style={{ background: `var(--${name})` }} />

/** 颜色按名字前缀分组（bg、ink、line、signal…），每组一张表。 */
function ColorPage() {
  const groups = new Map<string, Token[]>()
  for (const token of T.color.tokens) {
    const key = token.name.replace(/-[0-9a-z]+$/, '').replace(/-\d+$/, '')
    groups.set(key, [...(groups.get(key) ?? []), token])
  }
  return (
    <>
      <p className="gal-lede">
        调色层（palette）：Console、Graphite、Paper
        三套主题各一份值。组件不直接读这一层，读「语义特征」；预览按页头当前的主题画。
      </p>
      <h2>TradingView 网页版配色（2026-12-29，用户定）</h2>
      <ul className="gal-list">
        <li>
          Graphite 与 Paper 的底色、分隔线、文字、蓝色强调、红绿涨跌照 TradingView 网页版图表页；取值 2026-12-29 在
          tradingview.com/chart 深浅色实测，次要字与状态字为过对比度门禁略调亮或调深。
        </li>
        <li>
          强调色 accent 在这两套主题走 signal-blue（Paper 是 #2962ff，Graphite 为深底可读取 #5b9cf6）；实心 accent
          底上的字取 <code>--accent-ink</code>，每套主题对 accent 都 ≥ 4.5:1（检查在 scripts/contrast.mjs 的 PAIRS
          里逐主题量）。
        </li>
        <li>Console 保留原来的品牌橙与中性灰，不在这次换色范围里。</li>
      </ul>
      <h2>不用泥土色（2026-12-10，用户定）</h2>
      <ul className="gal-list">
        <li>
          暖黄褐的灰（Console 原来的底与灰阶）、土黄这类发闷的暖黄不再用。Console 的 bg / line / ink / status-neutral /
          chart-grid / va 改成同明度的纯灰（OKLab 明度不变、彩度归 0），品牌橙不动。
        </li>
        <li>
          警示黄 signal-amber 从土黄 #d6a548（OKLCH 0.75 0.124 81）换成镉黄 #eebd30（0.82 0.155
          88）：更亮、彩度更高、色相往纯黄挪； Graphite、Midnight、Crimson 同值，Dim 用 #ddb13a（0.78 0.14 88）。图表第
          5 色 series-5 从 #b5841a 换成 #daaa02（0.76 0.155 88）。
        </li>
        <li>Paper 的 #9a6e00 是亮底上为对比度压暗的金色，这次没动；High contrast 与 Console 的黄本来就是亮黄。</li>
      </ul>
      <h2>分类色跟涨跌色放在一起（#484）</h2>
      <p className="gal-lede">
        贡献条、因子拆解这类「分类」颜色常跟涨跌放在同一张表里。量法：OKLab 距离，跟 Graphite、Console、Paper
        三套的涨跌色（signal-red / signal-green）比，取最近的那个；三套里最小值低于 0.14
        的不当前几位的分类色（青是例外，见下表第 5 行）。红涨绿跌、绿涨红跌只是换位置，两种约定一样算。 代码里是{' '}
        <code>TONE_SAFE_SERIES</code> / <code>assignToneSafeSeries</code>（<code>@katana-ui/react/quant</code>）。
      </p>
      <table className="gal-fd-table" data-testid="tone-safe-series">
        <thead>
          <tr>
            <th>次序</th>
            <th>token</th>
            <th>离涨跌色最近（Graphite / Console / Paper）</th>
            <th>为什么</th>
          </tr>
        </thead>
        <tbody>
          {(
            [
              ['1', 'series-2', '0.19 / 0.31 / 0.24', '蓝，三套里都离红绿最远的有彩色之一。'],
              ['2', 'series-5', '0.18 / 0.16 / 0.15', '黄，跟蓝相邻对比最大；Paper 里的压暗金离红 0.147，刚过线。'],
              ['3', 'series-4', '0.21 / 0.26 / 0.26', '紫，跟前两色都分得开。'],
              [
                '4',
                'k-content-body-foreground',
                '0.18 / 0.18 / 0.22',
                '浅灰（正文字色），没有色相，不会被读成涨跌；不用平盘灰 --k-tone-flat-foreground，那是「平」。',
              ],
              [
                '5',
                'series-6',
                '0.09 / 0.21 / 0.18',
                '青：Console、Paper 里离绿够远，但 Graphite 离铬绿 #5fae8c 只有 0.092（色相差 50°），所以排最后，不到五类别不用它。',
              ],
              ['6+', 'series-other', '0.18 / 0.36 / 0.24', '深灰，第 6 个起都折进它，当「其他」。'],
            ] as const
          ).map(([order, name, distance, why]) => (
            <tr key={name}>
              <td className="gal-fd-preview">
                {swatch(name)} {order}
              </td>
              <td>
                <code>--{name}</code>
              </td>
              <td>{distance}</td>
              <td className="gal-fd-usage">{why}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="gal-list">
        <li>
          不用：series-1 橙红（离红 0.07–0.10）、series-7 玫红（0.06–0.09）、series-3 绿（离绿
          0.04–0.13）。它们在普通折线图里照常按 series-1..7 的顺序用，只有跟涨跌色同屏时换这套顺序。
        </li>
        <li>按完整的类别列表分色（缺了某一类，其余的颜色不变），跟 assignSeries 的规则一样。</li>
      </ul>
      {[...groups].map(([key, rows]) => (
        <section key={key}>
          <h2>{key}</h2>
          <TokenTable rows={rows} preview={(token) => swatch(token.name)} />
        </section>
      ))}
    </>
  )
}

function TypographyPage() {
  return (
    <>
      <p className="gal-lede">
        字族按角色分；文字档是 font 简写的前三项（字重 字号/行高），组件写{' '}
        <code>font: var(--text-档) var(--font-角色)</code>
        。字重补偿、字号缩放、平滑与像素对齐见总览里的 <a href="#/rendering">rendering</a> 页。
      </p>
      <h2>字族</h2>
      <table className="gal-fd-table">
        <thead>
          <tr>
            <th>示例</th>
            <th>token</th>
            <th>用途</th>
          </tr>
        </thead>
        <tbody>
          {Object.entries(T.type.families).map(([name, family]) => (
            <tr key={name}>
              <td className="gal-fd-preview">
                <span className="k-fd-sample" style={{ fontFamily: `var(--font-${name})` }}>
                  Aa 0123 示例
                </span>
              </td>
              <td>
                <code>--font-{name}</code>
                <code className="k-fd-stack" title={family.value}>
                  {family.value}
                </code>
              </td>
              <td className="gal-fd-usage">
                {family.role}
                {family.note ? ` ${family.note}` : ''}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2>文字档</h2>
      <TokenTable
        rows={T.type.scale.tokens.map((token) => ({
          ...token,
          value: `${token.weight} ${token.size}/${token.line}`,
          usage: [token.usage, token.source ? `出处：${token.source}` : ''].filter(Boolean).join(' '),
          name: `text-${token.name}`,
        }))}
        preview={(token) => <span style={{ font: `var(--${token.name}) var(--font-sans)` }}>1,234.56 示例</span>}
      />
    </>
  )
}

function DensityPage() {
  return (
    <>
      <Note text={T.density.note} />
      <h2>三档对比</h2>
      <div className="gal-fd-density">
        {T.density.levels.map((level) => (
          <div key={level} data-density={level}>
            <span>
              {level}
              {level === T.density.default ? '（默认）' : ''}
            </span>
            <Button>下单</Button>
            <Button variant="ghost">取消</Button>
          </div>
        ))}
      </div>
      <TokenTable
        rows={T.density.tokens}
        preview={(token) =>
          token.name.includes('size') ? (
            <span className="gal-fd-bar" style={{ height: `var(--${token.name})`, width: 6 }} />
          ) : (
            <span className="gal-fd-bar" style={{ width: `var(--${token.name})` }} />
          )
        }
      />
    </>
  )
}

/** 中性 Tag 字色的对比度（bg-000 / 100 / 200 / 300 / 400；#205，算法：字色对「面」与「面 + 5% 底」取低）。 */
const NEUTRAL_CONTRAST: readonly (readonly [string, string, string, string, string])[] = [
  ['Console', '#898989', '5.12 / 4.71 / 4.60 / 4.33 / 3.88', '#999999', '6.29 / 5.79 / 5.65 / 5.31 / 4.77'],
  ['Graphite', '#a0a0a0', '7.44 / 7.08 / 6.72 / 6.25 / 5.40', '#9c9c9c', '5.01 / 7.09 / 6.27 / 7.09 / 6.02'],
  ['Paper', '#6a655a', '3.66 / 4.13 / 4.41 / 4.64 / 4.97', '#636363', '4.52 / 5.38 / 5.11 / 5.38 / 5.38'],
  ['Midnight', '#94a0b3', '7.06 / 6.77 / 6.38 / 5.91 / 5.20', '#94a0b3（不变）', '同左'],
  ['Dim', '#98a3b0', '5.69 / 5.27 / 4.85 / 4.46 / 3.79', '#aab5c1', '7.00 / 6.48 / 5.97 / 5.48 / 4.66'],
  ['High contrast', '#cfcfcf', '12.50 / 12.50 / 11.59 / 10.83 / 9.54', '#cfcfcf（不变）', '同左'],
  ['Crimson', '#b4b4b4', '9.39 / 8.05 / 7.71 / 7.26 / 6.37', '#b4b4b4（不变）', '同左'],
]

// 状态色字（#217）：Paper、Dim、Crimson 的 signal-* 落在 Tag 的 10% 底上不到 4.5:1，各自单独取 status-ok / warn / danger。
// 五格是 bg-000 / 100 / 200 / 300 / 400 上填充与描边两种里较低的。
const STATUS_CONTRAST: readonly (readonly [string, string, string, string, string, string])[] = [
  ['Paper', 'ok', '#1e7d2c', '3.26 / 3.66 / 3.90 / 4.09 / 4.37', '#176122', '5.49 / 6.49 / 6.18 / 6.49 / 6.49'],
  ['Paper', 'warn', '#9a6e00', '2.89 / 3.24 / 3.45 / 3.62 / 3.87', '#6f4f00', '5.46 / 6.45 / 6.14 / 6.45 / 6.45'],
  ['Paper', 'danger', '#b3281f', '3.94 / 4.43 / 4.71 / 4.95 / 5.29', '#9f241c', '5.46 / 6.46 / 6.15 / 6.46 / 6.46'],
  ['Dim', 'ok', '#62b375', '5.57 / 5.17 / 4.79 / 4.41 / 3.79', '#85c494', '6.79 / 6.30 / 5.82 / 5.36 / 4.60'],
  ['Dim', 'danger', '#f07c83', '5.43 / 5.05 / 4.68 / 4.32 / 3.71', '#f49ea3', '6.79 / 6.30 / 5.83 / 5.37 / 4.60'],
  ['Crimson', 'danger', '#f2607c', '6.20 / 5.37 / 5.15 / 4.88 / 4.32', '#f36c86', '6.68 / 5.76 / 5.52 / 5.22 / 4.62'],
  // #468：info 补上（Tag 的 info 语气给告警用），Paper、Dim 同样单独取值。
  ['Paper', 'info', '#1a5fbf', '3.78 / 4.25 / 4.51 / 4.75 / 5.07', '#16509f', '4.77 / 5.36 / 5.70 / 6.00 / 6.41'],
  ['Dim', 'info', '#5b9be6', '4.99 / 4.64 / 4.29 / 3.96 / 3.40', '#8bbaf0', '6.82 / 6.32 / 5.84 / 5.38 / 4.61'],
]

function CharacteristicsPage() {
  const colorish = (name: string) => /background|foreground|Color/.test(name)
  return (
    <>
      <p className="gal-lede">
        语义特征层（照 Salt 的
        characteristics）：按「这是什么」命名——actionable（可点的）、content（文字）、separable（分隔线）、container（容器）、focused（焦点环）、surface（面）、status（状态语气）、tone（涨跌）、chart（图）、overlay（浮层影子）——值引用调色层与语义
        token。组件只该读这一层、语义 token 与密度变量，不直接读色阶；换主题只改调色层。
      </p>
      <h2>数据浓度 heat（2026-11-18，评审 #78 定）</h2>
      <div className="gal-fd-ramp">
        {HEAT.map((name) => (
          <span key={name}>
            <i style={{ background: `var(--${name})` }} />
            <small>{name}</small>
          </span>
        ))}
      </div>
      <ul className="gal-list">
        <li>
          --k-heat-0…5 = 主文字色混透明 6 / 16 / 30 / 46 / 64 / 84%：数据浓度一律用 heat（0 是空档），seq
          橙不再给数据用（#50）。
        </li>
        <li>格上的字：heat-0…2 用 --k-heat-fg-low（主文字色），heat-3…5 用 --k-heat-fg-high（bg-000）。</li>
        <li>各档在两个主题里的约值与对比度见下表的用途列与「数据可视化」页。</li>
      </ul>
      <h2>中性状态字（2026-11-24，#205）</h2>
      <ul className="gal-list">
        <li>
          --k-status-neutral-foreground 读调色层的 status-neutral。ink-300 落在中性 Tag 的 5% 底上，Console、Paper、Dim
          三套到不了 4.5:1，各自单独取值，其余四套同 ink-300。
        </li>
        <li>
          下表是中性 Tag 的字色在 bg-000 / 100 / 200 / 300 / 400（含 bg-400 浮层；取带 5%
          底与无底描边两种里较低的）上的对比度。新值都在该主题的 ink-300 与 ink-200
          之间，层次不变，七套主题所有面都不低于 4.5:1。
        </li>
        <li>同一变量的别的件（Alert 图标、Meter、状态图标、系统状态条）在这三套主题下一起变；别的主题没有改。</li>
        <li>
          2026-12-29 换 TradingView 配色后，Graphite 与 Paper 的中性字跟新的 ink-300 走（#9c9c9c /
          #636363），下表这两行的「现在」按新值与新底重算。
        </li>
      </ul>
      <table className="gal-fd-table">
        <thead>
          <tr>
            <th>主题</th>
            <th>改前（ink-300）</th>
            <th>改前对比度</th>
            <th>现在（status-neutral）</th>
            <th>现在对比度</th>
          </tr>
        </thead>
        <tbody>
          {NEUTRAL_CONTRAST.map(([theme, before, beforeRatios, after, afterRatios]) => (
            <tr key={theme}>
              <td>{theme}</td>
              <td>
                <code>{before}</code>
              </td>
              <td>{beforeRatios}</td>
              <td>
                <code>{after}</code>
              </td>
              <td>{afterRatios}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2>状态色字（2026-12-13，#217）</h2>
      <ul className="gal-list">
        <li>
          --k-status-ok / warn / danger 的字、底、边读调色层的 status-ok / status-warn / status-danger，不再直接读
          signal-*。Paper、Dim、Crimson 的 signal 色落在 10% 底的 Tag 上到不了 4.5:1，这三套各自单独取值，其余四套同
          signal。
        </li>
        <li>
          七套主题 × 五种语气 × bg-000 到 bg-400（含 bg-400 浮层）× 填充与描边，字对底都不低于 4.5:1；令牌包的检查
          （status-contrast.test.ts）逐格量，任何一格不到就红。
        </li>
        <li>
          新值沿原色往黑（Paper）或往白（Dim、Crimson）靠到刚好过线，色相不变；信号灯、图表与涨跌色仍读
          signal-*，不受影响。
        </li>
        <li>
          #468 补了 info（status-info，Tag 的 info 语气给告警用，Paper #16509f、Dim
          #8bbaf0），检查从四种语气扩到五种。Tag 的涨跌语气 up / down 读 --pnl-up-text / --pnl-down-text：就是 status-ok
          / status-danger，跟 data-updown 互换；画图与大数字照旧读 --pnl-up / --pnl-down。
        </li>
        <li>2026-12-29 换 TradingView 配色后，Paper 三行的「现在」色值没变，下表的对比度按新底重算。</li>
      </ul>
      <table className="gal-fd-table">
        <thead>
          <tr>
            <th>主题</th>
            <th>语气</th>
            <th>改前（signal）</th>
            <th>改前对比度</th>
            <th>现在（status）</th>
            <th>现在对比度</th>
          </tr>
        </thead>
        <tbody>
          {STATUS_CONTRAST.map(([theme, tone, before, beforeRatios, after, afterRatios]) => (
            <tr key={`${theme}-${tone}`}>
              <td>{theme}</td>
              <td>{tone}</td>
              <td>
                <code>{before}</code>
              </td>
              <td>{beforeRatios}</td>
              <td>
                <code>{after}</code>
              </td>
              <td>{afterRatios}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <TokenTable
        rows={T.characteristics.tokens}
        preview={(token) => (colorish(token.name) ? swatch(token.name) : <code>{token.name.split('-').at(-1)}</code>)}
      />
    </>
  )
}

function OverviewPage() {
  const layers: [string, string, string, number][] = [
    ['Foundation', '与主题无关的原值（纯白等）', 'foundation', T.foundation.tokens.length],
    ['Palette（调色）', '每套主题一份值：底色、文字灰阶、线、信号色、色阶', 'color', T.color.tokens.length],
    [
      'Characteristics（语义特征）',
      '按用途命名，引用调色层；组件读这一层',
      'characteristics',
      T.characteristics.tokens.length,
    ],
    ['Density（密度）', '高度与内距三档，data-density 写在任意容器上往下继承', 'density', T.density.tokens.length],
  ]
  return (
    <>
      <p className="gal-lede">
        照 J.P. Morgan 的 Salt Design System（salt-ds，Apache-2.0）分层与命名；只学结构，样子以工作台现有样式为准。源在
        @katana-ui/tokens 的 tokens.json，生成 tokens.css。这一组页面全从 tokens.json 读。
      </p>
      <table className="gal-fd-table">
        <thead>
          <tr>
            <th>层</th>
            <th>放什么</th>
            <th>个数</th>
          </tr>
        </thead>
        <tbody>
          {layers.map(([name, what, id, count]) => (
            <tr key={id}>
              <td>
                <a href={`#/${id}`}>{name}</a>
              </td>
              <td className="gal-fd-usage">{what}</td>
              <td>{count}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Note text={T.foundation.note} />
    </>
  )
}

export function FoundationPage({ id }: { id: FoundationId }) {
  const title = FOUNDATION_PAGES.find((page) => page.id === id)!.title
  const more = MORE_PAGES[id as keyof typeof MORE_PAGES]
  const body = (() => {
    if (more) return <more.Body />
    switch (id) {
      case 'foundations':
        return <OverviewPage />
      case 'color':
        return <ColorPage />
      case 'typography':
        return <TypographyPage />
      case 'density':
        return <DensityPage />
      case 'characteristics':
        return <CharacteristicsPage />
      case 'spacing':
        return (
          <>
            <Note text={T.spacing.note} />
            <TokenTable
              rows={T.spacing.tokens}
              preview={(t) => <span className="gal-fd-bar" style={{ width: `var(--${t.name})` }} />}
            />
          </>
        )
      case 'radius':
        return (
          <>
            <Note text={T.radius.note} />
            <TokenTable
              rows={T.radius.tokens}
              preview={(t) => <span className="gal-fd-box" style={{ borderRadius: `var(--${t.name})` }} />}
            />
            <RadiusRules />
          </>
        )
      case 'shadow':
        return (
          <>
            <Note text={T.shadow.note} />
            <TokenTable
              rows={T.shadow.tokens}
              preview={(t) =>
                /hatch|hazard|scanline/.test(t.name) ? (
                  <span className="gal-fd-box" style={{ background: `var(--${t.name})` }} />
                ) : /blur/.test(t.name) ? (
                  <code>{t.name}</code>
                ) : (
                  <span className="gal-fd-box" style={{ boxShadow: `var(--${t.name})` }} />
                )
              }
            />
          </>
        )
      case 'border':
        return (
          <>
            <Note text={T.border.note} />
            <TokenTable
              rows={T.border.tokens}
              preview={(t) => <span className="gal-fd-box" style={{ border: `var(--${t.name})` }} />}
            />
          </>
        )
    }
  })()
  return (
    <article className="gal-fd">
      <h1 {...phrased(title)} />
      {body}
    </article>
  )
}
