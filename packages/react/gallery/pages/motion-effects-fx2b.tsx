// SPDX-License-Identifier: MIT
// #387 第二批 fx（B）的演示：消息气泡、拟物按压、卡片离场、滚动卡片、点阵出图、图标动效卡。
// 泛用场景（对话、通知、相册、工具箱），不带行情与交易。每件 2–4 个变体，外加 still 定格帧与减少动态效果；
// 「实时」开着时会自己循环播放，自动化浏览器默认暂停，用按钮手动播。
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { Box, Compass, Layers, PenTool, Sparkles, Workflow, X } from 'lucide-react'
import { Button, ContourField, MotionPreference } from '../../src/index.ts'
import { MessageBubble, type MessageBubbleMaterial } from '../../src/motion/surface/message-bubble.tsx'
import { TactilePress } from '../../src/motion/surface/tactile-press.tsx'
import { CardExit } from '../../src/motion/transition/card-exit.tsx'
import { ScrollCards } from '../../src/motion/effect/scroll-cards.tsx'
import { DotReveal } from '../../src/motion/effect/dot-reveal.tsx'
import { IconMotionCard } from '../../src/motion/surface/icon-motion-card.tsx'
import type { BubblePosition, BubbleSide } from '../../src/lib/bubble-shape.ts'
import type { CardExitVariant } from '../../src/lib/card-exit-model.ts'
import type { ScrollCardsMode } from '../../src/lib/scroll-card-maps.ts'
import type { TactileVariant } from '../../src/lib/tactile-light.ts'
import { LiveToggle } from '../LiveToggle.tsx'
import { useLiveEnabled } from '../live-sim.ts'
import { Cell, Row } from './parts.tsx'
import { PixelGrowDemo } from './motion-pixel-grow.tsx'

const LIVE_LABELS = { group: '自动播放', live: '实时', paused: '暂停' }
const GRID: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
  gap: 12,
  width: '100%',
  maxWidth: 960,
}
const FRAME: CSSProperties = {
  position: 'relative',
  border: '1px solid var(--line-100)',
  background: 'var(--k-surface-base-background)',
  padding: 16,
  overflow: 'hidden',
}

/** 实时开着时每 ms 毫秒调一次 tick。 */
function useAutoplay(ms: number, tick: () => void) {
  const [live] = useLiveEnabled()
  useEffect(() => {
    if (!live) return
    const timer = window.setInterval(tick, ms)
    return () => window.clearInterval(timer)
  })
}

// —— MessageBubble ——
type Line = { side: BubbleSide; text: string }
const THREAD: Line[] = [
  { side: 'start', text: '照片我挑好了' },
  { side: 'start', text: '海边那组颜色最好' },
  { side: 'start', text: '你看看要不要换封面？' },
  { side: 'end', text: '换第三张吧' },
  { side: 'end', text: '光线更柔 ✨' },
]

/** 按左右分组：同侧连续的合并圆角，只有组里最后一条带尾巴。 */
/** 按左右分组：同侧连续的合并圆角，只有组里最后一条带尾巴；step 是组内序号（弹出错峰）。 */
function positions(lines: readonly Line[]): { position: BubblePosition; step: number }[] {
  let step = 0
  return lines.map((line, i) => {
    const prev = lines[i - 1]?.side === line.side
    const next = lines[i + 1]?.side === line.side
    step = prev ? step + 1 : 0
    return { position: prev && next ? 'middle' : prev ? 'last' : next ? 'first' : 'single', step }
  })
}
const THREAD_LAYOUT = positions(THREAD)

function Thread({ material, round }: { material: MessageBubbleMaterial; round: number }) {
  return (
    <div key={round} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {THREAD.map((line, i) => (
        <div
          key={i}
          style={{
            display: 'flex',
            justifyContent: line.side === 'end' ? 'flex-end' : 'flex-start',
            marginTop: i > 0 && THREAD[i - 1]!.side !== line.side ? 10 : 0,
            padding: '0 8px',
          }}
        >
          <MessageBubble
            index={THREAD_LAYOUT[i]!.step}
            material={material}
            position={THREAD_LAYOUT[i]!.position}
            side={line.side}
          >
            {line.text}
          </MessageBubble>
        </div>
      ))}
    </div>
  )
}

function GlassBackdrop({ children }: { children: ReactNode }) {
  return (
    <div style={{ ...FRAME, padding: 0 }}>
      <div style={{ position: 'absolute', inset: 0 }}>
        <ContourField accentLevel={6} className="gal-fx-fill" paused seed={4} />
      </div>
      <div style={{ position: 'relative', padding: 16 }}>{children}</div>
    </div>
  )
}

export function MessageBubbleDemo() {
  const [round, setRound] = useState(0)
  useAutoplay(3200, () => setRound((n) => n + 1))
  return (
    <div className="gal-stack" data-gallery-motion="message-bubble" style={{ width: '100%', maxWidth: 960 }}>
      <Row>
        <LiveToggle labels={LIVE_LABELS} />
        <Button size="sm" onClick={() => setRound((n) => n + 1)}>
          重播
        </Button>
        <span className="gal-note">
          从尾尖弹出（transform-origin 在尾尖），弹簧 --dur-snappy，组内每条晚 --stagger。
        </span>
      </Row>
      <div style={GRID}>
        <Cell name="实色 solid">
          <div style={FRAME}>
            <Thread material="solid" round={round} />
          </div>
        </Cell>
        <Cell name="玻璃 glass（背后是等高线场）">
          <GlassBackdrop>
            <Thread material="glass" round={round} />
          </GlassBackdrop>
        </Cell>
        <Cell name="描边 outline">
          <div style={FRAME}>
            <Thread material="outline" round={round} />
          </div>
        </Cell>
      </div>
      <Row name="定格：弹出到 0.45（still）· 单条、两侧">
        <MessageBubble still={0.45}>弹到一半</MessageBubble>
        <MessageBubble side="end" still={0.45}>
          原点在尾尖
        </MessageBubble>
        <MessageBubble side="end" still={1} material="glass">
          终点
        </MessageBubble>
      </Row>
      <Row name="减少动态效果：直接出现">
        <MotionPreference value="reduce">
          <MessageBubble key={round}>不弹</MessageBubble>
        </MotionPreference>
      </Row>
      <Row name="最坏情况：一个字、超长不断行、只有表情、没有尾巴">
        <MessageBubble appear={false}>嗯</MessageBubble>
        <MessageBubble appear={false} side="end">
          https://example.com/a/very/long/path/without/any/spaces/that/should/still/wrap/inside
        </MessageBubble>
        <MessageBubble appear={false}>👍👍👍</MessageBubble>
        <MessageBubble appear={false} tail={false} material="outline">
          tail=false
        </MessageBubble>
      </Row>
    </div>
  )
}

// —— TactilePress ——
const LIGHTS = [
  { deg: 330, label: '左上' },
  { deg: 0, label: '正上' },
  { deg: 45, label: '右上' },
]
const VARIANT_NOTE: Record<TactileVariant, string> = {
  raised: 'raised：软投影 + 迎光边高光',
  keycap: 'keycap：硬边侧壁（键帽）',
  soft: 'soft：拟物软 UI，按下变内凹',
}

export function TactilePressDemo() {
  const [light, setLight] = useState(330)
  const [count, setCount] = useState(0)
  return (
    <div className="gal-stack" data-gallery-motion="tactile-press" style={{ width: '100%', maxWidth: 960 }}>
      <Row>
        {LIGHTS.map((l) => (
          <Button
            key={l.deg}
            size="sm"
            variant={light === l.deg ? 'primary' : 'default'}
            onClick={() => setLight(l.deg)}
          >
            光从{l.label}
          </Button>
        ))}
        <span className="gal-note">
          按下位移 = 阴影高度差：影子在桌面上的落点不动。键盘 Enter / 空格同样按下。已按 {count} 次。
        </span>
      </Row>
      <div style={GRID}>
        {(['raised', 'keycap', 'soft'] as const).map((variant) => (
          <Cell key={variant} name={VARIANT_NOTE[variant]}>
            <div style={{ ...FRAME, display: 'flex', gap: 16, justifyContent: 'center', padding: 28 }}>
              <TactilePress light={light} variant={variant}>
                <Button onClick={() => setCount((n) => n + 1)}>按我</Button>
              </TactilePress>
              <TactilePress light={light} pressed variant={variant}>
                <Button>按下（定格）</Button>
              </TactilePress>
            </div>
          </Cell>
        ))}
      </div>
      <Row name="包任意可点元素：图标按钮、禁用（不沉）、减少动态效果（不位移，只换影子）">
        <TactilePress light={light} variant="keycap">
          <Button aria-label="Compass" size="icon" variant="ghost">
            <Compass size={16} />
          </Button>
        </TactilePress>
        <TactilePress light={light}>
          <Button disabled>禁用</Button>
        </TactilePress>
        <MotionPreference value="reduce">
          <TactilePress light={light} variant="soft">
            <Button variant="ghost">减少动态</Button>
          </TactilePress>
        </MotionPreference>
      </Row>
    </div>
  )
}

// —— CardExit ——
const NOTES = [
  { id: 'a', title: '设计评审', body: '周四 15:00，三号会议室' },
  { id: 'b', title: '构建完成', body: 'main · 2 分 14 秒' },
  { id: 'c', title: '新评论', body: '「这个间距再收 4px？」' },
  { id: 'd', title: '备份已同步', body: '共 1,284 个文件' },
]
const EXIT_NOTE: Record<CardExitVariant, string> = {
  shrink: '缩小淡出 shrink',
  slide: '侧滑 slide',
  collapse: '折叠高度 collapse',
  shatter: '碎裂成点阵 shatter',
}

function NoteCard({ title, body, onRemove }: { title: string; body: string; onRemove?: () => void }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'start',
        gap: 8,
        padding: '10px 12px',
        border: '1px solid var(--k-container-borderColor)',
        borderRadius: 'var(--radius-control)',
        background: 'var(--k-container-primary-background)',
      }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 600 }}>{title}</div>
        <div className="gal-note">{body}</div>
      </div>
      {onRemove ? (
        <Button aria-label={`删除 ${title}`} size="icon" variant="ghost" onClick={onRemove}>
          <X size={14} />
        </Button>
      ) : null}
    </div>
  )
}

function ExitList({ variant }: { variant: CardExitVariant }) {
  const [items, setItems] = useState(NOTES)
  useAutoplay(1400, () =>
    setItems((list) => (list.length > 1 ? list.toSpliced(Math.min(1, list.length - 1), 1) : NOTES)),
  )
  return (
    <CardExit variant={variant}>
      {items.map((n) => (
        <NoteCard
          body={n.body}
          key={n.id}
          onRemove={() => setItems((list) => list.filter((x) => x.id !== n.id))}
          title={n.title}
        />
      ))}
    </CardExit>
  )
}

export function CardExitDemo() {
  const [round, setRound] = useState(0)
  return (
    <div className="gal-stack" data-gallery-motion="card-exit" style={{ width: '100%', maxWidth: 1100 }}>
      <Row>
        <LiveToggle labels={LIVE_LABELS} />
        <Button size="sm" onClick={() => setRound((n) => n + 1)}>
          复原
        </Button>
        <span className="gal-note">
          点 × 删除：卡面 --dur-exit 离场，再把高度与下方间距一起收掉，邻居补位（总高度 = 去掉那张的列表）。
        </span>
      </Row>
      <div style={{ ...GRID, gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', maxWidth: 1100 }}>
        {(['shrink', 'slide', 'collapse', 'shatter'] as const).map((variant) => (
          <Cell key={variant} name={EXIT_NOTE[variant]}>
            <div style={FRAME}>
              <ExitList key={round} variant={variant} />
            </div>
          </Cell>
        ))}
      </div>
      <div style={{ ...GRID, gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', maxWidth: 1100 }}>
        {(['shrink', 'slide', 'collapse', 'shatter'] as const).map((variant) => (
          <Cell key={variant} name={`定格：第二张离场到 0.3 · ${variant}`}>
            <div style={FRAME}>
              <CardExit still={{ itemKey: 'b', progress: 0.3 }} variant={variant}>
                {NOTES.slice(0, 3).map((n) => (
                  <NoteCard body={n.body} key={n.id} title={n.title} />
                ))}
              </CardExit>
            </div>
          </Cell>
        ))}
      </div>
      <Row name="减少动态效果：直接摘掉">
        <MotionPreference value="reduce">
          <div style={{ width: 260 }}>
            <ExitList key={round} variant="shrink" />
          </div>
        </MotionPreference>
      </Row>
    </div>
  )
}

// —— ScrollCards ——
const SCROLL_NOTE: Record<ScrollCardsMode, string> = {
  stack: '堆叠 stack',
  fan: '扇形展开 fan',
  depth: '景深推进 depth',
  carousel: '横向卷轴 carousel',
  parallax: '视差错层 parallax',
}
const ALBUM = ['晨雾', '海岸', '山脊', '旧城', '夜航']

function AlbumCard({ index }: { index: number }) {
  return (
    <div
      style={{
        height: 150,
        display: 'grid',
        alignContent: 'end',
        padding: 14,
        borderRadius: 'var(--radius-overlay)',
        border: '1px solid var(--k-container-borderColor)',
        background: `linear-gradient(160deg, color-mix(in oklab, var(--accent) ${12 + index * 14}%, var(--k-container-primary-background)), var(--k-container-secondary-background))`,
        boxShadow: 'var(--shadow-overlay-sm)',
      }}
    >
      <span className="gal-note">0{index + 1}</span>
      <strong>{ALBUM[index]}</strong>
    </div>
  )
}

const cardsOf = () => ALBUM.map((_, i) => <AlbumCard index={i} key={i} />)

export function ScrollCardsDemo() {
  return (
    <div className="gal-stack" data-gallery-motion="scroll-cards" style={{ width: '100%', maxWidth: 1100 }}>
      <Row>
        <span className="gal-note">
          在框里滚动：五种映射都是 progress → transform 的纯函数，支持滚动时间线时交给合成线程，不支持时
          IntersectionObserver 回退。
        </span>
      </Row>
      <div style={{ ...GRID, maxWidth: 1100 }}>
        {(['stack', 'fan', 'depth', 'carousel', 'parallax'] as const).map((mode) => (
          <Cell key={mode} name={SCROLL_NOTE[mode]}>
            <ScrollCards cardWidth={180} height={280} label={SCROLL_NOTE[mode]} mode={mode}>
              {cardsOf()}
            </ScrollCards>
          </Cell>
        ))}
        <Cell name="减少动态效果：普通竖排">
          <MotionPreference value="reduce">
            <ScrollCards cardWidth={180} height={280} label="减少动态效果" mode="fan">
              {cardsOf()}
            </ScrollCards>
          </MotionPreference>
        </Cell>
      </div>
      <div style={{ ...GRID, maxWidth: 1100 }}>
        {(['stack', 'fan', 'depth', 'carousel', 'parallax'] as const).map((mode) => (
          <Cell key={mode} name={`定格：进度 0.5 · ${mode}`}>
            <ScrollCards cardWidth={180} height={240} label={`${mode} still`} mode={mode} still={0.5}>
              {cardsOf()}
            </ScrollCards>
          </Cell>
        ))}
      </div>
    </div>
  )
}

// —— DotReveal ——
const svgUri = (svg: string) => `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
/** 程序画的一张「生成图」：天空渐变、太阳、两层山。只当素材。 */
export const DOT_REVEAL_PICTURE = svgUri(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#151515"/><stop offset=".7" stop-color="#5a5a5a"/><stop offset="1" stop-color="#9a9a9a"/></linearGradient></defs><rect width="320" height="200" fill="url(#s)"/><circle cx="214" cy="118" r="34" fill="#f2f2f2"/><path d="M0 150 L70 104 L130 140 L190 96 L260 146 L320 118 L320 200 L0 200Z" fill="#2e2e2e"/><path d="M0 178 L90 140 L170 172 L250 150 L320 170 L320 200 L0 200Z" fill="#111111"/></svg>',
)

export function DotRevealDemo() {
  const [done, setDone] = useState(false)
  useAutoplay(4200, () => setDone((d) => !d))
  const status = done ? 'done' : 'waiting'
  const box: CSSProperties = { width: '100%', height: 180 }
  return (
    <div className="gal-stack" data-gallery-motion="dot-reveal" style={{ width: '100%', maxWidth: 960 }}>
      <Row>
        <LiveToggle labels={LIVE_LABELS} />
        <Button size="sm" onClick={() => setDone((d) => !d)}>
          {done ? '再生成' : '完成'}
        </Button>
        <span className="gal-note">
          等待时点阵按环形相位波明灭；完成后阈值单调下降，默认从暗到亮逐点显影，最后全亮再换原图。
        </span>
      </Row>
      <div style={GRID}>
        <Cell name="点距 8（默认）">
          <div style={box}>
            <DotReveal alt="山与落日" src={DOT_REVEAL_PICTURE} status={status} className="gal-fx-fill" />
          </div>
        </Cell>
        <Cell name="点距 5 · 更细">
          <div style={box}>
            <DotReveal alt="山与落日" pitch={5} src={DOT_REVEAL_PICTURE} status={status} className="gal-fx-fill" />
          </div>
        </Cell>
        <Cell name="bright-first：高光先显">
          <div style={box}>
            <DotReveal
              alt="山与落日"
              order="bright-first"
              src={DOT_REVEAL_PICTURE}
              status={status}
              className="gal-fx-fill"
            />
          </div>
        </Cell>
        <Cell name="点距 14 · 粗颗粒">
          <div style={box}>
            <DotReveal alt="山与落日" pitch={14} src={DOT_REVEAL_PICTURE} status={status} className="gal-fx-fill" />
          </div>
        </Cell>
      </div>
      <div style={GRID}>
        <Cell name="定格：等待（t = 0.3s）">
          <div style={box}>
            <DotReveal
              alt="山与落日"
              src={DOT_REVEAL_PICTURE}
              status="waiting"
              still={{ phase: 'wait', time: 0.3 }}
              className="gal-fx-fill"
            />
          </div>
        </Cell>
        <Cell name="定格：显影到 0.55">
          <div style={box}>
            <DotReveal
              alt="山与落日"
              src={DOT_REVEAL_PICTURE}
              status="done"
              still={{ phase: 'reveal', progress: 0.55 }}
              className="gal-fx-fill"
            />
          </div>
        </Cell>
        <Cell name="减少动态效果：静止一帧，完成直接出图">
          <MotionPreference value="reduce">
            <div style={box}>
              <DotReveal alt="山与落日" src={DOT_REVEAL_PICTURE} status={status} className="gal-fx-fill" />
            </div>
          </MotionPreference>
        </Cell>
      </div>
    </div>
  )
}

// —— IconMotionCard ——
const TOOLS = [
  { icon: <Sparkles />, label: '生成', description: '从一句话起草' },
  { icon: <PenTool />, label: '矢量', description: '钢笔与路径' },
  { icon: <Layers />, label: '图层', description: '分组与蒙版' },
  { icon: <Workflow />, label: '流程', description: '节点自动化' },
]

export function IconMotionCardDemo() {
  const [picked, setPicked] = useState<string>('图层')
  const [round, setRound] = useState(0)
  return (
    <div className="gal-stack" data-gallery-motion="icon-motion-card" style={{ width: '100%', maxWidth: 960 }}>
      <Row>
        <Button size="sm" onClick={() => setRound((n) => n + 1)}>
          重播绘入
        </Button>
        <span className="gal-note">
          悬停或聚焦时描边重新绘入（dasharray = 路径长度，--dur-gentle，每条晚 0.25 段）；点一下切换选中。
        </span>
      </Row>
      <Row name="outline（默认）· 单选一组">
        {TOOLS.map((t) => (
          <IconMotionCard
            description={t.description}
            icon={t.icon}
            key={`${t.label}-${round}`}
            label={t.label}
            onSelectedChange={() => setPicked(t.label)}
            selected={picked === t.label}
          />
        ))}
      </Row>
      <Row name="solid · 只在挂上时绘入 / ghost · 只在悬停时绘入">
        <IconMotionCard draw="mount" icon={<Box />} key={`a${round}`} label="组件" variant="solid" />
        <IconMotionCard draw="mount" icon={<Compass />} key={`b${round}`} label="导航" variant="solid" />
        <IconMotionCard draw="hover" icon={<Box />} label="悬停我" variant="ghost" />
      </Row>
      <Row name="定格：绘入到 0.4 · 0.8；减少动态效果：直接画完">
        <IconMotionCard icon={<Workflow />} label="0.4" still={0.4} />
        <IconMotionCard defaultSelected icon={<Workflow />} label="0.8 · 选中" still={0.8} />
        <MotionPreference value="reduce">
          <IconMotionCard icon={<Workflow />} label="不绘入" />
        </MotionPreference>
      </Row>
      <Row name="最坏情况：很长的标题、没有说明">
        <IconMotionCard
          description="说明也很长很长，一行放不下时自然换行而不是撑破卡片"
          icon={<Sparkles />}
          label="一个特别特别长的工具名称看看会不会把卡片撑开"
        />
        <IconMotionCard icon={<Layers />} label="无说明" />
      </Row>
    </div>
  )
}

export const FX2B_DEMOS = {
  'message-bubble': MessageBubbleDemo,
  'tactile-press': TactilePressDemo,
  'card-exit': CardExitDemo,
  'scroll-cards': ScrollCardsDemo,
  'dot-reveal': DotRevealDemo,
  'icon-motion-card': IconMotionCardDemo,
  'pixel-grow': PixelGrowDemo,
} as const
