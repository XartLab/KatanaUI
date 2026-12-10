// SPDX-License-Identifier: MIT
// HUD 套件（#373）的演示：一个组合场景（HudStage 里放 HudPanel、HudCallout 钉在 Sparkline 最新点上、HudBrackets 框住一个读数、HudRings 底座、HudScan 叠层），
// 青与琥珀两套；再把每个件单独摆一遍；最后是最坏情况（超长 *ST 名、8 位小数币价、负数与零、停牌缺值、空读数、贴右边的引线、240px 窄容器）。
// 数据全是写死的演示数据，不是行情。切换品种是按钮（演示 HudBrackets 的收拢），没有实时刷新。
import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import {
  Button,
  HudBrackets,
  HudCallout,
  HudLayer,
  HudPanel,
  HudReadout,
  HudRings,
  HudScan,
  HudStage,
  Sparkline,
  type HudReadoutRow,
  type HudTone,
} from '../../src/index.ts'
import { Row } from './parts.tsx'

/** 演示用的台面底色：只读 HUD 的色调变量（--hud-deep / --hud-void，由 data-tone 给）。 */
const DECK: CSSProperties = {
  position: 'relative',
  overflow: 'hidden',
  width: '100%',
  aspectRatio: '16 / 9',
  background: 'radial-gradient(75% 75% at 55% 62%, var(--hud-deep) 0%, var(--hud-void) 100%)',
  color: 'var(--hud-line)',
  font: 'var(--text-caption) var(--font-mono)',
}

/** 量 selector 那个元素的中心相对 host 的位置（Sparkline 的最新点）：图量好尺寸、重画后都重新量。 */
function useAnchor(selector: string) {
  const host = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState<{ x: number; y: number } | null>(null)
  useLayoutEffect(() => {
    const el = host.current
    if (!el) return
    const measure = () => {
      const target = el.querySelector(selector)
      if (!target) return
      const a = el.getBoundingClientRect()
      const b = target.getBoundingClientRect()
      const next = { x: Math.round(b.left + b.width / 2 - a.left), y: Math.round(b.top + b.height / 2 - a.top) }
      setAt((prev) => (prev && prev.x === next.x && prev.y === next.y ? prev : next))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    const mutations = new MutationObserver(measure)
    mutations.observe(el, { subtree: true, attributes: true, childList: true })
    return () => {
      observer.disconnect()
      mutations.disconnect()
    }
  }, [selector])
  return { host, at }
}

const LAST_DOT = '.k-spark-dot:not(.is-hover)'

/** 一张 Sparkline，HudCallout 钉在它的最新点上。 */
function PinnedSpark({
  values,
  label,
  pin,
  height = 72,
}: {
  values: number[]
  label: string
  pin: string
  height?: number
}) {
  const { host, at } = useAnchor(LAST_DOT)
  // 上方留 48px 给引线（斜上 40px、字在 46px 处）：放在 HudPanel 里时，卡的切角会裁掉伸出去的部分。
  return (
    <div ref={host} style={{ position: 'relative', paddingTop: 48 }}>
      <Sparkline height={height} label={label} values={values} variant="line" />
      {at ? <HudCallout label={pin} x={at.x} y={at.y} /> : null}
    </div>
  )
}

type Instrument = { code: string; name: string; price: string; rows: HudReadoutRow[]; spark: number[]; pin: string }

// 演示数据：两只写死的品种，不是行情。
const INSTRUMENTS: readonly Instrument[] = [
  {
    code: '600519.XSHG',
    name: 'KWEICHOW',
    price: '1712.40',
    rows: [
      ['BID SIZE', '1905'],
      ['ASK SIZE', '1723'],
      ['IMBALANCE', '0.05'],
      ['MID', '1712.40'],
    ],
    spark: [1690, 1694, 1701, 1698, 1704, 1709, 1703, 1706, 1711, 1712.4],
    pin: 'LAST 1712.40',
  },
  {
    code: '000001.XSHE',
    name: 'PING AN BANK',
    price: '11.82',
    rows: [
      ['BID SIZE', '48210'],
      ['ASK SIZE', '51877'],
      ['IMBALANCE', '-0.04'],
      ['MID', '11.82'],
    ],
    spark: [11.96, 11.93, 11.9, 11.91, 11.87, 11.85, 11.86, 11.84, 11.83, 11.82],
    pin: 'LAST 11.82',
  },
]

/** 组合场景：舞台里三层（远：底座环；中：盘口卡、走势卡；近：虚焦的说明卡），取景框框住大号价格，扫描线盖在最上。 */
function Composite({ tone }: { tone: HudTone }) {
  const [i, setI] = useState(0)
  const it = INSTRUMENTS[i]!
  return (
    <div className="gal-stack" style={{ gap: 8, width: '100%' }}>
      <Row>
        <Button size="sm" onClick={() => setI((n) => (n + 1) % INSTRUMENTS.length)}>
          切换品种
        </Button>
        <span className="gal-note">
          换品种时取景框从外侧 8px 收拢（snappy）；指针在台面上移动时三层按深度反向平移，最近一层虚焦。
        </span>
      </Row>
      <HudStage aria-label={`HUD 组合示例（${tone}）`} as="section" data-gallery-hud={tone} style={DECK} tone={tone}>
        <HudLayer depth={0.35} style={{ position: 'absolute', left: '22%', right: '22%', bottom: '4%' }}>
          <HudRings />
        </HudLayer>
        <HudLayer
          depth={0.7}
          style={{ position: 'absolute', top: '8%', left: '5%', width: 'clamp(180px, 34%, 300px)' }}
        >
          <HudPanel skew={4} title={`BOOK · ${it.code}`}>
            <HudReadout rows={it.rows} />
          </HudPanel>
        </HudLayer>
        <HudLayer
          depth={0.7}
          style={{ position: 'absolute', top: '10%', right: '6%', width: 'clamp(200px, 40%, 340px)' }}
        >
          <HudPanel skew={-4} title="TAPE · 10 TICKS">
            <PinnedSpark label={`${it.name} 最近 10 刻，演示数据`} pin={it.pin} values={it.spark} />
          </HudPanel>
        </HudLayer>
        <HudLayer depth={0.7} style={{ position: 'absolute', left: '50%', top: '58%', translate: '-50% 0' }}>
          <HudBrackets lockKey={it.code}>
            <span style={{ color: 'var(--hud-ink)', font: '400 clamp(18px, 4cqi, 34px) / 1 var(--font-mono)' }}>
              {it.price}
            </span>
          </HudBrackets>
        </HudLayer>
        <HudLayer
          depth={1}
          style={{ position: 'absolute', left: '-2%', bottom: '-4%', width: 'clamp(200px, 30%, 320px)' }}
        >
          <HudPanel skew={10} title="NOTE">
            <HudReadout rows={[['DATA', 'DEMO · NOT MARKET DATA']]} />
          </HudPanel>
        </HudLayer>
        <HudScan />
      </HudStage>
    </div>
  )
}

function Case({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="gal-stack" style={{ gap: 6, width: '100%' }}>
      <span className="gal-cap" style={{ width: 'auto' }}>
        {name}
      </span>
      {children}
    </div>
  )
}

/** 单件摆在一块小台面上（台面不是件的一部分，只给深色底）。 */
function Pad({ tone = 'cyan', children, height }: { tone?: HudTone; children: ReactNode; height?: number }) {
  return (
    <HudStage
      style={{ ...DECK, aspectRatio: undefined, height, display: 'grid', placeItems: 'center', padding: 16 }}
      tone={tone}
    >
      {children}
    </HudStage>
  )
}

function Parts() {
  const [i, setI] = useState(0)
  return (
    <div
      style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', width: '100%' }}
    >
      <Case name="HudPanel + HudReadout（skew=0、无标题也行）">
        <Pad height={180}>
          <div style={{ width: 220 }}>
            <HudPanel title="DEPTH">
              <HudReadout
                rows={[
                  ['LEVELS', '10 × 2'],
                  ['SNAPSHOTS', '46'],
                  ['WALL', 'L6'],
                ]}
              />
            </HudPanel>
          </div>
        </Pad>
      </Case>
      <Case name="HudCallout（钉在 Sparkline 最新点上）">
        <Pad height={180}>
          <div style={{ width: '100%' }}>
            <PinnedSpark label="演示走势，向上" pin="LAST 1712.40" values={INSTRUMENTS[0]!.spark} />
          </div>
        </Pad>
      </Case>
      <Case name="HudRings（tilt 0.35，外圈虚线环在转）">
        <Pad height={180}>
          <div style={{ width: '80%' }}>
            <HudRings />
          </div>
        </Pad>
      </Case>
      <Case name="HudScan（扫描线 + 扫光，flicker 整层闪）">
        <Pad height={180}>
          <span style={{ color: 'var(--hud-ink)', letterSpacing: '0.2em' }}>SCAN</span>
          <HudScan flicker />
        </Pad>
      </Case>
      <Case name="HudBrackets（点按钮换目标：收拢一次）">
        <Pad height={180} tone="amber">
          <div style={{ display: 'grid', gap: 12, placeItems: 'center' }}>
            <HudBrackets lockKey={i}>
              <span style={{ color: 'var(--hud-ink)', font: '400 24px / 1 var(--font-mono)' }}>
                {INSTRUMENTS[i % 2]!.code}
              </span>
            </HudBrackets>
            <Button size="sm" onClick={() => setI((n) => n + 1)}>
              换目标
            </Button>
          </div>
        </Pad>
      </Case>
    </div>
  )
}

/** 最坏情况：同一套件喂最难的真实数据。 */
function Worst() {
  return (
    <div
      data-gallery-worst=""
      style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', width: '100%' }}
    >
      <Pad height={220}>
        <div style={{ width: 240 }}>
          <HudPanel skew={4} title="BOOK · *ST 长江三峡能源装备制造股份有限公司（退市整理期）">
            <HudReadout
              rows={[
                ['BID SIZE', '1,284,000,000,000'],
                ['ASK SIZE', '0'],
                ['IMBALANCE', '-1.00'],
                ['MID', '—'],
                ['BTC/USDT', '0.00000841'],
                ['跌停', '-10.00%'],
              ]}
            />
          </HudPanel>
        </div>
      </Pad>
      <Pad height={220} tone="amber">
        <div style={{ width: 240 }}>
          <HudPanel title="空读数（rows=[]）">
            <HudReadout rows={[]} />
          </HudPanel>
        </div>
      </Pad>
      <Pad height={220}>
        <div style={{ width: '100%' }}>
          <PinnedSpark
            label="停牌后复牌，演示数据"
            pin="LAST 0.00000841 BTC（贴右边，往左翻）"
            values={[0.0000091, 0.0000088, 0.0000087, 0.0000085, 0.0000084, 0.00000841]}
          />
        </div>
      </Pad>
      <Pad height={220}>
        <HudBrackets lockKey="*ST">
          <span style={{ color: 'var(--hud-ink)', font: '400 14px / 1.4 var(--font-mono)' }}>*ST 长江三峡能源装备</span>
        </HudBrackets>
      </Pad>
    </div>
  )
}

export function HudKitDemo() {
  return (
    <div className="gal-stack" data-gallery-motion="hud-kit" style={{ width: '100%', maxWidth: 960, gap: 16 }}>
      <Case name="组合：青（tone=cyan）">
        <Composite tone="cyan" />
      </Case>
      <Case name="组合：琥珀（tone=amber）">
        <Composite tone="amber" />
      </Case>
      <Case name="单件">
        <Parts />
      </Case>
      <Case name="最坏情况：超长 *ST 名、1e12 的量、8 位小数币价、负数与零、停牌缺值、空读数、贴右边往左翻的引线、窄到 240px">
        <Worst />
      </Case>
    </div>
  )
}
