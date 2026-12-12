// SPDX-License-Identifier: MIT
// 首页：标题、展示墙（每张卡是一个真在跑的场景）、常见问题。
import { useEffect, useState, type ReactNode } from 'react'
import { DotField } from '../../src/react.tsx'
import { DOT_LOOK_NAMES, DOT_LOOKS, type DotFieldPreset } from '../../src/index.ts'
import { demoInput, useDemoStep } from '../demo-data.ts'
import { RECIPES } from '../recipes.tsx'
import { AgentRunDemo, CountdownDemo, IdenticonDemo, TickerDemo } from './docs.tsx'
import { href } from '../ui.tsx'

/** 每 ms 毫秒加一，给演示脚本当节拍。 */
function useTick(ms: number) {
  const [tick, setTick] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setTick((n) => n + 1), ms)
    return () => clearInterval(id)
  }, [ms])
  return tick
}

function Card({
  title,
  caption,
  to,
  tall,
  children,
}: {
  title: string
  caption: string
  to?: string
  tall?: boolean
  children: ReactNode
}) {
  const body = (
    <>
      <div className="dz-card-stage" style={tall ? { padding: 20 } : undefined}>
        {children}
      </div>
      <div className="dz-card-meta">
        <strong>{title}</strong>
        <small>{caption}</small>
      </div>
    </>
  )
  const style = tall ? { gridTemplateRows: 'minmax(200px, auto) auto' } : undefined
  return to ? (
    <a className="dz-card" href={to} style={style}>
      {body}
    </a>
  ) : (
    <div className="dz-card" style={style}>
      {body}
    </div>
  )
}

const AGENT_STEPS: readonly DotFieldPreset[] = ['connecting', 'thinking', 'streaming', 'done']
const AGENT_LABEL: Record<string, string> = {
  connecting: '连接中',
  thinking: '思考中',
  streaming: '输出中',
  done: '完成',
}

function AgentStatus() {
  const step = AGENT_STEPS[useTick(2200) % AGENT_STEPS.length]
  // 同一组列行，只换图案：换场（默认 wave，从中间往外）看得出来。
  return <DotField preset={step} layout="circle" cols={11} rows={11} label={`Agent：${AGENT_LABEL[step]}`} />
}

function Upload() {
  const tick = useTick(60)
  return <DotField look="vfd" preset="progress-ring" value={(tick % 120) / 100} label="上传" />
}

function ScanThenCheck() {
  const done = useTick(2600) % 2 === 1
  return (
    <DotField
      look="crt"
      pattern={done ? 'check' : 'scan'}
      layout="rounded"
      cols={11}
      rows={11}
      tone={done ? 'ok' : 'accent'}
      label={done ? '校验通过' : '扫描中'}
    />
  )
}

function Voice() {
  const tick = useTick(80)
  const level = 0.35 + 0.65 * Math.abs(Math.sin(tick * 0.27) * Math.sin(tick * 0.11 + 1))
  return (
    <DotField
      preset="streaming"
      layout="capsule"
      cols={19}
      rows={7}
      look="led-green"
      level={level}

      label="语音"
    />
  )
}

const nowText = () => new Date().toLocaleTimeString('en-GB', { hour12: false })

function Clock() {
  const [time, setTime] = useState(nowText)
  useEffect(() => {
    const id = setInterval(() => setTime(nowText()), 1000)
    return () => clearInterval(id)
  }, [])
  return (
    <DotField
      pattern="text"
      layout="bar"
      cols={48}
      rows={9}
      text={time}
      look="nixie"
      pitch={5}
      label={`时钟 ${time}`}
    />
  )
}

function Charging() {
  const tick = useTick(90)
  return (
    <DotField
      preset="progress"
      layout="capsule"
      cols={21}
      rows={7}
      value={(tick % 110) / 100}
      look="lcd"
      label="充电"
    />
  )
}

function LivePnl() {
  const d = demoInput(useDemoStep())
  return <DotField pattern="bars" layout="bar" cols={36} rows={13} data={d.pnl} label="每日盈亏" />
}

function LiveWall() {
  const d = demoInput(useDemoStep())
  return <DotField pattern="wall" cols={16} rows={8} pitch={9} size={6} items={d.items} label="bot 状态墙" />
}

function LiveCorr() {
  const d = demoInput(useDemoStep())
  return <DotField look="mosaic" pattern="matrix" cols={16} rows={16} data={d.corr} range={[-1, 1]} label="相关性" />
}

export function Home() {
  return (
    <div className="dz-page">
      <section className="dz-hero" style={{ position: 'relative', isolation: 'isolate' }}>
        {/* 背景：一大片很淡的点阵慢慢起伏（学自 Dots Engine 首页的背景），往四周淡出，不抢标题。 */}
        <div
          aria-hidden
          style={{
            position: 'absolute',
            inset: '-24px -20px auto',
            zIndex: -1,
            opacity: 0.55,
            pointerEvents: 'none',
            maskImage: 'radial-gradient(ellipse 60% 70% at 70% 40%, #000 30%, transparent 75%)',
          }}
        >
          <DotField
            pattern="plasma"
            layout="square"
            shape="round"
            cols={112}
            rows={30}
            pitch={10}
            size={3}
            ghost={0.06}
            speed={0.35}
            tone="accent"
            label="背景"
          />
        </div>
        <DotField
          pattern="text"
          layout="bar"
          cols={70}
          rows={9}
          text="KATANA DOTS"
          tone="accent"
          glow={0.5}
          pitch={7}
          size={5}
          label="Katana Dots"
        />
        <h1>点阵动效引擎</h1>
        <p>
          一个引擎画所有点阵动效：29 个图案 × 7 种布局 × 8 种点形 × 15 种外观，14
          个按工作台状态起名的预设，能直接喂数据（盈亏柱、走势、矩阵、状态墙）。预设能存成
          JSON，图案能自己写；核心不依赖框架，React 与原生 canvas 都能用。MIT。
        </p>
        <div className="dz-actions">
          <a className="dz-btn" data-primary href={href('/playground')}>
            在 Playground 里做一个
          </a>
          <a className="dz-btn" href={href('/docs/intro')}>
            读文档
          </a>
          <a className="dz-btn" href={href('/examples')}>
            看例子
          </a>
        </div>
      </section>

      <section className="dz-section" style={{ marginTop: 8 }}>
        <h2>
          Agent 状态{' '}
          <a href={href('/docs/agent')} style={{ fontSize: 13, fontWeight: 400, marginLeft: 8 }}>
            14 种 →
          </a>
        </h2>
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            padding: 24,
            borderRadius: 6,
            background: 'var(--k-surface-sunken-background)',
          }}
        >
          <AgentRunDemo />
        </div>
      </section>

      <section className="dz-section">
        <h2>
          读数与身份{' '}
          <a href={href('/docs/readouts')} style={{ fontSize: 13, fontWeight: 400, marginLeft: 8 }}>
            文档 →
          </a>
        </h2>
        <TickerDemo />
        <IdenticonDemo />
        <CountdownDemo />
      </section>

      <section className="dz-section">
        <h2>
          放进界面里{' '}
          <a href={href('/docs/recipes')} style={{ fontSize: 13, fontWeight: 400, marginLeft: 8 }}>
            代码 →
          </a>
        </h2>
        <div className="dz-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(330px, 1fr))' }}>
          {RECIPES.map((recipe) => (
            <Card key={recipe.id} title={recipe.title} caption={recipe.caption} tall>
              {recipe.render()}
            </Card>
          ))}
        </div>
      </section>

      <h2 className="dz-section" style={{ fontSize: 18, marginBottom: 14 }}>
        图案、数据与外观
      </h2>
      <div className="dz-grid">
        <Card title="每日盈亏" caption="bars · data · 涨跌两色" to={href('/docs/data')}>
          <LivePnl />
        </Card>
        <Card title="Bot 状态墙" caption="wall · items · flash" to={href('/docs/wall')}>
          <LiveWall />
        </Card>
        <Card title="相关性矩阵" caption="matrix · range [-1, 1]" to={href('/docs/data')}>
          <LiveCorr />
        </Card>
        <Card title="摸一下" caption="interactive · 指针波纹" to={href('/docs/interactive')}>
          <DotField
            pattern="sparkle"
            layout="square"
            cols={36}
            rows={18}
            interactive
            tone="info"
            ghost={0.14}
            label="可交互"
          />
        </Card>
        <Card title="Agent 状态" caption="preset 轮换 · morph=wave">
          <AgentStatus />
        </Card>
        <Card title="上传" caption="progress-ring · value">
          <Upload />
        </Card>
        <Card title="扫描后打勾" caption="scan → check">
          <ScanThenCheck />
        </Card>
        <Card title="Agent 在想" caption="metaballs" to={href('/playground', { example: 'metaballs-circle' })}>
          <DotField look="neon" preset="thinking" label="Agent 在想" />
        </Card>
        <Card title="语音" caption="equalizer · level · size">
          <Voice />
        </Card>
        <Card title="状态页" caption="heartbeat" to={href('/playground', { example: 'heartbeat-bar' })}>
          <DotField look="crt" preset="live" label="实时心跳" />
        </Card>
        <Card title="站牌" caption="text · 放不下就滚">
          <DotField
            look="led-amber"
            preset="departures"
            cols={40}
            text="SH600519 1688.00 +1.24%   BTC-USDT 97420.5 -0.31%"
            label="站牌"
          />
        </Card>
        <Card title="连交易所" caption="radar · ring" to={href('/playground', { example: 'radar-ring' })}>
          <DotField look="blueprint" preset="connecting" label="连接交易所" />
        </Card>
        <Card title="生命游戏" caption="life · 卡住自动重来" to={href('/playground', { example: 'life-square' })}>
          <DotField look="e-ink" preset="life" cols={26} rows={14} label="生命游戏" />
        </Card>
        <Card title="在输入" caption="typing · capsule">
          <DotField look="braille" preset="typing" label="在输入" />
        </Card>
        <Card title="点阵时钟" caption="text · glow">
          <Clock />
        </Card>
        <Card title="充电" caption="progress · capsule">
          <Charging />
        </Card>
        <Card title="出错" caption="cross · 抖一下停住" to={href('/playground', { example: 'cross-square' })}>
          <DotField look="led-red" preset="error" label="出错" />
        </Card>
        <Card title="等离子" caption="plasma · palette" to={href('/playground', { example: 'plasma-hex' })}>
          <DotField
            pattern="plasma"
            layout="hex"
            cols={13}
            rows={13}
            palette={['var(--k-status-info-foreground)', 'var(--accent)', 'var(--k-status-warn-foreground)']}
            label="等离子"
          />
        </Card>
      </div>

      <section className="dz-section">
        <h2>{DOT_LOOK_NAMES.length} 种外观</h2>
        <div className="dz-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))' }}>
          {DOT_LOOK_NAMES.map((look) => (
            <Card
              key={look}
              title={DOT_LOOKS[look].title}
              caption={`look="${look}"`}
              to={href('/playground', { look, pattern: 'text', layout: 'bar', cols: '29', rows: '9', text: '88:88' })}
            >
              <DotField
                look={look}
                pattern="text"
                layout="bar"
                cols={29}
                rows={9}
                text="88:88"
                label={DOT_LOOKS[look].title}
              />
            </Card>
          ))}
        </div>
      </section>

      <section className="dz-section">
        <h2>常见问题</h2>
        <div className="dz-faq">
          {FAQ.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  )
}

const FAQ: readonly (readonly [string, string])[] = [
  [
    '这是什么？',
    '一个点阵动效引擎：选一个图案，它按格子画成一盘点。加载、连接、同步、进度、完成 / 出错、站牌文字、模拟都用同一个引擎。',
  ],
  ['免费吗？', 'MIT。包在 KatanaUI 仓库的 packages/dots。'],
  [
    '怎么装？',
    '按 git 标签装包：pnpm add "git+https://github.com/XartLab/KatanaUI.git#vX.Y.Z&path:packages/dots"。用 @katana-ui/react 的项目已经能直接 import { DotField }。',
  ],
  [
    '不用 React 能用吗？',
    '能。createDotField(canvas, options) 是原生的控制器，返回 update / destroy；Vue、Svelte、纯 JS 都直接用它。',
  ],
  [
    '会拖慢页面吗？',
    '全页所有点阵共用一个 requestAnimationFrame；不在视口里的不画；每帧只是几百次 fillRect。文档站这页同时跑十几个。',
  ],
  [
    '能自己写图案吗？',
    '能：definePattern({ at(cell, t) { return 0 到 1 }, still })，直接传给 pattern。见「自己写图案」。',
  ],
  [
    '用哪种渲染器？',
    '现在只有 canvas，并且点按设备像素取整。SVG、DOM、WebGL 渲染器在 #301 的清单里，一屏上百个时再做。',
  ],
  [
    '无障碍呢？',
    '有 value 时是 role=progressbar（读百分比），否则 role=status 读 label；尊重 prefers-reduced-motion，停在最能读出意思的一帧。',
  ],
  ['AI Agent 能装吗？', '能：包里带 skills/dots/SKILL.md，文档站有 llms.txt。见「给 Agent」。'],
]
