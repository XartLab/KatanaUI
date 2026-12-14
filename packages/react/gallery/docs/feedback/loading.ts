// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 350,
  id: 'loading',
  group: 'feedback',
  cardHeight: 554,
  title: 'Loading 加载态',
  summary:
    '加载态的唯一入口：给 pending 等数据，不给 pending 当 Suspense 边界，给 phase 钉在某一段直接画。500ms 内到了什么也不画；超过了出点阵骨架，出了至少留 500ms，2s 说「仍在加载」，10s 转琥珀条加重试。',
  exports: ['Loading', 'LoadingBoundary', 'LoadingView'],
  propParts: [
    {
      part: 'Loading',
      note: 'pending 为真时 children 不挂载；骨架出过的内容用 2px 模糊揭示，没出过的直接出现。只管显示，不管取数。文字全在 labels（LoadingLabels，原 texts）。',
    },
    { part: 'LoadingBoundary', note: '@deprecated：等于不给 pending 的 Loading（Suspense 边界），留一个版本。' },
    { part: 'LoadingView', note: '@deprecated：等于给 phase 的 Loading（只画、不计时），留一个版本。' },
  ],
  states: [
    '500ms 内：什么也不画。',
    '超过 500ms：caption（亮强调色灯 +「加载 <内容> · <来源>」）加点阵骨架；2s：说「仍在加载」。',
    '10s：琥珀条（warn 灯 + 文案 + 重试），骨架留着、降到半透明；没给 onRetry 就没有重试钮。',
    '数据到了：骨架出过的内容用 2px 模糊揭示，没出过的直接出现。',
    '最短停留：骨架出了至少留 500ms 再交出内容（510ms 到的数据，骨架留到 1000ms）；只管 pending 模式，Suspense 模式没有。',
  ],
  donts: [
    '不要脉冲、不要转圈。',
    '表头与外框已知时保留（header），骨架只占内容区。',
    '不要再拼 LoadingView / LoadingBoundary：一个 Loading 全包了，按 pending 与 phase 选用法。',
    '错误文案每句不超过 12 字，先说怎么办（「点重试」），再说原因。',
  ],
  composition:
    'Loading\n  LoadingWait（计时，内部）\n    caption：Led + 文案 / 琥珀条：Led + 文案 + Button（重试）\n    Skeleton',
  keys: [['Tab', '10 秒后的重试按钮可聚焦；Enter / Space 触发']],
  guidance: {
    aliases: ['Loading', 'Spinner', 'Suspense fallback', 'LoadingBoundary', 'LoadingView'],
    use: [
      '等数据：<Loading pending labels>，内容到了再挂 children。',
      '等 React.lazy / use()：pending 这个属性不写，Loading 就是 Suspense 边界；按属性在不在判，pending={undefined} 仍是等数据（当没在等），不会切模式。',
      '文档、测试、截图要看某一段：给 phase（loading / slow / timeout）。',
      '撑满面板主体给 fill，骨架行数按高度量；表头已知就传 header。',
      '骨架出了至少留 500ms（LOADING_MIN_SHOWN_MS）：510ms 到的数据，骨架留到 1000ms 才换成内容；500ms 内到的不出骨架。只管 pending 模式，Suspense 模式的骨架是 React 自己摘的，没有最短停留。出处：kubai Vibe Design Tips 017。',
      '一个按钮等一次请求（0.3 到 3 秒）不用 Loading，用 Button 的 pending：满 300ms 才出转圈、出了至少留 500ms、字与宽度不变、期间再按无效（见 button 页）。',
    ],
    avoid: [
      '知道进度时用 progress。',
      '操作结果的提示用 toast 或 alert。',
      '没数据（不是在等）用 empty-state。',
      '卡片、文章这类形状复杂的，用 measured-skeleton。',
    ],
    a11y: [
      '骨架是 role=status、aria-busy；读屏名取 label，没有就用 labels.skeleton。',
      '「仍在加载」、超时与重试文案全在 labels，由调用方按界面语言给；超时条的灯带「没有回应」的读屏名。',
      '重试钮是普通按钮，Tab 可到。',
    ],
  },
} satisfies DocPage
