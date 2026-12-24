// SPDX-License-Identifier: MIT
// #391 第三批 fx（B）的演示：拖拽重排、生成图加载（出处 vibedesign.tips 005 / 024）。
// 泛用内容（字母、图标、一张自绘风景），不编产品页面。生成图的调参面板只在这一页，不是组件的功能。
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { Bell, Camera, Folder, Heart, Mail, Music, Search, Star } from 'lucide-react'
import {
  Button,
  DragRipple,
  ImageLoading,
  LOADING_PATTERNS,
  MotionPreference,
  PATTERN_SETTINGS,
  Slider,
  ToggleGroup,
  ToggleGroupItem,
  type LoadingPattern,
  type PatternSettings,
} from '../../src/index.ts'
import { LiveToggle } from '../LiveToggle.tsx'
import { useLiveEnabled } from '../live-sim.ts'
import { HandleListDemo } from './arc-tools.tsx'
import { Cell, Row } from './parts.tsx'
import { DOT_REVEAL_PICTURE } from './motion-effects-fx2b.tsx'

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
}
const ZH_LABELS = {
  instructions: '空格拿起，方向键挪，空格放下，Esc 取消。',
  lifted: (item: string, p: number, n: number) => `已拿起 ${item}，第 ${p} 位，共 ${n} 项。`,
  moved: (item: string, p: number, n: number) => `${item}，第 ${p} 位，共 ${n} 项。`,
  dropped: (item: string, p: number, n: number) => `已放下 ${item}，第 ${p} 位，共 ${n} 项。`,
  cancelled: (item: string, p: number, n: number) => `已取消，${item} 回到第 ${p} 位，共 ${n} 项。`,
}

// —— DragRipple ——
const LETTERS = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo', 'Foxtrot']
const ICONS: { id: string; icon: ReactNode }[] = [
  { id: 'mail', icon: <Mail /> },
  { id: 'camera', icon: <Camera /> },
  { id: 'music', icon: <Music /> },
  { id: 'folder', icon: <Folder /> },
  { id: 'star', icon: <Star /> },
  { id: 'bell', icon: <Bell /> },
  { id: 'search', icon: <Search /> },
  { id: 'heart', icon: <Heart /> },
]
const LONG = [
  '一个特别特别长的名字，长到一行放不下时要自然换行而不是撑破这一项的边框',
  'Supercalifragilisticexpialidocious-without-any-spaces-at-all-to-break-on',
  '短',
]
const MANY = Array.from({ length: 300 }, (_, i) => `第 ${i + 1} 项`)

function Card({ children, small }: { children: ReactNode; small?: boolean }) {
  return (
    <div
      style={{
        padding: small ? '1px 4px' : '8px 12px',
        fontSize: small ? 10 : undefined,
        border: '1px solid var(--k-container-borderColor)',
        borderRadius: 'var(--radius-control)',
        background: 'var(--k-container-primary-background)',
        overflowWrap: 'anywhere',
      }}
    >
      {children}
    </div>
  )
}

function IconTile({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        display: 'grid',
        placeItems: 'center',
        width: 44,
        height: 44,
        border: '1px solid var(--k-container-borderColor)',
        borderRadius: 'var(--radius-overlay)',
        background: 'var(--k-container-primary-background)',
      }}
    >
      {children}
    </div>
  )
}

const card = (item: string) => <Card>{item}</Card>

export function DragRippleDemo() {
  const [letters, setLetters] = useState(LETTERS)
  const [icons, setIcons] = useState(ICONS)
  const [long, setLong] = useState(LONG)
  const [many, setMany] = useState(MANY)
  return (
    <div className="gal-stack" data-gallery-motion="drag-ripple" style={{ width: '100%', maxWidth: 960 }}>
      <Row>
        <Button size="sm" onClick={() => (setLetters(LETTERS), setIcons(ICONS), setLong(LONG), setMany(MANY))}>
          复原
        </Button>
        <span className="gal-note">
          按住拖：线两侧的项让开 A × 0.7^n，近的先动；松手只挪被拖项。键盘：Tab
          进列表，空格拿起，方向键挪，空格放下，Esc 取消。
        </span>
      </Row>
      <div style={GRID}>
        <Cell name="竖排卡片（A = 8，缩到 0.9 往旁边让）">
          <div style={FRAME}>
            <DragRipple
              getKey={(s) => s}
              label="字母"
              labels={ZH_LABELS}
              onValueChange={setLetters}
              renderItem={card}
              value={letters}
            />
            <p className="gal-note">{letters.join(' · ')}</p>
          </div>
        </Cell>
        <Cell name="横排图标（A = 10，往上抬）">
          <div style={{ ...FRAME, paddingTop: 48 }}>
            <DragRipple
              amplitude={10}
              getKey={(s) => s.id}
              getLabel={(s) => s.id}
              label="图标"
              labels={ZH_LABELS}
              onValueChange={setIcons}
              orientation="horizontal"
              renderItem={(s) => <IconTile>{s.icon}</IconTile>}
              value={icons}
            />
            <p className="gal-note">{icons.map((s) => s.id).join(' · ')}</p>
          </div>
        </Cell>
      </div>
      <div style={GRID}>
        <Cell name="抓手（labels.handle）：行里的按钮照常点，触屏也能拖">
          <div style={FRAME}>
            <HandleListDemo />
          </div>
        </Cell>
        <Cell name="定格：拿起第 2 项、落点 4（still）">
          <div style={FRAME}>
            <DragRipple getKey={(s) => s} label="定格" renderItem={card} still={{ from: 1, to: 4 }} value={LETTERS} />
          </div>
        </Cell>
        <Cell name="定格：横排拿起第 6 项、落点 1">
          <div style={{ ...FRAME, paddingTop: 48 }}>
            <DragRipple
              amplitude={10}
              getKey={(s) => s.id}
              label="定格横排"
              orientation="horizontal"
              renderItem={(s) => <IconTile>{s.icon}</IconTile>}
              still={{ from: 5, to: 1 }}
              value={ICONS}
            />
          </div>
        </Cell>
        <Cell name="减少动态效果：没有涟漪，只留落点线">
          <MotionPreference value="reduce">
            <div style={FRAME}>
              <DragRipple
                getKey={(s) => s}
                label="减少动态"
                renderItem={card}
                still={{ from: 1, to: 4 }}
                value={LETTERS}
              />
            </div>
          </MotionPreference>
        </Cell>
      </div>
      <div style={{ ...GRID, alignItems: 'start' }}>
        <Cell name="最坏情况：只有一项">
          <div style={FRAME}>
            <DragRipple defaultValue={['只有一项']} getKey={(s) => s} label="一项" renderItem={card} />
          </div>
        </Cell>
        <Cell name="最坏情况：空列表（什么都不画，不报错）">
          <div style={{ ...FRAME, minHeight: 40 }}>
            <DragRipple defaultValue={[]} getKey={(s: string) => s} label="空列表" renderItem={card} />
          </div>
        </Cell>
        <Cell name="最坏情况：超长文字、没有空格的长词">
          <div style={FRAME}>
            <DragRipple getKey={(s) => s} label="超长文字" onValueChange={setLong} renderItem={card} value={long} />
          </div>
        </Cell>
        <Cell name="最坏情况：极小（10px 字、缝 2px）">
          <div style={{ ...FRAME, paddingTop: 32 }}>
            <DragRipple
              defaultValue={['a', 'b', 'c', 'd', 'e', 'f', 'g']}
              gap={2}
              getKey={(s) => s}
              label="极小"
              orientation="horizontal"
              renderItem={(s) => <Card small>{s}</Card>}
            />
          </div>
        </Cell>
        <Cell name="最坏情况：三百项（放在滚动框里）">
          <div style={{ ...FRAME, maxHeight: 240, overflow: 'auto' }}>
            <DragRipple getKey={(s) => s} label="三百项" onValueChange={setMany} renderItem={card} value={many} />
          </div>
        </Cell>
      </div>
    </div>
  )
}

// —— ImageLoading ——
const PATTERN_NAMES: Record<LoadingPattern, string> = {
  ripple: '涟漪',
  fbm: 'fBm 呼吸',
  helix: '双螺旋',
  grain: '静电颗粒',
  spiral: '螺旋臂',
  warp: '域扭曲',
  plasma: '正弦等离子',
  band: '光带',
  snow: '雪花',
}

type Knob = {
  key: keyof PatternSettings
  name: string
  min: number
  max: number
  step: number
  show: (v: number) => string
}
const KNOBS: readonly Knob[] = [
  { key: 'breathing', name: '呼吸', min: 0, max: 3, step: 0.05, show: (v) => `${Math.round(v * 100)}%` },
  { key: 'revealMs', name: '显影时长', min: 400, max: 3000, step: 50, show: (v) => `${v}ms` },
  { key: 'pitch', name: '点距', min: 12, max: 36, step: 1, show: (v) => `${v}px` },
  { key: 'dotSize', name: '点大小', min: 0.05, max: 0.3, step: 0.01, show: (v) => `${Math.round(v * 100)}%` },
  { key: 'scale', name: '噪声尺度', min: 80, max: 360, step: 10, show: (v) => `${v}px` },
  { key: 'zoom', name: '出图放大', min: 0, max: 0.3, step: 0.01, show: (v) => `${Math.round(v * 100)}%` },
]

function TuningPanel({
  pattern,
  value,
  onChange,
}: {
  pattern: LoadingPattern
  value: PatternSettings
  onChange: (next: PatternSettings) => void
}) {
  const base = PATTERN_SETTINGS[pattern]
  const moved = KNOBS.some((k) => value[k.key] !== base[k.key])
  return (
    <div style={{ ...FRAME, display: 'grid', gap: 10, alignContent: 'start' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', minHeight: 28 }}>
        <span>调参 · {PATTERN_NAMES[pattern]}的默认值，双击一行还原</span>
        {moved ? (
          <Button size="sm" variant="ghost" onClick={() => onChange(base)}>
            还原
          </Button>
        ) : null}
      </div>
      {KNOBS.map((k) => (
        <div
          key={k.key}
          onDoubleClick={() => onChange({ ...value, [k.key]: base[k.key] })}
          style={{ display: 'grid', gridTemplateColumns: '5em 1fr 4.5em', gap: 8, alignItems: 'center' }}
        >
          <span>{k.name}</span>
          <Slider
            max={k.max}
            min={k.min}
            onValueChange={(next) => onChange({ ...value, [k.key]: next[0] ?? base[k.key] })}
            step={k.step}
            thumbLabels={[k.name]}
            value={[value[k.key]]}
          />
          <span style={{ fontVariantNumeric: 'tabular-nums', textAlign: 'end' }}>{k.show(value[k.key])}</span>
        </div>
      ))}
    </div>
  )
}

const BROKEN = 'data:image/png;base64,AAAA'

/** 一段演示：小标题在上，内容占满整行（Row 把标题挤成窄列）。 */
function Section({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 8, width: '100%' }}>
      <span className="gal-cap" style={{ width: 'auto' }}>
        {name}
      </span>
      {children}
    </div>
  )
}

export function ImageLoadingDemo() {
  const [pattern, setPattern] = useState<LoadingPattern>('fbm')
  const [tuned, setTuned] = useState<Record<LoadingPattern, PatternSettings>>({ ...PATTERN_SETTINGS })
  const [status, setStatus] = useState<'waiting' | 'done' | 'error'>('waiting')
  const [round, setRound] = useState(0)
  const [live] = useLiveEnabled()
  useEffect(() => {
    if (!live) return
    const timer = window.setInterval(() => setStatus((s) => (s === 'waiting' ? 'done' : 'waiting')), 4200)
    return () => window.clearInterval(timer)
  }, [live])
  const restart = () => {
    setStatus('waiting')
    setRound((n) => n + 1)
  }
  return (
    <div className="gal-stack" data-gallery-motion="image-loading" style={{ width: '100%', maxWidth: 960 }}>
      <Row>
        <LiveToggle labels={LIVE_LABELS} />
        <Button size="sm" onClick={() => setStatus('done')}>
          完成
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setStatus('error')}>
          出错
        </Button>
        <Button size="sm" variant="ghost" onClick={restart}>
          再生成
        </Button>
      </Row>
      <Row name="图案">
        <ToggleGroup
          aria-label="呼吸图案"
          onValueChange={(v) => v && setPattern(v as LoadingPattern)}
          size="sm"
          value={pattern}
        >
          {LOADING_PATTERNS.map((p) => (
            <ToggleGroupItem key={p} value={p}>
              {PATTERN_NAMES[p]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </Row>
      <div style={{ ...GRID, gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))' }}>
        <Cell name={`${PATTERN_NAMES[pattern]} · 半调显影 · ${status}`}>
          <div style={{ height: 260 }}>
            <ImageLoading
              alt="山与落日"
              key={round}
              pattern={pattern}
              settings={tuned[pattern]}
              src={DOT_REVEAL_PICTURE}
              status={status}
            />
          </div>
        </Cell>
        <TuningPanel
          onChange={(next) => setTuned((all) => ({ ...all, [pattern]: next }))}
          pattern={pattern}
          value={tuned[pattern]}
        />
      </div>
      <Section name="九种图案（定格 t = 3s，各用自己的默认值）">
        <div style={{ ...GRID, gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}>
          {LOADING_PATTERNS.map((p) => (
            <Cell key={p} name={`${PATTERN_NAMES[p]} ${p}`}>
              <div style={{ height: 180 }}>
                <ImageLoading
                  alt={PATTERN_NAMES[p]}
                  pattern={p}
                  src={DOT_REVEAL_PICTURE}
                  status="waiting"
                  still={{ phase: 'wait', time: 3 }}
                />
              </div>
            </Cell>
          ))}
        </div>
      </Section>
      <Section name="半调显影（定格 R = 0.2 · 0.5 相切 · 0.8 对焦中）">
        <div style={{ ...GRID, gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
          {[0.2, 0.5, 0.8].map((R) => (
            <Cell key={R} name={`R = ${R}`}>
              <div style={{ height: 150 }}>
                <ImageLoading
                  alt="山与落日"
                  src={DOT_REVEAL_PICTURE}
                  status="done"
                  still={{ phase: 'reveal', progress: R }}
                />
              </div>
            </Cell>
          ))}
        </div>
      </Section>
      <Section name="减少动态效果：图案不动，出图直接淡入">
        <MotionPreference value="reduce">
          <div style={{ width: 260, height: 160 }}>
            <ImageLoading alt="山与落日" pattern="ripple" src={DOT_REVEAL_PICTURE} status={status} />
          </div>
        </MotionPreference>
      </Section>
      <Section name="最坏情况：极小框、细长条、出错停住、图读不出、一开始就好">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'start' }}>
          <Cell name="24 × 24">
            <div style={{ width: 24, height: 24 }}>
              <ImageLoading alt="极小" src={DOT_REVEAL_PICTURE} status="waiting" still={{ phase: 'wait', time: 1 }} />
            </div>
          </Cell>
          <Cell name="480 × 40 · 雪花">
            <div style={{ width: 480, maxWidth: '100%', height: 40 }}>
              <ImageLoading
                alt="细长"
                pattern="snow"
                src={DOT_REVEAL_PICTURE}
                status="waiting"
                still={{ phase: 'wait', time: 2 }}
              />
            </div>
          </Cell>
          <Cell name="status=error：点阵停住">
            <div style={{ width: 200, height: 120 }}>
              <ImageLoading alt="出错" pattern="spiral" src={DOT_REVEAL_PICTURE} status="error" />
            </div>
          </Cell>
          <Cell name="图读不出：停住，不出图">
            <div style={{ width: 200, height: 120 }}>
              <ImageLoading alt="坏图" src={BROKEN} status="done" />
            </div>
          </Cell>
          <Cell name="一开始就是 done：300ms 内到，直接淡入">
            <div style={{ width: 200, height: 120 }}>
              <ImageLoading alt="很快" key={round} src={DOT_REVEAL_PICTURE} status="done" />
            </div>
          </Cell>
        </div>
      </Section>
    </div>
  )
}

export const FX3B_DEMOS = {
  'drag-ripple': DragRippleDemo,
  'image-loading': ImageLoadingDemo,
} as const
