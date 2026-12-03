// SPDX-License-Identifier: MIT
// 场景：点阵放进真实界面里的样子（胶囊、按钮、列表行、读数环、聊天气泡）。学自 Dots Engine 首页的展示墙（2026-12-04 在浏览器里看过），
// 只挑量化工作台、Agent、数据工具用得上的：Agent 状态胶囊、按钮里的等待与完成、刷新、导入回补、交易所延迟、服务状态、交易所连接、
// 延迟环、Agent 在输入、回补进度条。天气、骰子、抽奖、付款、密码强度、节拍器这类消费场景不做。数据都是编的。
import { useEffect, useState, type ReactNode } from 'react'
import { DotField, type DotFieldProps } from '../src/react.tsx'

function useTick(ms: number) {
  const [tick, setTick] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setTick((n) => n + 1), ms)
    return () => clearInterval(id)
  }, [ms])
  return tick
}

/** 行内图标：按高度摆放，跟文字一起居中。小图标的点要占点距的八成，不然只剩一层雾。 */
function Icon(props: Omit<DotFieldProps, 'height'> & { h?: number }) {
  const { h = 16, ...rest } = props
  const pitch = h / (props.rows ?? 5)
  return <DotField height={h} size={Math.max(1, Math.round(pitch * 0.8))} ghost={0.2} {...rest} />
}

const row: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  padding: '8px 12px',
  borderRadius: 8,
  background: 'var(--k-container-secondary-background)',
  border: '1px solid var(--k-separable-secondary-border)',
  fontSize: 13,
}
const muted: React.CSSProperties = { color: 'var(--k-content-tertiary-foreground)', fontSize: 12 }
const mono: React.CSSProperties = { fontFamily: 'var(--font-mono, monospace)', fontSize: 12 }

// —— Agent 状态胶囊：思考 → 写入 → 完成，同一个小盘换图案 ——
const AGENT = [
  { pattern: 'metaballs', tone: 'accent', text: '在想怎么改', detail: '' },
  { pattern: 'equalizer', tone: 'info', text: '写入', detail: '3 个文件' },
  { pattern: 'check', tone: 'ok', text: '已修复', detail: '3 个文件' },
] as const
export function AgentPill() {
  const step = AGENT[useTick(2200) % AGENT.length]
  return (
    <span style={{ ...row, borderRadius: 999, padding: '6px 14px 6px 10px', display: 'inline-flex' }}>
      <Icon pattern={step.pattern} layout="square" cols={5} rows={5} tone={step.tone} label={step.text} />
      <span>
        {step.text}
        {step.detail ? (
          <span style={{ color: `var(--k-status-${step.tone === 'info' ? 'info' : 'ok'}-foreground)` }}>
            {' '}
            {step.detail}
          </span>
        ) : null}
      </span>
    </span>
  )
}

// —— 按钮里的等待与完成：点了先扫描，完成打勾，过一会儿回到原样 ——
export function PendingButton({
  idle = '下单',
  busy = '提交中',
  done = '已提交',
}: {
  idle?: string
  busy?: string
  done?: string
}) {
  const [phase, setPhase] = useState<'idle' | 'busy' | 'done'>('idle')
  useEffect(() => {
    if (phase === 'idle') return
    const id = setTimeout(() => setPhase(phase === 'busy' ? 'done' : 'idle'), phase === 'busy' ? 1600 : 1400)
    return () => clearTimeout(id)
  }, [phase])
  return (
    <button
      type="button"
      className="dz-btn"
      data-primary={phase === 'idle' ? '' : undefined}
      onClick={() => phase === 'idle' && setPhase('busy')}
      aria-busy={phase === 'busy'}
      style={{ minWidth: 120, justifyContent: 'center' }}
    >
      {phase === 'idle' ? null : (
        <Icon
          pattern={phase === 'busy' ? 'scan' : 'check'}
          layout="square"
          cols={5}
          rows={5}
          tone={phase === 'busy' ? 'neutral' : 'ok'}
          label={phase === 'busy' ? busy : done}
        />
      )}
      {phase === 'idle' ? idle : phase === 'busy' ? busy : done}
    </button>
  )
}

// —— 刷新：点了转圈，转完写「刚刚」——
export function RefreshRow() {
  const [busy, setBusy] = useState(false)
  const [ago, setAgo] = useState('4 分钟前')
  useEffect(() => {
    if (!busy) return
    const id = setTimeout(() => {
      setBusy(false)
      setAgo('刚刚')
    }, 1500)
    return () => clearTimeout(id)
  }, [busy])
  return (
    <div style={{ ...row, justifyContent: 'space-between', width: '100%', maxWidth: 260 }}>
      <span style={{ display: 'grid' }}>
        <strong>新闻源</strong>
        <span style={muted}>更新于 {ago}</span>
      </span>
      <button
        type="button"
        className="dz-btn"
        style={{ width: 32, padding: 0, justifyContent: 'center' }}
        onClick={() => setBusy(true)}
        aria-label="刷新"
      >
        {busy ? <Icon pattern="spinner" layout="circle" cols={7} rows={7} h={18} tone="neutral" label="刷新中" /> : '↻'}
      </button>
    </div>
  )
}

// —— 导入 / 回补一行：进度环 + 百分比，满了换成勾 ——
export function ImportRow() {
  const tick = useTick(70)
  const p = Math.min(1, (tick % 170) / 140)
  const done = p >= 1
  return (
    <div style={{ ...row, width: '100%', maxWidth: 300 }}>
      <span
        style={{ ...mono, padding: '6px 6px', borderRadius: 4, background: 'var(--k-container-tertiary-background)' }}
      >
        PQ
      </span>
      <span style={{ display: 'grid', flex: 1 }}>
        <strong>BTCUSDT-1m-2024.parquet</strong>
        <span style={muted}>{done ? '已回补' : '回补中'} · 1.2 GB</span>
      </span>
      <span style={mono}>{Math.round(p * 100)}%</span>
      <Icon
        pattern={done ? 'check' : 'fill'}
        layout={done ? 'square' : 'ring'}
        cols={7}
        rows={7}
        h={20}
        value={done ? undefined : p}
        tone={done ? 'ok' : 'info'}
        label={done ? '已回补' : `回补 ${Math.round(p * 100)}%`}
      />
    </div>
  )
}

// —— 交易所延迟：每个场所一条点阵条，按延迟分颜色；Ping 一下重测 ——
const VENUES = ['OKX · 东京', 'Binance · 新加坡', 'bit.com · 香港'] as const
export function LatencyRows() {
  const [round, setRound] = useState(0)
  const [testing, setTesting] = useState(false)
  useEffect(() => {
    if (!testing) return
    const id = setTimeout(() => {
      setTesting(false)
      setRound((r) => r + 1)
    }, 1200)
    return () => clearTimeout(id)
  }, [testing])
  const ms = VENUES.map((_, i) => [38, 92, 214][i] + ((round * 37 + i * 53) % 40) - 20)
  return (
    <div style={{ display: 'grid', gap: 6, width: '100%', maxWidth: 300 }}>
      {VENUES.map((venue, i) => {
        const tone = ms[i] < 80 ? 'ok' : ms[i] < 160 ? 'warn' : 'danger'
        return (
          <div
            key={venue}
            style={{
              display: 'grid',
              gridTemplateColumns: '110px 1fr 52px',
              alignItems: 'center',
              gap: 8,
              fontSize: 13,
            }}
          >
            <span>{venue}</span>
            <DotField
              pattern={testing ? 'scan' : 'progress'}
              layout="bar"
              cols={22}
              rows={3}
              pitch={5}
              size={3}
              value={testing ? undefined : Math.min(1, ms[i] / 240)}
              tone={testing ? 'neutral' : tone}
              morph="sweep"
              label={`${venue} ${ms[i]} 毫秒`}
            />
            <span style={{ ...mono, textAlign: 'right' }}>{testing ? '…' : `${ms[i]} ms`}</span>
          </div>
        )
      })}
      <button
        type="button"
        className="dz-btn"
        style={{ justifySelf: 'center', marginTop: 4 }}
        onClick={() => setTesting(true)}
        disabled={testing}
      >
        Ping
      </button>
    </div>
  )
}

// —— 服务状态：每行一个小心跳，降级的那行是告警色 ——
export function StatusList() {
  const items = [
    ['行情网关', '正常', 'ok'],
    ['下单通道', '正常', 'ok'],
    ['历史数据', '降级', 'warn'],
  ] as const
  return (
    <div style={{ display: 'grid', gap: 8, width: '100%', maxWidth: 280, fontSize: 13 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <strong>可用率 · 90 天</strong>
        <span style={mono}>99.98%</span>
      </div>
      {items.map(([name, state, tone]) => (
        <div key={name} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Icon
            pattern={tone === 'ok' ? 'heartbeat' : 'pulse'}
            layout="bar"
            cols={9}
            rows={5}
            tone={tone}
            label={`${name}：${state}`}
          />
          <span style={{ flex: 1 }}>{name}</span>
          <span style={{ color: `var(--k-status-${tone}-foreground)`, fontSize: 12 }}>{state}</span>
        </div>
      ))}
    </div>
  )
}

// —— 交易所连接：已连的打勾，点「连接」先雷达再打勾 ——
export function ConnectionList() {
  const [state, setState] = useState<Record<string, 'idle' | 'busy' | 'on'>>({
    OKX: 'on',
    Binance: 'idle',
    'bit.com': 'idle',
  })
  const connect = (name: string) => {
    setState((s) => ({ ...s, [name]: 'busy' }))
    setTimeout(() => setState((s) => ({ ...s, [name]: 'on' })), 1600)
  }
  return (
    <div style={{ display: 'grid', gap: 6, width: '100%', maxWidth: 260, fontSize: 13 }}>
      {Object.entries(state).map(([name, s]) => (
        <div key={name} style={{ ...row, justifyContent: 'space-between', padding: '6px 10px' }}>
          <strong>{name}</strong>
          {s === 'idle' ? (
            <button type="button" className="dz-btn" style={{ height: 24, fontSize: 12 }} onClick={() => connect(name)}>
              连接
            </button>
          ) : (
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, ...muted }}>
              {s === 'busy' ? '连接中' : '已连接'}
              <Icon
                pattern={s === 'busy' ? 'radar' : 'check'}
                layout={s === 'busy' ? 'ring' : 'square'}
                cols={7}
                rows={7}
                h={18}
                tone={s === 'busy' ? 'info' : 'ok'}
                label={s === 'busy' ? `${name} 连接中` : `${name} 已连接`}
              />
            </span>
          )}
        </div>
      ))}
    </div>
  )
}

// —— 延迟环：环形进度上叠一个读数 ——
export function GaugeRing() {
  const [value, setValue] = useState(0)
  const [running, setRunning] = useState(false)
  useEffect(() => {
    if (!running) return
    const id = setInterval(() => setValue((v) => Math.min(1, v + 0.04)), 50)
    const stop = setTimeout(() => setRunning(false), 1300)
    return () => {
      clearInterval(id)
      clearTimeout(stop)
    }
  }, [running])
  const ms = Math.round(value * 41)
  return (
    <div style={{ display: 'grid', justifyItems: 'center', gap: 8 }}>
      <div style={{ position: 'relative', display: 'grid', placeItems: 'center' }}>
        <DotField
          pattern="fill"
          layout="ring"
          cols={17}
          rows={17}
          value={value}
          tone="info"
          label={`往返 ${ms} 毫秒`}
        />
        <span style={{ position: 'absolute', display: 'grid', justifyItems: 'center', lineHeight: 1.1 }}>
          <strong style={{ fontSize: 20 }}>{ms}</strong>
          <span style={muted}>ms</span>
        </span>
      </div>
      <span style={muted}>{running ? '测速中' : value > 0 ? '下单往返' : '就绪'}</span>
      <button
        type="button"
        className="dz-btn"
        onClick={() => {
          setValue(0)
          setRunning(true)
        }}
        disabled={running}
      >
        测速
      </button>
    </div>
  )
}

// —— Agent 在输入：先出打字点，再出消息 ——
export function TypingBubble() {
  const phase = useTick(1800) % 2
  return (
    <div style={{ display: 'grid', gap: 8, width: '100%', maxWidth: 260 }}>
      <span
        style={{ ...row, borderRadius: 14, justifySelf: 'end', background: 'var(--k-container-tertiary-background)' }}
      >
        BTC 资金费率怎么看？
      </span>
      <span style={{ ...row, borderRadius: 14, justifySelf: 'start', minHeight: 34 }}>
        {phase === 0 ? <Icon preset="typing" look="braille" h={10} label="Agent 在输入" /> : '多头付费 0.012%，偏热。'}
      </span>
    </div>
  )
}

// —— 回补进度条：标签、百分比、预计剩余 ——
export function BackfillBar() {
  const tick = useTick(120)
  const p = (tick % 100) / 100
  return (
    <div style={{ display: 'grid', gap: 6, width: '100%', maxWidth: 280, fontSize: 13 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <strong>回补 A 股日线</strong>
        <span style={mono}>{Math.round(p * 100)}%</span>
      </div>
      <DotField
        pattern="fill"
        layout="bar"
        cols={40}
        rows={3}
        pitch={7}
        size={5}
        value={p}
        tone="ok"
        label={`回补 ${Math.round(p * 100)}%`}
      />
      <span style={muted}>预计 {Math.max(1, Math.round((1 - p) * 24))} 分钟 · 5,214 只</span>
    </div>
  )
}

export type Recipe = { id: string; title: string; caption: string; render: () => ReactNode; code: string }

export const RECIPES: readonly Recipe[] = [
  {
    id: 'agent-pill',
    title: 'Agent 状态胶囊',
    caption: 'morph · 状态轮换',
    render: () => <AgentPill />,
    code: `<span className="pill">
  <DotField pattern={step.pattern} cols={7} rows={7} height={14} tone={step.tone} label={step.text} />
  {step.text}
</span>`,
  },
  {
    id: 'pending-button',
    title: '按钮里的等待',
    caption: 'scan → check',
    render: () => <PendingButton />,
    code: `<button aria-busy={phase === 'busy'}>
  {phase !== 'idle' && (
    <DotField pattern={phase === 'busy' ? 'scan' : 'check'} cols={7} rows={7} height={14}
      tone={phase === 'busy' ? 'neutral' : 'ok'} label={text} />
  )}
  {text}
</button>`,
  },
  {
    id: 'refresh',
    title: '刷新',
    caption: 'spinner · 图标按钮',
    render: () => <RefreshRow />,
    code: `<button aria-label="刷新">
  {busy ? <DotField pattern="spinner" layout="circle" cols={7} rows={7} height={14} label="刷新中" /> : <RefreshIcon />}
</button>`,
  },
  {
    id: 'import-row',
    title: '导入 / 回补',
    caption: 'fill · ring · value',
    render: () => <ImportRow />,
    code: `<DotField pattern={done ? 'check' : 'fill'} layout={done ? 'square' : 'ring'} cols={7} rows={7} height={20}
  value={done ? undefined : loaded / total} tone={done ? 'ok' : 'info'} label={\`回补 \${pct}%\`} />`,
  },
  {
    id: 'latency',
    title: '交易所延迟',
    caption: 'progress · scan · sweep',
    render: () => <LatencyRows />,
    code: `<DotField pattern={testing ? 'scan' : 'progress'} layout="bar" cols={22} rows={3} pitch={5} size={3}
  value={ms / 240} tone={ms < 80 ? 'ok' : ms < 160 ? 'warn' : 'danger'} morph="sweep" label={\`\${venue} \${ms} 毫秒\`} />`,
  },
  {
    id: 'status-list',
    title: '服务状态',
    caption: 'heartbeat · 每行一个',
    render: () => <StatusList />,
    code: `<DotField pattern={ok ? 'heartbeat' : 'pulse'} layout="bar" cols={9} rows={5} height={16}
  tone={ok ? 'ok' : 'warn'} label={\`\${name}：\${state}\`} />`,
  },
  {
    id: 'connections',
    title: '交易所连接',
    caption: 'radar → check',
    render: () => <ConnectionList />,
    code: `<DotField pattern={connecting ? 'radar' : 'check'} layout={connecting ? 'ring' : 'square'} cols={7} rows={7} height={18}
  tone={connecting ? 'info' : 'ok'} label={\`\${name} \${connecting ? '连接中' : '已连接'}\`} />`,
  },
  {
    id: 'gauge',
    title: '延迟环',
    caption: 'fill · ring · 叠读数',
    render: () => <GaugeRing />,
    code: `<div style={{ position: 'relative', display: 'grid', placeItems: 'center' }}>
  <DotField pattern="fill" layout="ring" cols={17} rows={17} value={value} tone="info" label={\`往返 \${ms} 毫秒\`} />
  <span style={{ position: 'absolute' }}><strong>{ms}</strong> ms</span>
</div>`,
  },
  {
    id: 'typing',
    title: 'Agent 在输入',
    caption: 'typing · braille',
    render: () => <TypingBubble />,
    code: `<DotField preset="typing" look="braille" height={10} label="Agent 在输入" />`,
  },
  {
    id: 'backfill',
    title: '回补进度条',
    caption: 'fill · bar · value',
    render: () => <BackfillBar />,
    code: `<DotField pattern="fill" layout="bar" cols={40} rows={3} pitch={7} size={5} value={done / total} tone="ok" label={\`回补 \${pct}%\`} />`,
  },
]
