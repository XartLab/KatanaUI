// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2670,
  id: 'mac-terminal',
  group: 'readouts',
  cardHeight: 280,
  title: 'MacTerminal 终端窗',
  summary:
    '一段「命令逐字敲入、输出逐行出现」的脚本回放，用来演示回测日志、部署输出、AI 的推理过程。是回放，不是真终端：没有输入。离开屏幕或标签页隐藏时暂停。',
  exports: ['MacTerminal'],
  propParts: [{ part: 'MacTerminal' }],
  states: [
    '播放：命令打字、输出按 delay 出现，光标闪烁，自动滚到底。',
    'autoPlay 关：等点一下或按 Enter 开始。',
    'loop：播完停 1.5 秒后重来。',
    '成功、错误、注释行各用自己的 token 色。',
  ],
  donts: [
    '不要拿它当日志查看器：真的日志用 CodeBlock 或表格，它只回放脚本。',
    '不要把重要信息只放在逐字出现的行里：完整文本另有一份给读屏。',
  ],
  composition:
    'MacTerminal\n  div role=group\n    顶栏（交通灯 · 标题）\n    pre aria-hidden（回放内容）\n    div sr-only（完整文本）',
  keys: [],
  guidance: {
    aliases: ['Terminal window', 'Console replay', 'Log player'],
    use: ['演示回测日志、部署输出或 AI 推理的逐步过程。'],
    avoid: ['真的日志与可搜索输出，用 code-block 或表格。', '需要用户输入命令。'],
    a11y: [
      '外壳 role=group（autoPlay 关时是 role=button，Enter 开始），名字取自 labels.window。',
      '逐字变化的区域对读屏隐藏，完整文本另放一份在 sr-only 里。',
    ],
  },
} satisfies DocPage
