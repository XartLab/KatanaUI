// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1340,
  id: 'scheduled-runs',
  group: 'blocks',
  cardHeight: 470,
  title: 'ScheduledRuns 定时运行',
  summary:
    '一周的定时任务（回补、新闻、因子重算）按「天 × 时段」排，每个时段一份额度（数据源配额、Agent 会话用量），一格最多 maxPerSession 张卡、格子等高。左边是待排栈，右边是周格子；自动模式按栈的次序从当前时段往后填，放不下就拆成几块（每块不小于 minPiece），手动模式栈里的不排、订好的与挪过的不动。卡能拖；键盘 Space 拿起、方向键瞄准（←→ 前后一天，↑↓ 上下一个时段）、Space 放下、Esc 放回，Enter 开合详情，每一步底栏播报有没有空位。过去的时段变淡、不收卡、里面的卡不能挪；当前时段顶上一道红线。功能参照 affectUI 的 Scheduled Runs（affectui.com/components/scheduled-runs，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创，不装它的 registry）；没有 Agent 头像筛选与循环演示。演示数据是示例。',
  exports: ['ScheduledRuns', 'buildSchedule', 'canDrop', 'moveSlot'],
  propParts: [
    { part: 'ScheduledRuns', note: '件里记着用户挪过的块；onMove 把每次挪动交给调用方保存。模式受控或不受控。' },
    { part: 'buildSchedule', note: '纯函数：订好的与挪过的先占位，栈里的按模式自动填（会拆）或留在栈里。' },
    { part: 'canDrop', note: '纯函数：不是过去、卡数没满、额度够。' },
    { part: 'moveSlot', note: '纯函数：拿着卡时方向键对准的格。' },
  ],
  states: [
    '订好的：实线卡。自动排进去的：虚线卡；拆开的写块号（1/2）。',
    '拿着：卡描强调色边，对准的格有空位描强调色、没有空位描 danger 虚线。',
    '过去的格：变淡，里面的卡写「已过」，不能拿起。',
    '当前格：顶上一道 danger 色线。',
    '每格底下一道细条是这格已用的额度。',
    '栈空：写 stackEmpty。',
  ],
  donts: [
    '不要拿它看一天里请求的峰值：用 RateLimitPlanner。',
    '不要拿它盯正在跑的任务：用 AgentQueue。',
    '不要在件里写死额度：limit 由调用方从配置读。',
  ],
  composition:
    'ScheduledRuns\n  头（标题 · 小注 · ToggleGroup 自动 / 手动）\n  栈（待排的卡）\n  周格子（天头 · 时段头 · 每格 group：额度细条 · 卡）\n  提示 · 播报',
  keys: [
    ['Tab', '先栈里的卡，再一天一天走格子里的卡'],
    ['Space', '拿起；拿着时放下'],
    ['← →（拿着）', '前一天 / 后一天'],
    ['↑ ↓（拿着）', '同一天的上一个 / 下一个时段'],
    ['Esc', '放回原处；没拿着时收起详情'],
    ['Enter', '开合这张卡的详情'],
  ],
  guidance: {
    aliases: ['Scheduled Runs', 'Weekly planner', 'Quota schedule', '定时任务', '周排程'],
    use: [
      '一周的回补、新闻、因子重算要排进有额度的时段（数据源配额、Agent 会话用量）。',
      '要自动排就用 auto；要手工摆就切 manual，订好的（at）不会动。',
      '挪动要落库时接 onMove。',
    ],
    avoid: ['看一天里的请求峰值用 RateLimitPlanner。', '盯正在跑的用 AgentQueue。'],
    a11y: [
      '每张卡是按钮，aria-describedby 写 Enter 与 Space 的用法；过去的卡写「已过」。',
      '每格是带名字的 group（天、时段与已用额度）；拿着卡时每一步在 aria-live 里播报有没有空位、落在哪。',
      '放下后焦点跟到新位置的卡；Esc 放回原处。',
    ],
  },
} satisfies DocPage
