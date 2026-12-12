// SPDX-License-Identifier: MIT
// #391 第三批 fx（A）的演示：连续圆角、液态玻璃。只摆件本身的变体与最坏情况，不编产品页面。
import type { CSSProperties, ReactNode } from 'react'
import { ContinuousCorners, ContourField, LiquidGlass } from '../../src/index.ts'
import { Cell, Row } from './parts.tsx'

const GRID: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
  gap: 12,
  width: '100%',
  maxWidth: 960,
}
const FRAME: CSSProperties = {
  display: 'grid',
  placeItems: 'center',
  minHeight: 180,
  padding: 16,
  border: '1px solid var(--line-100)',
  background: 'var(--k-surface-base-background)',
}
const INNER: CSSProperties = { background: 'var(--k-container-secondary-background)' }
const TILE: CSSProperties = { width: 120, height: 120, display: 'grid', placeItems: 'center' }

// —— ContinuousCorners ——
const EXPONENTS = [
  { n: 2, name: 'n = 2：普通圆角' },
  { n: 2 ** 1.25, name: 'n = 2^1.25 ≈ 2.38（默认）' },
  { n: 4, name: 'n = 4：squircle' },
  { n: 8, name: 'n = 8：接近直角' },
]

export function ContinuousCornersDemo() {
  return (
    <div className="gal-stack" data-gallery-motion="continuous-corners" style={{ width: '100%', maxWidth: 960 }}>
      <Row>
        <span className="gal-note">
          每个角是 |x/R|^n + |y/R|^n = 1；原生 corner-shape: superellipse(log2 n)，不支持时 clip-path:
          path()。边框是描边路径。
        </span>
      </Row>
      <div style={{ ...GRID, gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))' }}>
        {EXPONENTS.map(({ n, name }) => (
          <Cell key={n} name={`${name} · R 40`}>
            <div style={FRAME}>
              <ContinuousCorners n={n} radius={40} stroke={1} style={TILE}>
                {n.toFixed(2)}
              </ContinuousCorners>
            </div>
          </Cell>
        ))}
      </div>
      <div style={GRID}>
        <Cell name="原生 corner-shape（render=auto）">
          <div style={FRAME}>
            <ContinuousCorners n={4} radius={40} stroke={2} style={TILE}>
              native
            </ContinuousCorners>
          </div>
        </Cell>
        <Cell name="裁剪回退 clip-path（render=path）">
          <div style={FRAME}>
            <ContinuousCorners n={4} radius={40} render="path" stroke={2} style={TILE}>
              path
            </ContinuousCorners>
          </div>
        </Cell>
        <Cell name="嵌套：32 / p 12 → 20 / p 8 → 12">
          <div style={FRAME}>
            <ContinuousCorners padding={12} radius={32} stroke={1} style={{ width: 200 }}>
              <ContinuousCorners padding={8} stroke={1} style={INNER}>
                <ContinuousCorners stroke={1} style={{ padding: '8px 12px' }}>
                  R − p，角心重合
                </ContinuousCorners>
              </ContinuousCorners>
            </ContinuousCorners>
          </div>
        </Cell>
      </div>
      <div style={GRID}>
        <Cell name="最坏情况：R < p，内层夹到 0">
          <div style={FRAME}>
            <ContinuousCorners padding={16} radius={8} stroke={1} style={{ width: 160 }}>
              <ContinuousCorners stroke={1} style={{ ...INNER, padding: 8 }}>
                r = max(0, 8 − 16) = 0
              </ContinuousCorners>
            </ContinuousCorners>
          </div>
        </Cell>
        <Cell name="最坏情况：极小尺寸 8×8、R 远大于边长（夹到一半）">
          <div style={{ ...FRAME, gridAutoFlow: 'column', gap: 16 }}>
            <ContinuousCorners radius={40} render="path" stroke={1} style={{ width: 8, height: 8 }} />
            <ContinuousCorners radius={400} stroke={1} style={{ width: 120, height: 40 }} />
            <ContinuousCorners radius={0} stroke={1} style={{ width: 40, height: 40 }} />
          </div>
        </Cell>
        <Cell name="最坏情况：超长不断行文字">
          <div style={FRAME}>
            <ContinuousCorners padding={12} radius={20} stroke={1} style={{ width: 180 }}>
              averylongunbroken_identifier_without_any_spaces_that_must_still_wrap_inside
            </ContinuousCorners>
          </div>
        </Cell>
      </div>
    </div>
  )
}

// —— LiquidGlass ——
function Contour({ children, height = 220 }: { children: ReactNode; height?: number }) {
  return (
    <div style={{ ...FRAME, position: 'relative', padding: 0, minHeight: height, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0 }}>
        <ContourField accentLevel={6} className="gal-fx-fill" paused seed={7} />
      </div>
      <div style={{ position: 'relative', display: 'grid', placeItems: 'center', width: '100%', height: '100%' }}>
        {children}
      </div>
    </div>
  )
}

const STRIPES: CSSProperties = {
  background:
    'repeating-linear-gradient(90deg, var(--k-content-primary-foreground) 0 2px, transparent 2px 14px), repeating-linear-gradient(0deg, var(--k-content-secondary-foreground) 0 2px, var(--k-surface-sunken-background) 2px 14px)',
}
function Stripes({ children, height = 220 }: { children: ReactNode; height?: number }) {
  return <div style={{ ...FRAME, ...STRIPES, minHeight: height }}>{children}</div>
}
/** 一半最亮、一半最暗：可读性保底按这两头算。 */
const SPLIT: CSSProperties = {
  background:
    'linear-gradient(90deg, var(--k-content-primary-foreground) 0 50%, var(--k-surface-sunken-background) 50% 100%)',
}

const GLASS_TEXT = (
  <>
    <strong>玻璃面板</strong>
    <div className="gal-note" style={{ color: 'inherit' }}>
      边缘按厚玻璃折射，中间是平的
    </div>
  </>
)

export function LiquidGlassDemo() {
  return (
    <div className="gal-stack" data-gallery-motion="liquid-glass" style={{ width: '100%', maxWidth: 960 }}>
      <Row>
        <span className="gal-note">
          位移 = 最大位移 · tan(α − β) / tan(α₀ − β₀)：最外沿最大，往里单调减到 0。只有 Chromium
          画折射，其余浏览器是普通模糊玻璃。
        </span>
      </Row>
      <div style={GRID}>
        <Cell name="默认（等高线场上）">
          <Contour>
            <LiquidGlass style={{ width: 200 }}>{GLASS_TEXT}</LiquidGlass>
          </Contour>
        </Cell>
        <Cell name="条纹背景：看得出边上的弯折">
          <Stripes>
            <LiquidGlass style={{ width: 200 }}>{GLASS_TEXT}</LiquidGlass>
          </Stripes>
        </Cell>
        <Cell name="不加着色（legibility 0）· 更厚的边">
          <Stripes>
            <LiquidGlass bezel={36} legibility={0} refraction={30} style={{ width: 200, height: 120 }} />
          </Stripes>
        </Cell>
        <Cell name="lens off：普通模糊玻璃（其余浏览器的样子）">
          <Stripes>
            <LiquidGlass lens="off" style={{ width: 200 }}>
              {GLASS_TEXT}
            </LiquidGlass>
          </Stripes>
        </Cell>
        <Cell name="n = 2 普通圆角 · n = 4 squircle">
          <Stripes>
            <div style={{ display: 'flex', gap: 12 }}>
              <LiquidGlass n={2} radius={32} style={{ width: 90, height: 90, display: 'grid', placeItems: 'center' }}>
                n = 2
              </LiquidGlass>
              <LiquidGlass n={4} radius={32} style={{ width: 90, height: 90, display: 'grid', placeItems: 'center' }}>
                n = 4
              </LiquidGlass>
            </div>
          </Stripes>
        </Cell>
        <Cell name="可读性保底：背后一半最亮、一半最暗">
          <div style={{ ...FRAME, ...SPLIT }}>
            <LiquidGlass style={{ width: 200 }}>{GLASS_TEXT}</LiquidGlass>
          </div>
        </Cell>
      </div>
      <div style={GRID}>
        <Cell name="最坏情况：24×24（短边 < 32，不折射）">
          <Stripes height={140}>
            <LiquidGlass padding={0} radius={8} style={{ width: 24, height: 24 }} />
          </Stripes>
        </Cell>
        <Cell name="最坏情况：超长不断行文字">
          <Stripes height={140}>
            <LiquidGlass style={{ width: 180 }}>
              https://example.com/a/very/long/path/without/any/spaces/that/should/still/wrap/inside/the/glass
            </LiquidGlass>
          </Stripes>
        </Cell>
        <Cell name="最坏情况：圆角 0、radius 大过短边、扁条">
          <Stripes height={140}>
            <div style={{ display: 'grid', gap: 8, justifyItems: 'center' }}>
              <LiquidGlass legibility={0} radius={0} style={{ width: 160, height: 36 }} />
              <LiquidGlass legibility={0} radius={200} style={{ width: 160, height: 36 }} />
            </div>
          </Stripes>
        </Cell>
      </div>
    </div>
  )
}

export const FX3A_DEMOS = {
  'continuous-corners': ContinuousCornersDemo,
  'liquid-glass': LiquidGlassDemo,
} as const
