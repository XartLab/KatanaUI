// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1280,
  id: 'replay-transport',
  group: 'blocks',
  cardHeight: 300,
  title: 'ReplayTransport 回放控制条',
  summary:
    '历史回放的操作条：播放 / 暂停、逐根、倍速选择（倍数列表由调用方传，件不写死）、可拖的进度条（Scrubber）、当前回放时刻读数（LCD）、「跳到时刻」输入、「按 N 个 tick 跳过」；多图共用一个时钟时写「同步中 · N 个面板」。件不走时钟：当前时刻与是否在播由 props 回来，用户的意图（播放、跳到哪、几倍速、跳几个 tick）经回调发出，时钟与数据在调用方的引擎里。时刻默认按 UTC 写 YYYY-MM-DD HH:MM:SS，formatTime / parseTime 可换。功能参照 MultiCharts Data Replay（2026-11-21 读官方功能页，控制条细节未实看，待核对）。演示的时钟与时间都是编的。',
  exports: ['ReplayTransport'],
  propParts: [
    {
      part: 'ReplayTransport',
      note: 'time / start / end 是毫秒时间戳。onSeek 在拖动时连续触发，调用方按需节流。syncedPanels 大于 1 才显示「同步中」。全部文字经 labels 传。',
    },
  ],
  states: [
    '暂停：主按钮写「播放」。',
    '播放中：主按钮写「暂停」，根上带 data-playing。',
    '倍速：当前档按下；speed 不在 speeds 里时一档都不按下。',
    '多图同步：syncedPanels > 1 时出灯加「同步中 · N 个面板」。',
    '跳到时刻读不出：输入框标红并出提示（role=alert），不发 onSeek。',
    '跳过 tick 数不是正整数：输入框标红，「跳过」灰掉。',
    '禁用：整条按钮、输入与进度条不可操作，键位不响应。',
  ],
  donts: [
    '不要在件里加定时器推进时间：时钟只有调用方一个，免得和引擎各算一份。',
    '不要把倍速写死 1 2 5 10：能跑几倍是引擎的事，从 speeds 传。',
    '要看一个品种当下的运行状态用 PortfolioRunGrid，不用它。',
  ],
  composition:
    'ReplayTransport\n  Button × 2（播放 / 暂停、逐根）\n  ToggleGroup（倍速）\n  Lcd（时刻）\n  Led + 文字（同步中）\n  Scrubber（进度）\n  Input + Button × 2（跳到时刻、跳过 tick）',
  keys: [
    ['k', '播放 / 暂停（焦点不在输入框与进度条上时）'],
    ['.', '逐根前进'],
    ['[ / ]', '减速 / 加速一档'],
    ['← →（在进度条上）', '走一小步；Shift 走十步'],
    ['Home / End（在进度条上）', '到起点 / 终点'],
    ['Enter（在输入框里）', '提交「跳到时刻」或「跳过 tick」'],
  ],
} satisfies DocPage
