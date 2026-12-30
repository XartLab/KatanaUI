// SPDX-License-Identifier: MIT
// #387 拓展 fx 第二批（A）的演示：ShockwaveRing、DepthRing、FluidGradient、BookCard、TargetLock。
// 灵感取自 vibedesign.tips 与 designeer.xyz，数学在 src/lib；演示只放几何、材质与通用内容，不带具体业务场景。
// 每件 2–4 个有区别的预设 + 一个 still 定格帧 + 减少动态效果；开着「实时」时自动播（自动化浏览器默认暂停，按钮照样能点）。
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { Button, MotionPreference } from '../../src/index.ts'
import { FluidGradient, type FluidPreset } from '../../src/motion/background/fluid-gradient.tsx'
import { ShockwaveRing } from '../../src/motion/effect/shockwave-ring.tsx'
import { TargetLock } from '../../src/motion/effect/target-lock.tsx'
import { BookCard } from '../../src/motion/surface/book-card.tsx'
import { DepthRing } from '../../src/motion/surface/depth-ring.tsx'
import { LiveToggle } from '../LiveToggle.tsx'
import { useLiveEnabled } from '../live-sim.ts'
import { Cell, Row } from './parts.tsx'

const LIVE_LABELS = { group: '演示自动播放', live: '实时', paused: '暂停' }

const SCENE_GRID: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
  gap: 12,
  width: '100%',
  maxWidth: 900,
}
const FRAME: CSSProperties = {
  position: 'relative',
  width: '100%',
  overflow: 'hidden',
  border: '1px solid var(--k-container-border)',
  background: 'var(--k-surface-base-background)',
}
const CENTER: CSSProperties = { height: '100%', display: 'grid', placeItems: 'center', textAlign: 'center' }

function Scene({ name, children, height = 170 }: { name: string; children: ReactNode; height?: number }) {
  return (
    <Cell name={name}>
      <div style={{ ...FRAME, height }}>{children}</div>
    </Cell>
  )
}

function Label({ title, note }: { title: string; note?: string }) {
  return (
    <div style={CENTER}>
      <div
        style={{
          padding: '6px 12px',
          background: 'color-mix(in oklch, var(--k-surface-base-background) 72%, transparent)',
        }}
      >
        <strong className="k-text-title">{title}</strong>
        {note ? (
          <div className="k-text-caption" style={{ color: 'var(--k-content-secondary-foreground)', marginTop: 4 }}>
            {note}
          </div>
        ) : null}
      </div>
    </div>
  )
}

/** 开着「实时」时每 ms 毫秒加一；暂停时不动。 */
function usePulse(ms: number): number {
  const [live] = useLiveEnabled()
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!live) return
    const id = window.setInterval(() => setCount((value) => value + 1), ms)
    return () => window.clearInterval(id)
  }, [live, ms])
  return count
}

// —— ShockwaveRing ——
export function ShockwaveRingDemo() {
  const auto = usePulse(1800)
  const [manual, setManual] = useState(0)
  const pulse = auto + manual
  return (
    <div className="gal-stack" data-gallery-motion="shockwave-ring" style={{ width: '100%', maxWidth: 900 }}>
      <Row>
        <LiveToggle labels={LIVE_LABELS} />
        <Button size="sm" onClick={() => setManual((value) => value + 1)}>
          放一道
        </Button>
        <span className="gal-note">
          点任一框也会从点击处放。半径走 hover 曲线、单环 --dur-settle；环面积 × 强度恒为 π·w0²，尾段 15% 淡出。
        </span>
      </Row>
      <div style={SCENE_GRID}>
        <Scene name="单环 · thickness 16 · 强调色">
          <ShockwaveRing className="gal-fx-fill" trigger={pulse}>
            <div style={{ height: 170 }}>
              <Label title="PING" note="单环" />
            </div>
          </ShockwaveRing>
        </Scene>
        <Scene name="三重环 · thickness 24">
          <ShockwaveRing className="gal-fx-fill" rings={3} thickness={24} trigger={pulse}>
            <div style={{ height: 170 }}>
              <Label title="ECHO ×3" />
            </div>
          </ShockwaveRing>
        </Scene>
        <Scene name="折射 · 角落起波 · 信息色">
          <ShockwaveRing
            className="gal-fx-fill"
            color="var(--k-status-info-foreground)"
            origin={[0.15, 0.8]}
            refract
            rings={2}
            trigger={pulse}
          >
            <div style={{ ...CENTER, height: 170, padding: 16 }}>
              <p className="k-text-body" style={{ margin: 0 }}>
                环经过时下面的字会被扭一下：feDisplacementMap 的位移 = 14px × 当前最强一环的强度。
              </p>
            </div>
          </ShockwaveRing>
        </Scene>
        <Scene name="定格：总进度 0.35（still）">
          <ShockwaveRing className="gal-fx-fill" rings={3} still={{ progress: 0.35 }} thickness={20}>
            <div style={{ height: 170 }} />
          </ShockwaveRing>
        </Scene>
        <Scene name="减少动态效果：不放环">
          <MotionPreference value="reduce">
            <ShockwaveRing className="gal-fx-fill" trigger={pulse}>
              <div style={{ height: 170 }}>
                <Label title="静止" note="点了也不放" />
              </div>
            </ShockwaveRing>
          </MotionPreference>
        </Scene>
        <Scene name="最坏情况：很小的框、很粗的环" height={60}>
          <ShockwaveRing className="gal-fx-fill" rings={4} thickness={40} trigger={pulse}>
            <div style={{ height: 60 }} />
          </ShockwaveRing>
        </Scene>
      </div>
    </div>
  )
}

// —— DepthRing ——
const RING_CARDS = ['Aurora', 'Basalt', 'Cirrus', 'Delta', 'Ember', 'Fjord', 'Glacier', 'Harbor']
function RingCardBody({ name, i }: { name: string; i: number }) {
  return (
    <div style={{ height: '100%', padding: 12, display: 'grid', alignContent: 'space-between' }}>
      <span className="k-text-caption" style={{ color: 'var(--k-content-secondary-foreground)' }}>
        {String(i + 1).padStart(2, '0')}
      </span>
      <strong className="k-text-title">{name}</strong>
    </div>
  )
}

export function DepthRingDemo() {
  const auto = usePulse(2400)
  const [front, setFront] = useState(0)
  return (
    <div className="gal-stack" data-gallery-motion="depth-ring" style={{ width: '100%', maxWidth: 900 }}>
      <Row>
        <LiveToggle labels={LIVE_LABELS} />
        <span className="gal-note">
          拖拽、滚轮或聚焦后按 ← →；松手吸附到最近一张。模糊与暗度 ∝ 离前景平面的距离（正后方 6px、暗 0.6）。
        </span>
      </Row>
      <Row name={`8 张 · 随环转（facing="ring"）· 当前第 ${front + 1} 张`}>
        <div style={{ width: '100%', maxWidth: 640, paddingBlock: 16 }}>
          <DepthRing aria-label="八张样卡" onIndexChange={setFront}>
            {RING_CARDS.map((name, i) => (
              <RingCardBody i={i} key={name} name={name} />
            ))}
          </DepthRing>
        </div>
      </Row>
      <Row name='5 张 · 总朝向观者（facing="camera"）· 前倾 12° · 实时时自动转'>
        <div style={{ width: '100%', maxWidth: 640, paddingBlock: 24 }}>
          <DepthRing aria-label="五张样卡" cardHeight={100} cardWidth={150} facing="camera" index={auto % 5} tilt={12}>
            {RING_CARDS.slice(0, 5).map((name, i) => (
              <RingCardBody i={i} key={name} name={name} />
            ))}
          </DepthRing>
        </div>
      </Row>
      <Row name="12 张小卡 · 景深加重（maxBlur 10、maxDim 0.8）">
        <div style={{ width: '100%', maxWidth: 640, paddingBlock: 16 }}>
          <DepthRing aria-label="十二张小卡" cardHeight={64} cardWidth={96} gap={10} maxBlur={10} maxDim={0.8}>
            {Array.from({ length: 12 }, (_, i) => (
              <div key={i} style={{ ...CENTER, fontVariantNumeric: 'tabular-nums' }}>
                {String(i + 1).padStart(2, '0')}
              </div>
            ))}
          </DepthRing>
        </div>
      </Row>
      <Row name="定格：转到 2.5 张之间（still）">
        <div style={{ width: '100%', maxWidth: 640, paddingBlock: 16 }}>
          <DepthRing aria-label="定格样卡" still={{ position: 2.5 }}>
            {RING_CARDS.slice(0, 6).map((name, i) => (
              <RingCardBody i={i} key={name} name={name} />
            ))}
          </DepthRing>
        </div>
      </Row>
      <Row name="减少动态效果：吸附直接到位 · 最坏情况：只有 2 张、超长标题">
        <MotionPreference value="reduce">
          <div style={{ width: '100%', maxWidth: 640, paddingBlock: 16 }}>
            <DepthRing aria-label="两张卡">
              <RingCardBody i={0} name="一个非常非常长、长到要折行甚至溢出卡片的标题" />
              <RingCardBody i={1} name="B" />
            </DepthRing>
          </div>
        </MotionPreference>
      </Row>
    </div>
  )
}

// —— FluidGradient ——
const FLUID_SCENES: { name: string; palette: FluidPreset; warp: number; scale: number; speed: number }[] = [
  { name: 'graphite · warp 1.6 · scale 0.9（默认）', palette: 'graphite', warp: 1.6, scale: 0.9, speed: 1 },
  { name: 'ember · 一点强调色 · warp 1.6', palette: 'ember', warp: 1.6, scale: 0.9, speed: 1 },
  { name: 'graphite · warp 3 · scale 0.8 · 慢', palette: 'graphite', warp: 3, scale: 0.8, speed: 0.6 },
  { name: 'graphite · warp 0.8 · scale 1.8 · 快', palette: 'graphite', warp: 0.8, scale: 1.8, speed: 1.4 },
]
export function FluidGradientDemo() {
  const [live] = useLiveEnabled()
  const [seed, setSeed] = useState(4)
  return (
    <div className="gal-stack" data-gallery-motion="fluid-gradient" style={{ width: '100%', maxWidth: 900 }}>
      <Row>
        <LiveToggle labels={LIVE_LABELS} />
        <Button size="sm" onClick={() => setSeed((value) => value + 1)}>
          换种子（{seed}）
        </Button>
        <span className="gal-note">
          颜色只取 2–4 个语义 token；同种子同时刻永远同一帧；每 6px 一个采样、30 帧封顶。
        </span>
      </Row>
      <div style={SCENE_GRID}>
        {FLUID_SCENES.map((scene) => (
          <Scene key={scene.name} name={scene.name}>
            <FluidGradient
              className="gal-fx-fill"
              palette={scene.palette}
              paused={!live}
              scale={scene.scale}
              seed={seed}
              speed={scene.speed}
              warp={scene.warp}
            >
              <div style={{ height: 170 }}>
                <Label title={scene.palette.toUpperCase()} />
              </div>
            </FluidGradient>
          </Scene>
        ))}
        <Scene name="自选 token：--k-surface-sunken-background → --accent">
          <FluidGradient
            className="gal-fx-fill"
            palette={['--k-surface-sunken-background', '--accent']}
            paused={!live}
            seed={seed}
          />
        </Scene>
        <Scene name="定格：t = 2（still）">
          <FluidGradient className="gal-fx-fill" palette="ember" seed={seed} still={{ time: 2 }} />
        </Scene>
        <Scene name="减少动态效果：t = 0 的一帧">
          <MotionPreference value="reduce">
            <FluidGradient className="gal-fx-fill" palette="graphite" seed={seed} />
          </MotionPreference>
        </Scene>
        <Scene name="最坏情况：warp 0（退化成普通噪声）、很窄" height={40}>
          <FluidGradient className="gal-fx-fill" paused={!live} seed={seed} warp={0} />
        </Scene>
      </div>
    </div>
  )
}

// —— BookCard ——
function Cover({ title, note }: { title: string; note: string }) {
  return (
    <span style={{ display: 'grid', height: '100%', padding: 14, alignContent: 'space-between' }}>
      <span className="k-text-caption" style={{ color: 'var(--k-content-tertiary-foreground)' }}>
        {note}
      </span>
      <strong className="k-text-title">{title}</strong>
    </span>
  )
}
function Inside({ children }: { children: ReactNode }) {
  return (
    <div className="k-text-body" style={{ padding: 14, height: '100%', display: 'grid', alignContent: 'end' }}>
      {children}
    </div>
  )
}

/** 一本书摊开后是两张宽（或两张高），整本居中，所以每格四周各留半张，翻开不压到邻居。 */
function BookSlot({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div style={{ display: 'grid', justifyItems: 'center', padding: '84px 0 12px', overflow: 'hidden' }}>
      <Cell name={name}>{children}</Cell>
    </div>
  )
}

export function BookCardDemo() {
  const auto = usePulse(2200)
  return (
    <div className="gal-stack" data-gallery-motion="book-card" style={{ width: '100%', maxWidth: 900 }}>
      <Row>
        <LiveToggle labels={LIVE_LABELS} />
        <span className="gal-note">
          悬停翻开（精细指针），点按或回车切换；翻过 90° 后整本平移，摊开的书仍居中。书脊折痕 ∝ (1 − cos
          θ)/2，封面投在内页的影 ∝ (1 + cos θ)/2，gentle 令牌曲线。
        </span>
      </Row>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(460px, 1fr))', gap: 16 }}>
        <BookSlot name="左铰链 · 翻到 160°（默认）">
          <BookCard cover={<Cover note="VOL. 01" title="Field notes" />} label="翻开 Field notes">
            <Inside>里页：内容槽放什么都行，翻开前不可聚焦。</Inside>
          </BookCard>
        </BookSlot>
        <BookSlot name="半开 100° · 封面背面有字 · 只按开">
          <BookCard
            back={<Inside>封面背面</Inside>}
            cover={<Cover note="VOL. 02" title="Sketchbook" />}
            label="翻开 Sketchbook"
            openAngle={100}
            trigger="press"
          >
            <Inside>翻到 100° 时看得到封面背面一角。</Inside>
          </BookCard>
        </BookSlot>
        <BookSlot name="上铰链（便签本）· 实时时自动开合">
          <BookCard
            cover={<Cover note="MEMO" title="Top hinge" />}
            hinge="top"
            label="翻开便签"
            open={auto % 2 === 1}
            openAngle={150}
          >
            <Inside>上铰链绕 x 轴转。</Inside>
          </BookCard>
        </BookSlot>
        <BookSlot name="右铰链 · 定格 70°（still）">
          <BookCard
            cover={<Cover note="VOL. 03" title="Right hinge" />}
            hinge="right"
            label="定格"
            still={{ angle: 70 }}
          >
            <Inside>书脊在右。</Inside>
          </BookCard>
        </BookSlot>
        <BookSlot name="减少动态效果：直接到位">
          <MotionPreference value="reduce">
            <BookCard cover={<Cover note="VOL. 04" title="Reduced" />} label="翻开 Reduced" trigger="press">
              <Inside>没有翻页过程。</Inside>
            </BookCard>
          </MotionPreference>
        </BookSlot>
        <BookSlot name="最坏情况：超长封面标题">
          <BookCard
            cover={<Cover note="VOL. 99" title="一本名字非常非常长长到两行都放不下的书" />}
            label="翻开长标题"
            still={{ angle: 35 }}
          >
            <Inside>内页</Inside>
          </BookCard>
        </BookSlot>
      </div>
    </div>
  )
}

// —— TargetLock ——
function Target({ children, wide }: { children: ReactNode; wide?: boolean }) {
  return (
    <div
      style={{
        padding: wide ? '28px 48px' : '18px 24px',
        border: '1px solid var(--k-container-border)',
        background: 'var(--k-surface-raised-background)',
      }}
    >
      {children}
    </div>
  )
}

export function TargetLockDemo() {
  const auto = usePulse(3000)
  const [replay, setReplay] = useState(0)
  return (
    <div className="gal-stack" data-gallery-motion="target-lock" style={{ width: '100%', maxWidth: 900 }}>
      <Row>
        <LiveToggle labels={LIVE_LABELS} />
        <Button size="sm" onClick={() => setReplay((value) => value + 1)}>
          重播
        </Button>
        <span className="gal-note">
          12 帧/秒的离散帧：括号 6 帧收拢、光柱 8 帧升到顶、锁定后约 12% 的帧有像素块与细线。灵感：designeer · spoony。
        </span>
      </Row>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 48, padding: 28, alignItems: 'center' }}>
        <Cell name="悬停或聚焦锁定（默认）">
          <TargetLock tag="LOCKED">
            <Button>悬停我</Button>
          </TargetLock>
        </Cell>
        <Cell name="常开 · 实时时每 3 秒重播 · 粗像素 4">
          <TargetLock active pixel={4} replayKey={`${auto}-${replay}`} seed={3} tag="TARGET 01">
            <Target wide>
              <strong className="k-text-title">OBJECT</strong>
            </Target>
          </TargetLock>
        </Cell>
        <Cell name="慢收拢：括号 10 帧、光柱 14 帧 · 信息色">
          <TargetLock
            active
            beamSteps={14}
            bracketSteps={10}
            color="var(--k-status-info-foreground)"
            replayKey={`${auto}-${replay}`}
            startGap={28}
          >
            <Target>慢</Target>
          </TargetLock>
        </Cell>
        <Cell name="定格：第 9 帧（光柱升到一半，still）">
          <TargetLock still={{ frame: 9 }}>
            <Target wide>
              <strong className="k-text-title">SCAN</strong>
            </Target>
          </TargetLock>
        </Cell>
        <Cell name="减少动态效果：直接画锁定帧">
          <MotionPreference value="reduce">
            <TargetLock active tag="LOCKED">
              <Target>静止</Target>
            </TargetLock>
          </MotionPreference>
        </Cell>
        <Cell name="最坏情况：很小的目标">
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <TargetLock active replayKey={`${auto}-${replay}`}>
              <span
                style={{
                  display: 'block',
                  width: 6,
                  height: 6,
                  background: 'var(--k-content-primary-foreground)',
                }}
              />
            </TargetLock>
          </div>
        </Cell>
      </div>
    </div>
  )
}

export const FX2A_DEMOS = {
  'shockwave-ring': ShockwaveRingDemo,
  'depth-ring': DepthRingDemo,
  'fluid-gradient': FluidGradientDemo,
  'book-card': BookCardDemo,
  'target-lock': TargetLockDemo,
} as const
