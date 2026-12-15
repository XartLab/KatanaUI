// SPDX-License-Identifier: MIT
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { BatchProgress, Button, InlineConfirm, OpStatus, type OpStatusTone } from '../../src/index.ts'
import { Cell, Row } from './parts.tsx'

// #485 操作反馈三件的演示（来自 KATANAview 1083262 的数据集操作与数据体检）。数据集名、条数、报错都是演示用的，不是真实数据。
// 每页依次：四态（空闲 / 进行中 / 完成 / 失败，另加警示）的英文与中文、可以点的一次真实流程、窄宽度、最坏情况（break-ui，#279）。

const WIDTH = 300
const NARROW = 160

/** 一格：固定宽度的列，件下面写小标。 */
function Fixed({ name, width = WIDTH, children }: { name: string; width?: number; children: ReactNode }) {
  return (
    <Cell name={name}>
      <div style={{ width }}>{children}</div>
    </Cell>
  )
}

// —— OpStatus ——

const OP_EN: readonly {
  name: string
  tone: OpStatusTone
  text?: string
  progress?: { done: number; total: number }
}[] = [
  { name: 'idle（不给 text）', tone: 'idle' },
  { name: 'busy', tone: 'busy', text: 'Extending 1m bars · 3 / 12 months', progress: { done: 3, total: 12 } },
  { name: 'ok', tone: 'ok', text: 'Done · 41,280 bars added, 2025-01 to 2025-12' },
  { name: 'warn', tone: 'warn', text: 'Done with gaps · 3 sessions missing' },
  { name: 'danger', tone: 'danger', text: 'Failed · source rate-limited, try again in 60 s' },
]
const OP_ZH: typeof OP_EN = [
  { name: 'idle（上次结果）', tone: 'idle', text: '上次扩展：3 天前' },
  { name: 'busy', tone: 'busy', text: '正在扩展 1 分钟线 · 第 3 / 12 个月', progress: { done: 3, total: 12 } },
  { name: 'ok', tone: 'ok', text: '完成 · 新增 41,280 根，2025-01 至 2025-12' },
  { name: 'warn', tone: 'warn', text: '完成但有缺口 · 3 个交易日没取到' },
  { name: 'danger', tone: 'danger', text: '失败 · 数据源限流，60 秒后再试' },
]

function OpStatusStates({ rows, name }: { rows: typeof OP_EN; name: string }) {
  return (
    <Row name={name}>
      {rows.map((row) => (
        <Fixed key={row.name} name={row.name}>
          {/* 虚线框只是演示：标出件的外框，五种语气（连不给字的空闲）一样高。 */}
          <OpStatus
            className="gal-op-outline"
            tone={row.tone}
            text={row.text}
            progress={row.progress}
            label="Extend progress"
          />
        </Fixed>
      ))}
    </Row>
  )
}

/** 一次真实流程：点「扩展」走 12 步，第 7 次点会失败；下面那条虚线标出 OpStatus 的下沿，状态怎么换它都不动。 */
function OpStatusFlow() {
  const [runs, setRuns] = useState(0)
  const [state, setState] = useState<{ tone: OpStatusTone; done: number; text?: string }>({ tone: 'idle', done: 0 })
  const timer = useRef<ReturnType<typeof setInterval>>(undefined)
  useEffect(() => () => clearInterval(timer.current), [])
  const start = (fail: boolean) => {
    clearInterval(timer.current)
    setRuns((n) => n + 1)
    let done = 0
    setState({ tone: 'busy', done, text: 'Extending · 0 / 12 months' })
    timer.current = setInterval(() => {
      done += 1
      if (fail && done === 7) {
        clearInterval(timer.current)
        setState({ tone: 'danger', done, text: 'Failed at month 7 · source rate-limited, try again in 60 s' })
        return
      }
      if (done === 12) {
        clearInterval(timer.current)
        setState({ tone: 'ok', done, text: 'Done · 41,280 bars added' })
        return
      }
      setState({ tone: 'busy', done, text: `Extending · ${done} / 12 months` })
    }, 220)
  }
  const busy = state.tone === 'busy'
  return (
    <Row name="点一下走一遍">
      <div style={{ width: WIDTH, display: 'grid', gap: 6 }} data-testid="op-status-flow">
        <div style={{ display: 'flex', gap: 6 }}>
          <Button size="sm" pending={busy} onClick={() => start(false)} data-testid="op-status-run">
            Extend 12 months
          </Button>
          <Button size="sm" variant="ghost" disabled={busy} onClick={() => start(true)} data-testid="op-status-fail">
            Run and fail
          </Button>
        </div>
        <OpStatus
          tone={state.tone}
          text={state.text}
          progress={{ done: state.done, total: 12 }}
          label="Extend progress"
        />
        <div
          className="gal-note"
          style={{ borderTop: '1px dashed var(--k-separable-primary-borderColor)', paddingTop: 4 }}
        >
          这条虚线是下面的内容：跑了 {runs} 次，它没动过。
        </div>
      </div>
    </Row>
  )
}

const LONG_ZH =
  '失败 · 上海证券交易所科创板 *ST 风险警示与退市整理板块全部成分股的逐笔成交与十档盘口快照在第三备用线路上连续超时，已经重试十七次'
const LONG_EN =
  'Failed·upstream_timeout:wss://feed.example.invalid/level2/sz/stream?channel=3&retry=17&window=2025-01-01T00:00:00Z/2025-12-31T23:59:59Z'

/** break-ui 的最坏情况：超长中文、超长无空格英文、total=0、done>total、负数、一万步。 */
export function OpStatusWorstDemo() {
  return (
    <Row name="最坏情况">
      <Fixed name="超长中文（悬停看全文）">
        <OpStatus tone="danger" text={LONG_ZH} label="Extend progress" />
      </Fixed>
      <Fixed name="超长无空格英文">
        <OpStatus tone="danger" text={LONG_EN} label="Extend progress" />
      </Fixed>
      <Fixed name="total = 0：不画条">
        <OpStatus tone="busy" text="Preparing · 0 / 0" progress={{ done: 0, total: 0 }} label="Extend progress" />
      </Fixed>
      <Fixed name="done > total：画满">
        <OpStatus tone="busy" text="Extending · 15 / 12" progress={{ done: 15, total: 12 }} label="Extend progress" />
      </Fixed>
      <Fixed name="负数：当 0">
        <OpStatus tone="busy" text="Extending · -3 / 12" progress={{ done: -3, total: 12 }} label="Extend progress" />
      </Fixed>
      <Fixed name="一万步">
        <OpStatus
          tone="busy"
          text="Re-fetching · 9,999 / 10,000 symbols"
          progress={{ done: 9999, total: 10000 }}
          label="Re-fetch progress"
        />
      </Fixed>
    </Row>
  )
}

export function OpStatusDemo() {
  return (
    <>
      <OpStatusStates rows={OP_EN} name="五种语气（英文）" />
      <OpStatusStates rows={OP_ZH} name="五种语气（中文）" />
      <OpStatusFlow />
      <Row name={`窄（${NARROW}px）`}>
        <Fixed name="busy" width={NARROW}>
          <OpStatus tone="busy" text={OP_ZH[1]!.text} progress={{ done: 3, total: 12 }} label="Extend progress" />
        </Fixed>
        <Fixed name="danger" width={NARROW}>
          <OpStatus tone="danger" text={OP_ZH[4]!.text} label="Extend progress" />
        </Fixed>
      </Row>
      <OpStatusWorstDemo />
    </>
  )
}

// —— InlineConfirm ——

const CONFIRM_EN = {
  trigger: 'Clear dataset',
  title: 'Clear “CSI 300 · 1m bars”?',
  items: [
    'Deletes 41,280 bars (2025-01 to 2025-12)',
    'Backtests that use it will need a re-fetch',
    'Saved layouts stay',
  ],
  note: 'This cannot be undone.',
  confirmLabel: 'Clear 41,280 bars',
  cancelLabel: 'Cancel',
  done: 'Cleared · 41,280 bars removed',
}
const CONFIRM_ZH = {
  trigger: '清除数据集',
  title: '清除「沪深 300 · 1 分钟线」？',
  items: ['删掉 41,280 根（2025-01 至 2025-12）', '用到它的回测要重新取数', '已保存的布局不受影响'],
  note: '清除后不能恢复。',
  confirmLabel: '清除 41,280 根',
  cancelLabel: '取消',
  done: '已清除 · 删掉 41,280 根',
}

/** 可以点的那一个：一直挂着，切 open 走测量高度的展开；确认后下面的状态行写结果，焦点回到「清除」。 */
function ConfirmFlow({ copy, testId }: { copy: typeof CONFIRM_EN; testId: string }) {
  const [open, setOpen] = useState(false)
  const [status, setStatus] = useState<{ tone: OpStatusTone; text?: string }>({ tone: 'idle' })
  return (
    <div style={{ width: WIDTH, display: 'grid', gap: 6, justifyItems: 'start' }} data-testid={testId}>
      <Button size="sm" variant="danger" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        {copy.trigger}
      </Button>
      <InlineConfirm
        open={open}
        title={copy.title}
        items={copy.items}
        note={copy.note}
        confirmLabel={copy.confirmLabel}
        cancelLabel={copy.cancelLabel}
        onCancel={() => setOpen(false)}
        onConfirm={() => {
          setOpen(false)
          setStatus({ tone: 'ok', text: copy.done })
        }}
      />
      <OpStatus tone={status.tone} text={status.text} label="Clear progress" />
    </div>
  )
}

function StaticConfirm({ copy, width = WIDTH }: { copy: typeof CONFIRM_EN; width?: number }) {
  return (
    <div style={{ width }}>
      <InlineConfirm
        focusOnOpen={false}
        title={copy.title}
        items={copy.items}
        note={copy.note}
        confirmLabel={copy.confirmLabel}
        cancelLabel={copy.cancelLabel}
        onCancel={() => {}}
        onConfirm={() => {}}
      />
    </div>
  )
}

/** break-ui 的最坏情况：超长中文标题、超长无空格英文条目、二十条影响、没有条目也没有末句。 */
export function InlineConfirmWorstDemo() {
  return (
    <Row name="最坏情况">
      <Cell name="超长中文、无空格英文、二十条">
        <div style={{ width: WIDTH }}>
          <InlineConfirm
            focusOnOpen={false}
            title="清除「上海证券交易所科创板 *ST 风险警示与退市整理板块全部成分股 · 逐笔成交与十档盘口」的全部本地数据？"
            items={[
              'wss://feed.example.invalid/level2/sz/stream?channel=3&retry=17&window=2025-01-01T00:00:00Z',
              ...Array.from(
                { length: 19 },
                (_, i) => `第 ${i + 2} 个交易日：删掉 ${(1234 * (i + 2)).toLocaleString('en-US')} 笔`,
              ),
            ]}
            note="清除后不能恢复；正在用它的回测会在下次打开时提示重新取数。"
            confirmLabel="清除全部 10,000 个品种的数据"
            cancelLabel="取消"
            onCancel={() => {}}
            onConfirm={() => {}}
          />
        </div>
      </Cell>
      <Cell name="没有条目、没有末句">
        <div style={{ width: WIDTH }}>
          <InlineConfirm
            focusOnOpen={false}
            title="Reset column widths?"
            items={[]}
            confirmLabel="Reset"
            cancelLabel="Cancel"
            onCancel={() => {}}
            onConfirm={() => {}}
          />
        </div>
      </Cell>
    </Row>
  )
}

export function InlineConfirmDemo() {
  return (
    <>
      <Row name="点开（英文）">
        <ConfirmFlow copy={CONFIRM_EN} testId="inline-confirm-en" />
      </Row>
      <Row name="点开（中文）">
        <ConfirmFlow copy={CONFIRM_ZH} testId="inline-confirm-zh" />
      </Row>
      <Row name="展开的样子">
        <Cell name="英文">
          <StaticConfirm copy={CONFIRM_EN} />
        </Cell>
        <Cell name="中文">
          <StaticConfirm copy={CONFIRM_ZH} />
        </Cell>
        <Cell name={`窄（${NARROW + 60}px）`}>
          <StaticConfirm copy={CONFIRM_ZH} width={NARROW + 60} />
        </Cell>
      </Row>
      <InlineConfirmWorstDemo />
    </>
  )
}

// —— BatchProgress ——

const BATCH_LABEL = 'Re-fetch progress'

function BatchStates() {
  return (
    <>
      <Row name="四态（英文）">
        <Fixed name="idle" width={360}>
          <BatchProgress
            title="Re-fetch stale symbols"
            done={0}
            total={120}
            progressLabel={BATCH_LABEL}
            actions={<Button size="sm">Start</Button>}
          />
        </Fixed>
        <Fixed name="busy" width={360}>
          <BatchProgress
            title="Re-fetch stale symbols"
            done={37}
            total={120}
            progressLabel={BATCH_LABEL}
            summary="35 ok · 2 failed"
            actions={<Button size="sm">Pause</Button>}
          />
        </Fixed>
        <Fixed name="ok" width={360}>
          <BatchProgress
            title="Re-fetch stale symbols"
            done={120}
            total={120}
            tone="ok"
            progressLabel={BATCH_LABEL}
            summary="All 120 re-fetched"
          />
        </Fixed>
        <Fixed name="danger" width={360}>
          <BatchProgress
            title="Re-fetch stale symbols"
            done={120}
            total={120}
            tone="danger"
            progressLabel={BATCH_LABEL}
            summary="108 ok · 12 failed: source returned 429"
            actions={<Button size="sm">Retry 12</Button>}
          />
        </Fixed>
      </Row>
      <Row name="四态（中文）">
        <Fixed name="idle" width={360}>
          <BatchProgress
            title="重取过期的品种"
            done={0}
            total={120}
            progressLabel="重取进度"
            actions={<Button size="sm">开始</Button>}
          />
        </Fixed>
        <Fixed name="busy" width={360}>
          <BatchProgress
            title="重取过期的品种"
            done={37}
            total={120}
            progressLabel="重取进度"
            summary="35 条好了 · 2 条没好"
            actions={<Button size="sm">暂停</Button>}
          />
        </Fixed>
        <Fixed name="ok" width={360}>
          <BatchProgress
            title="重取过期的品种"
            done={120}
            total={120}
            tone="ok"
            progressLabel="重取进度"
            summary="120 条都好了"
          />
        </Fixed>
        <Fixed name="danger" width={360}>
          <BatchProgress
            title="重取过期的品种"
            done={120}
            total={120}
            tone="danger"
            progressLabel="重取进度"
            summary="108 条好了 · 12 条没好：数据源返回 429"
            actions={<Button size="sm">重试 12 条</Button>}
          />
        </Fixed>
      </Row>
    </>
  )
}

/** 一次真实流程：0 → 1000 往上数，计数从一位长到四位，进度条左端与按钮不动。 */
function BatchFlow() {
  const [done, setDone] = useState(0)
  const [running, setRunning] = useState(false)
  const timer = useRef<ReturnType<typeof setInterval>>(undefined)
  useEffect(() => () => clearInterval(timer.current), [])
  const toggle = () => {
    if (running) {
      clearInterval(timer.current)
      setRunning(false)
      return
    }
    setRunning(true)
    timer.current = setInterval(() => {
      setDone((n) => {
        const next = n >= 1000 ? 0 : Math.min(1000, n + (n < 20 ? 1 : n < 200 ? 7 : 37))
        return next
      })
    }, 60)
  }
  return (
    <Row name="点一下数到 1000">
      <div style={{ width: 420 }} data-testid="batch-progress-flow">
        <BatchProgress
          title="Re-fetch stale symbols"
          done={done}
          total={1000}
          progressLabel={BATCH_LABEL}
          summary={`${done} ok · 0 failed`}
          actions={
            <Button size="sm" onClick={toggle}>
              {running ? 'Pause' : 'Run'}
            </Button>
          }
        />
      </div>
    </Row>
  )
}

/** break-ui 的最坏情况：超长中文、超长无空格英文、total=0、done>total、负数、一万条。 */
export function BatchProgressWorstDemo() {
  return (
    <Row name="最坏情况">
      <Fixed name="超长中文标题与小结" width={360}>
        <BatchProgress
          title="重取上海证券交易所科创板 *ST 风险警示与退市整理板块全部成分股的逐笔成交"
          done={3}
          total={58}
          progressLabel="重取进度"
          summary="3 条好了 · 0 条没好 · 正在等第三备用线路的数据源回应，预计还要十七分钟，期间可以离开这一页"
          actions={<Button size="sm">暂停</Button>}
        />
      </Fixed>
      <Fixed name="超长无空格英文" width={360}>
        <BatchProgress
          title="Re-fetch·wss://feed.example.invalid/level2/sz/stream?channel=3&retry=17"
          done={3}
          total={58}
          progressLabel={BATCH_LABEL}
          summary="upstream_timeout:wss://feed.example.invalid/level2/sz/stream?channel=3&retry=17&window=2025"
        />
      </Fixed>
      <Fixed name="total = 0" width={360}>
        <BatchProgress title="Nothing to re-fetch" done={0} total={0} progressLabel={BATCH_LABEL} />
      </Fixed>
      <Fixed name="done > total：夹到 total" width={360}>
        <BatchProgress title="Re-fetch stale symbols" done={130} total={120} progressLabel={BATCH_LABEL} />
      </Fixed>
      <Fixed name="负数：当 0" width={360}>
        <BatchProgress title="Re-fetch stale symbols" done={-5} total={-1} progressLabel={BATCH_LABEL} />
      </Fixed>
      <Fixed name="一万条" width={360}>
        <BatchProgress
          title="Re-fetch all symbols"
          done={9999}
          total={10000}
          formatCount={(n) => n.toLocaleString('en-US')}
          progressLabel={BATCH_LABEL}
          summary="9,998 ok · 1 failed"
          actions={<Button size="sm">Pause</Button>}
        />
      </Fixed>
      <Fixed name={`窄（${NARROW + 40}px）`} width={NARROW + 40}>
        <BatchProgress
          title="Re-fetch stale symbols"
          done={37}
          total={120}
          progressLabel={BATCH_LABEL}
          summary="35 ok · 2 failed"
          actions={<Button size="sm">Pause</Button>}
        />
      </Fixed>
    </Row>
  )
}

export function BatchProgressDemo() {
  return (
    <>
      <BatchStates />
      <BatchFlow />
      <BatchProgressWorstDemo />
    </>
  )
}
