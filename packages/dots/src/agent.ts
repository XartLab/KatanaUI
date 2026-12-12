// SPDX-License-Identifier: MIT
// Agent 状态：一次任务里会经历的状态，每个给一个图案与语义色。名字照 Agent 在做的事，不照长相。
// 前六个（idle / listening / thinking / writing / done / error）与 @katana-ui/react 的 MatrixOrb、AiPromptInput 的六态同名（streaming 叫 writing），
// 其余是工具调用时代多出来的：规划、搜索、读、跑工具、等用户确认、排队、重试、取消。文字由调用方给（包里不带语言）。
import type { DotPattern, DotTone } from './model.ts'

export type DotAgentStatus =
  | 'idle'
  | 'listening'
  | 'thinking'
  | 'planning'
  | 'searching'
  | 'reading'
  | 'running'
  | 'writing'
  | 'awaiting'
  | 'queued'
  | 'retrying'
  | 'done'
  | 'error'
  | 'cancelled'

export type DotAgentSpec = {
  pattern: DotPattern
  tone: DotTone
  /** 速度倍率：排队慢、重试快一点。 */
  speed: number
  /** 这个状态要不要用户注意（等确认、出错）：组件会让它更醒目。 */
  attention?: boolean
  /** 是不是结束态（完成、出错、取消）。 */
  final?: boolean
  /** 一句话：什么时候用。 */
  note: string
}

export const DOT_AGENT_STATES: Readonly<Record<DotAgentStatus, DotAgentSpec>> = {
  idle: { pattern: 'breathe', tone: 'neutral', speed: 0.6, note: '待命，没有任务' },
  listening: { pattern: 'ripple', tone: 'info', speed: 1, note: '在听语音或读用户正在输入的内容' },
  thinking: { pattern: 'synapse', tone: 'accent', speed: 1, note: '推理中（没有可见输出）' },
  planning: { pattern: 'plan', tone: 'accent', speed: 1, note: '在列步骤、写计划' },
  searching: { pattern: 'radar', tone: 'info', speed: 1, note: '在搜网页、搜代码、查数据' },
  reading: { pattern: 'scan', tone: 'info', speed: 1, note: '在读文件、读文档、读结果' },
  running: { pattern: 'orbit', tone: 'info', speed: 1.2, note: '在跑工具：执行代码、回测、下单前的计算' },
  writing: { pattern: 'typing', tone: 'accent', speed: 1, note: '在输出：写回答、写代码、写文件' },
  awaiting: { pattern: 'ask', tone: 'warn', speed: 1, attention: true, note: '等用户确认或补充信息' },
  queued: { pattern: 'snake', tone: 'neutral', speed: 0.5, note: '排队、等限流、等外部任务' },
  retrying: { pattern: 'spinner', tone: 'warn', speed: 1.6, note: '上一次失败了，正在重试' },
  done: { pattern: 'check', tone: 'ok', speed: 1, final: true, note: '完成' },
  error: { pattern: 'cross', tone: 'danger', speed: 1, attention: true, final: true, note: '失败，需要处理' },
  cancelled: { pattern: 'stop', tone: 'neutral', speed: 1, final: true, note: '被取消' },
}

export const DOT_AGENT_STATUSES = Object.keys(DOT_AGENT_STATES) as DotAgentStatus[]
