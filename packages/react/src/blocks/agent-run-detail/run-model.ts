// SPDX-License-Identifier: MIT
// Agent 单次运行详情的纯逻辑（KATANAview #1908 之后，KatanaUI #196）：状态怎么映射成语气、分段进度条哪几根亮、右上动作钮是什么、时间行写什么。
// 不带 React 与 DOM，不读钟：时间（毫秒）全由调用方给。
import type { SeverityExt } from '../../lib/severity.ts'

/**
 * Tone of a run or step: the status tones plus progress (running), drawn in the neutral bright color, not the accent (#211).
 * 运行与步骤的语气：状态语气加 progress（在跑），画成中性亮色（--k-status-progress-foreground），不用强调橙（#211：橙与失败红色弱时分不开）。
 */
export type RunTone = SeverityExt | 'progress'

/** State of one run: running, blocked (waits for an answer), done, paused or failed. */
export type RunDetailStatus = 'running' | 'blocked' | 'done' | 'paused' | 'failed'

/** State of one step of a run. */
export type RunDetailStepStatus = 'done' | 'running' | 'pending' | 'blocked' | 'failed'

/** The button in the top right: it changes with the state of the run. */
export type RunDetailAction = 'pause' | 'resume' | 'cancel' | 'rerun'

/** One step of a run. */
export type RunDetailStep = {
  /** Stable key. */
  id: string
  /** Step name. */
  name: string
  /** State of the step. */
  status: RunDetailStepStatus
  /** How long the step took, in milliseconds; shown on a finished step. */
  duration?: number
}

/** The tone each state is drawn in: the ticks, the state word and the step icons read it. */
const TONE: Record<RunDetailStatus, RunTone> = {
  running: 'progress',
  blocked: 'warn',
  done: 'ok',
  paused: 'neutral',
  failed: 'danger',
}

/** Tone of a run state: running progress (neutral bright), blocked warn, done ok, paused neutral, failed danger. */
export const runTone = (status: RunDetailStatus): RunTone => TONE[status]

const STEP_TONE: Record<RunDetailStepStatus, RunTone> = {
  done: 'ok',
  running: 'progress',
  pending: 'off',
  blocked: 'warn',
  failed: 'danger',
}

/** Tone of a step state. */
export const runStepTone = (status: RunDetailStepStatus): RunTone => STEP_TONE[status]

const ACTION: Record<RunDetailStatus, RunDetailAction> = {
  running: 'pause',
  paused: 'resume',
  blocked: 'cancel',
  done: 'rerun',
  failed: 'rerun',
}

/** The header action of a state: pause while running, resume when paused, cancel when blocked, run again when done or failed. */
export const runHeaderAction = (status: RunDetailStatus): RunDetailAction => ACTION[status]

/** Progress as a fraction in [0, 1]; a missing or non-finite value is 0. */
export const clampRunProgress = (progress: number): number =>
  Number.isFinite(progress) ? Math.min(1, Math.max(0, progress)) : 0

// 浮点乘法会差一点（0.29 × 100 = 28.999999999999996）：向下取整前加一个小量，免得 29% 显示成 28%。
const EPSILON = 1e-9

/** Progress as a whole percent, 0 to 100, rounded down (never shows 100% before the run is done; matches the ticks). */
export const runPercent = (progress: number): number => Math.floor(clampRunProgress(progress) * 100 + EPSILON)

/** Most ticks the bar draws. */
export const MAX_RUN_TICKS = 120

/** Number of ticks in the bar: a finite number rounded down and kept between 1 and 120; anything else (NaN, Infinity, undefined) is 40. */
export const runTickCount = (ticks: number | undefined): number =>
  ticks === undefined || !Number.isFinite(ticks) ? 40 : Math.min(MAX_RUN_TICKS, Math.max(1, Math.floor(ticks)))

/** How many ticks are lit, and which one is the current tick (-1 when none). */
export type RunSegments = { filled: number; current: number }

/**
 * Splits `ticks` into lit and dark: the lit ones are the whole ticks the progress has passed.
 * The current tick is the first dark one, only while running; a finished run lights all ticks.
 */
export function runSegments(progress: number, ticks: number, status: RunDetailStatus): RunSegments {
  const total = runTickCount(ticks)
  const filled = status === 'done' ? total : Math.min(total, Math.floor(clampRunProgress(progress) * total + EPSILON))
  return { filled, current: status === 'running' && filled < total ? filled : -1 }
}

/** Which time line a state shows: the left text and whether the right text (time left) is shown. */
export type RunTimeLine = { left: 'elapsed' | 'blocked' | 'completed'; remaining: boolean }

const TIME: Record<RunDetailStatus, RunTimeLine> = {
  running: { left: 'elapsed', remaining: true },
  paused: { left: 'elapsed', remaining: false },
  failed: { left: 'elapsed', remaining: false },
  blocked: { left: 'blocked', remaining: false },
  done: { left: 'completed', remaining: false },
}

/** The time line of a state: elapsed and time left while running; blocked says how long ago; done says how long it took. */
export const runTimeLine = (status: RunDetailStatus): RunTimeLine => TIME[status]

/** Collapsible parts of the detail, in reading order. */
export type RunDetailSection = 'next' | 'details' | 'steps'

/** The step to point at: the first step that is running or blocked (undefined when none). */
export const currentRunStep = (steps: readonly RunDetailStep[]): RunDetailStep | undefined =>
  steps.find((step) => step.status === 'running' || step.status === 'blocked')

/** Heading level of a title: 2 to 6 (h1 belongs to the page). */
export type RunHeadingLevel = 2 | 3 | 4 | 5 | 6

/** The level to draw: whole numbers 2 to 6 as given; anything else (undefined, NaN, 1, 7) is 2. */
export const runHeadingLevel = (level: number | undefined): RunHeadingLevel =>
  level !== undefined && Number.isInteger(level) && level >= 2 && level <= 6 ? (level as RunHeadingLevel) : 2

/** The level of the titles one step below `level` (section titles, group titles, the question title); stays at 6. */
export const runSubHeadingLevel = (level: number | undefined): RunHeadingLevel =>
  Math.min(6, runHeadingLevel(level) + 1) as RunHeadingLevel
