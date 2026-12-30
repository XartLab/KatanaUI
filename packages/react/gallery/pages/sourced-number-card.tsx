// SPDX-License-Identifier: MIT
// 带出处的数字卡的文档页演示（KatanaUI #469，搬自 KATANAview #2854）。数据都是编的，不是真实财报；文字由这里传（包里没有语言）。
// 版面用行内样式：组件截图（browser/sourced-number-card.browser.test.tsx）也渲染这里的静态卡，那边不引文档站的 css。
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
  SourcedNumberCard,
  ToggleGroup,
  ToggleGroupItem,
  type SourcedNumberCardProps,
} from '../../src/index.ts'

const COL: CSSProperties = { display: 'flex', flexDirection: 'column', gap: 8 }
const WRAP: CSSProperties = { display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: 12 }
const CAP: CSSProperties = {
  color: 'var(--k-content-secondary-foreground)',
  font: 'var(--text-caption) var(--font-sans)',
}

/** 静态摆一张卡：外面套浮层材质（k-mat-overlay，实色），跟 appearance.material="solid" 的弹层一个样。 */
export function StaticCard({ caption, ...props }: SourcedNumberCardProps & { caption: string }) {
  return (
    <figure style={{ ...COL, margin: 0, minWidth: 0, maxWidth: '100%' }}>
      <div className="k-mat-overlay">
        <SourcedNumberCard {...props} />
      </div>
      <figcaption style={CAP}>{caption}</figcaption>
    </figure>
  )
}

const KEYS_HINT = '← → 换列 · ↑ ↓ 换行 · Esc 关'

/** 三种常见的卡：空值、带补充、长口径折行。 */
export function SourcedNumberCardKinds() {
  return (
    <div style={WRAP}>
      <StaticCard
        caption="空值：值写「—」，补充里说为什么空"
        name="市盈率（TTM）"
        value="—"
        details={{
          rows: [
            ['报告期', '2026 三季报'],
            ['公告日', '2026-10-30'],
          ],
          notes: ['近四个季度净利润合计为负，市盈率没有意义，不显示。'],
          footer: KEYS_HINT,
        }}
      />
      <StaticCard
        caption="带补充：几行出处，再几句提醒"
        name="营业收入同比"
        value="+12.84%"
        details={{
          rows: [
            ['报告期', '2026 三季报（累计）'],
            ['公告日', '2026-10-28'],
            ['单位', '%'],
          ],
          notes: ['上年同期数按追溯调整后的口径。', '含并表子公司，三季度新并入一家。'],
          footer: KEYS_HINT,
        }}
      />
      <StaticCard
        caption="长口径折行：一格多行（\n）与超长名栏"
        name="扣非归母净利润"
        value="3.27 亿"
        details={{
          rows: [
            ['报告期', '2026 三季报'],
            ['口径', '归属于母公司股东的净利润\n扣除非经常性损益\n近四个季度滚动合计（TTM）'],
            ['归属于母公司股东的非经常性损益合计', '−0.41 亿'],
          ],
          footer: KEYS_HINT,
        }}
      />
    </div>
  )
}

/** 值带方向时：语气由调用方给，颜色跟外层的 data-updown 走；平与零用 flat，缺值不给语气。 */
export function SourcedNumberCardTones({ updown }: { updown: 'cn' | 'intl' }) {
  const rows = [
    ['区间', '近 20 个交易日'],
    ['基准', '2026-11-17 收盘'],
  ] as const
  const convention = updown === 'cn' ? '红涨绿跌' : '绿涨红跌'
  return (
    <div style={WRAP} data-updown={updown}>
      <StaticCard
        caption={`上涨 tone=up（${convention}）`}
        name="20 日涨跌幅"
        value="+18.62%"
        tone="up"
        details={{ rows: rows }}
      />
      <StaticCard
        caption={`下跌 tone=down（${convention}）`}
        name="20 日涨跌幅"
        value="−7.05%"
        tone="down"
        details={{ rows: rows }}
      />
      <StaticCard
        caption={`零 tone=flat（${convention}）`}
        name="20 日涨跌幅"
        value="0.00%"
        tone="flat"
        details={{ rows: rows }}
      />
    </div>
  )
}

const MANY_ROWS: readonly (readonly [string, string])[] = [
  ['报告期', '2026 三季报（累计，2026-01-01 至 2026-09-30）'],
  ['公告日', '2026-10-30（更正公告 2026-11-14）'],
  ['单位', '元（人民币）'],
  ['口径', '归属于母公司股东的扣除非经常性损益后的净利润\n近四个季度滚动合计（TTM）\n含已披露的业绩预告修正'],
  ['最新价', '0.000000012345678 BTC'],
  ['昨收', '0.00'],
  ['今开', '—（停牌）'],
  ['换手率', '0.00%'],
  ['涨跌幅', '−100.00%'],
  ['数据源', 'exchange-filings.example.invalid/sz/000000/2026Q3/income-statement?revision=3'],
  ['更新于', '2026-12-16 15:00:03'],
  ['备注', '—'],
]

/** 最坏情况（break-ui）：超长中文简称、*ST 前缀、8 位以上小数、负数与零、停牌缺值、很多行。 */
export function SourcedNumberCardWorst() {
  return (
    <div style={WRAP}>
      <StaticCard
        caption="超长名、负的长数、很多行"
        name="*ST 华夏幸福基业控股（退市整理期）· 归属于母公司股东的扣除非经常性损益后的净利润"
        value="−1,234,567,890.12345678 元"
        tone="down"
        details={{
          rows: MANY_ROWS,
          notes: [
            '公司已进入退市整理期，最后交易日 2026-12-31；整理期内涨跌幅限制 10%，数据可能不完整。',
            '出处：https://exchange-filings.example.invalid/disclosure/2026/10/30/000000_2026Q3_annual_report_revision_3.pdf',
          ],
          footer: KEYS_HINT,
        }}
      />
      <StaticCard caption="停牌缺值、只有名与值" name="*ST 某" value="—" />
      <StaticCard
        caption="8 位以上小数、零"
        name="资金费率"
        value="0.00000000%"
        tone="flat"
        details={{ rows: [['结算', '每 8 小时']] }}
      />
    </div>
  )
}

// —— 表格里用：一张表共用一张卡，悬停 300ms 出、离开 150ms 收、已开着时换格立刻换；Tab 到格上立刻出，方向键换格，Esc 收。 ——

type Stock = { name: string; pe: string; revenue: string; change: string; tone: 'up' | 'down' | 'flat' }
const STOCKS: readonly Stock[] = [
  { name: '平安银行', pe: '4.87', revenue: '−8.12%', change: '+1.24%', tone: 'up' },
  { name: '*ST 华夏', pe: '—', revenue: '−63.40%', change: '−4.97%', tone: 'down' },
  { name: '贵州茅台', pe: '23.41', revenue: '+16.92%', change: '0.00%', tone: 'flat' },
]
const COLUMNS = ['pe', 'revenue', 'change'] as const
type Column = (typeof COLUMNS)[number]
const COLUMN_NAME: Readonly<Record<Column, string>> = { pe: '市盈率（TTM）', revenue: '营收同比', change: '今日涨跌幅' }
const HOVER_OPEN_MS = 300
const HOVER_CLOSE_MS = 150

function cardOf(stock: Stock, column: Column): SourcedNumberCardProps {
  if (column === 'change')
    return {
      name: `${stock.name} · ${COLUMN_NAME.change}`,
      value: stock.change,
      tone: stock.tone,
      details: {
        rows: [
          ['基准', '昨收'],
          ['更新于', '2026-12-16 15:00:03'],
        ],
      },
    }
  if (column === 'pe' && stock.pe === '—')
    return {
      name: `${stock.name} · ${COLUMN_NAME.pe}`,
      value: '—',
      details: {
        rows: [['报告期', '2026 三季报']],
        notes: ['近四个季度净利润合计为负，市盈率没有意义。'],
      },
    }
  return {
    name: `${stock.name} · ${COLUMN_NAME[column]}`,
    value: stock[column],
    details: {
      rows: [
        ['报告期', '2026 三季报'],
        ['公告日', '2026-10-30'],
        ['口径', column === 'pe' ? '收盘价 ÷ 近四季每股收益\n扣非' : '累计同比，追溯调整后'],
      ],
    },
  }
}

const TH: CSSProperties = {
  padding: '4px 12px',
  textAlign: 'right',
  fontWeight: 400,
  color: 'var(--k-content-secondary-foreground)',
}
const TD: CSSProperties = {
  padding: '4px 12px',
  textAlign: 'right',
  fontVariantNumeric: 'tabular-nums',
  outlineOffset: -2,
}

export function SourcedNumberTable({ updown }: { updown: 'cn' | 'intl' }) {
  const [at, setAt] = useState<{ row: number; column: number; keyboard: boolean } | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const cells = useRef<(HTMLTableCellElement | null)[]>([])
  useEffect(() => () => clearTimeout(timer.current), [])
  const later = (next: typeof at, delay: number) => {
    clearTimeout(timer.current)
    if (delay === 0) setAt(next)
    else timer.current = setTimeout(() => setAt(next), delay)
  }
  const move = (event: KeyboardEvent, row: number, column: number) => {
    const step: Record<string, [number, number]> = {
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
    }
    if (event.key === 'Escape') {
      later(null, 0)
      return
    }
    const d = step[event.key]
    if (!d) return
    event.preventDefault()
    const r = Math.min(STOCKS.length - 1, Math.max(0, row + d[0]))
    const c = Math.min(COLUMNS.length - 1, Math.max(0, column + d[1]))
    cells.current[r * COLUMNS.length + c]?.focus()
  }
  const card = at ? cardOf(STOCKS[at.row]!, COLUMNS[at.column]!) : null
  return (
    <div data-updown={updown} data-testid="numcard-table">
      <Popover open={card !== null} onOpenChange={(next) => !next && later(null, 0)}>
        <table style={{ borderCollapse: 'collapse', font: 'var(--text-data) var(--font-sans)' }}>
          <thead>
            <tr>
              <th style={{ ...TH, textAlign: 'left' }}>名称</th>
              {COLUMNS.map((column) => (
                <th key={column} scope="col" style={TH}>
                  {COLUMN_NAME[column]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {STOCKS.map((stock, row) => (
              <tr key={stock.name}>
                <th scope="row" style={{ ...TH, textAlign: 'left', color: 'var(--k-content-primary-foreground)' }}>
                  {stock.name}
                </th>
                {COLUMNS.map((column, c) => {
                  const active = at?.row === row && at.column === c
                  const text = stock[column]
                  return (
                    <td
                      key={column}
                      ref={(node) => {
                        cells.current[row * COLUMNS.length + c] = node
                      }}
                      tabIndex={0}
                      style={{
                        ...TD,
                        color:
                          column === 'change'
                            ? `var(--k-tone-${stock.tone}-foreground)`
                            : 'var(--k-content-primary-foreground)',
                      }}
                      aria-describedby={active ? 'numcard-demo' : undefined}
                      onPointerEnter={() => later({ row, column: c, keyboard: false }, at ? 0 : HOVER_OPEN_MS)}
                      onPointerLeave={(event) => event.pointerType !== 'touch' && later(null, HOVER_CLOSE_MS)}
                      onFocus={() => later({ row, column: c, keyboard: true }, 0)}
                      onBlur={() => later(null, HOVER_CLOSE_MS)}
                      onKeyDown={(event) => move(event, row, c)}
                    >
                      {active ? (
                        <PopoverAnchor asChild>
                          <span>{text}</span>
                        </PopoverAnchor>
                      ) : (
                        text
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
        {card && (
          <PopoverContent
            role="tooltip"
            appearance={{ variant: 'bare', material: 'solid' }}
            className="k-mat-overlay"
            side="bottom"
            align="end"
            data-testid="numcard-pop"
            onOpenAutoFocus={(event) => event.preventDefault()}
            onCloseAutoFocus={(event) => event.preventDefault()}
            onPointerEnter={() => clearTimeout(timer.current)}
            onPointerLeave={() => later(null, HOVER_CLOSE_MS)}
          >
            <SourcedNumberCard
              id="numcard-demo"
              {...card}
              details={{ footer: at?.keyboard ? KEYS_HINT : '键盘：Tab 到格上' }}
            />
          </PopoverContent>
        )}
      </Popover>
    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section style={{ ...COL, gap: 12 }}>
      <h3 style={{ ...CAP, margin: 0, fontWeight: 600 }}>{title}</h3>
      {children}
    </section>
  )
}

export function SourcedNumberCardDemo() {
  const [updown, setUpdown] = useState<'cn' | 'intl'>('cn')
  return (
    <div style={{ ...COL, gap: 24 }}>
      <ToggleGroup
        size="sm"
        aria-label="涨跌约定"
        value={updown}
        onValueChange={(next) => next && setUpdown(next as 'cn' | 'intl')}
        data-testid="numcard-updown"
      >
        <ToggleGroupItem value="cn">红涨绿跌</ToggleGroupItem>
        <ToggleGroupItem value="intl">绿涨红跌</ToggleGroupItem>
      </ToggleGroup>
      <Section title="表格里用：悬停或 Tab 到数字上（一张表共用一张卡，实色材质）">
        <SourcedNumberTable updown={updown} />
      </Section>
      <Section title="三种常见的卡">
        <SourcedNumberCardKinds />
      </Section>
      <Section title="带方向的值：语气由调用方给，颜色跟涨跌约定">
        <SourcedNumberCardTones updown={updown} />
      </Section>
      <Section title="最坏情况">
        <SourcedNumberCardWorst />
      </Section>
    </div>
  )
}
