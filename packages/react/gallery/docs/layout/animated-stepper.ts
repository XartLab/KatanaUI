// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2880,
  id: 'animated-stepper',
  group: 'layout',
  cardHeight: 520,
  title: 'AnimatedStepper 步骤条',
  summary:
    '步骤条：下单向导（选品种、填参数、确认）这类多步流程。当前步的圆点外扩一圈光环，完成的步打钩（笔画画出来），步与步之间的线随进度填满，下方内容按前进或后退方向滑入。横排与竖排两种。与 StepPlayer 的分工：StepPlayer 是回放控制，这个是用户自己填的流程进度。',
  exports: ['AnimatedStepper'],
  propParts: [
    {
      part: 'AnimatedStepper',
      note: 'currentStep 受控；allowClickNavigation 关着时步骤只能从外面改，圆点是禁用的。',
    },
  ],
  states: [
    '未到：灰线圆点显示序号。',
    '当前：强调色实心，外扩一圈光环。',
    '完成：打钩，线填满。',
    'allowClickNavigation：点或方向键走任意步。',
  ],
  donts: ['不要超过 6 步：横排标题挤不下。', '步骤互相独立可任意顺序时用 Tabs。'],
  composition:
    'AnimatedStepper\n  div\n    div（role=tablist）\n      motion.button（role=tab）\n    div（role=tabpanel）\n      motion.div（内容）',
  keys: [
    ['← → / ↑ ↓', '允许点击导航时在步骤间走'],
    ['Tab', '焦点只停在当前步'],
  ],
} satisfies DocPage
