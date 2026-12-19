// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2610,
  id: 'file-import',
  group: 'forms',
  cardHeight: 560,
  title: 'FileImport 资料导入',
  summary:
    '研究资料的导入面板：顶部「上传 / 粘贴 / 链接」三个来源页签，下面是多文件清单，每行类型图标、名字、大小、上传百分比、完成或失败，失败行有「重试 / 移除」。上传本身由调用方做：件只显示 items 给的状态，选了文件、粘了文字、给了链接、按了重试与移除都只回调。上传区是现有的 AnimatedFileUpload（list={false}）。研报 PDF、因子 CSV、回测结果 parquet 用。交互借自 Jamie Merrill 的「文档上传」，样子是我们的。',
  exports: ['FileImport'],
  propParts: [
    {
      part: 'FileImport',
      note: 'items 是调用方跟踪的清单；onPaste、onLink 给了才出现对应页签，两个都不给就只有上传区。id 在回调里带回来。',
    },
  ],
  states: [
    '排队：灰字「等待中」。',
    '上传中：状态字写百分比，行底贴 3 高的进度条；不给 progress 是不确定态的条。',
    '完成：ok 色的字加勾。',
    '失败：整行换危险色的边与底，状态字加叹号，原因（error）写在名字下面（role=alert），出现「重试」与「移除」。',
    '「移除」每行都有（上传中的也能移除，等于取消）；移除后焦点接给相邻的一行，没有了就回上传区。交接只在移除之后的第一次 items 变化里生效：调用方不同意移除（行还在）就作废。',
    '粘贴页签：文字框加「添加」，⌘/Ctrl+Enter 也添加，添加后清空；在框里粘贴文件或截图时转给 onFiles（同上传区的大小限制，超限提示 role=alert），件不去读剪贴板。',
    '链接页签：只认 http 与 https，不合法时框标红、框下写 labels.link.invalid；Enter 添加。',
    '超限的文件在上传区被拦下并提示，不进回调。',
    '禁用：整件不响应，上传区降到 45%。',
  ],
  donts: [
    '不要指望件去上传：它没有网络与定时器，进度、重试次数、失败原因都由调用方更新 items。',
    '不要把 accept 当安全校验：它只是选择器的提示，要在服务端再验。',
    '输入法组字时的 Enter 不算添加（isComposing 或 keyCode 229），别在外面再包一层去绕。',
  ],
  composition:
    'FileImport\n  Tabs（上传 / 粘贴 / 链接）\n    AnimatedFileUpload（list={false}）\n    Textarea + Button\n    Input + Button\n  section\n    p（计数）\n    ul > li × n（图标、名字、大小、状态、重试 / 移除、Progress）',
  keys: [
    ['← →', '在来源页签间走'],
    ['Enter / Space', '上传区：打开文件选择'],
    ['⌘/Ctrl + Enter', '粘贴页签：添加'],
    ['Enter', '链接页签：添加（输入法组字时不算）'],
    ['Tab', '行内：重试、移除两个按钮'],
  ],
  guidance: {
    aliases: ['Document upload', 'Import sources', 'Attachment list', '资料导入', '文档上传'],
    use: [
      '研究资料进工作区：研报 PDF、因子 CSV、回测结果 parquet，一次拖进来几份，每份各看各的进度。',
      '同一处还要收粘贴的文字（会议纪要、摘要）与链接：给 onPaste、onLink 就出现对应页签。',
      '失败的行就地「重试 / 移除」，不用重新选一遍。',
    ],
    avoid: [
      '只选一个文件、不要清单：用 AnimatedFileUpload。',
      '要件自己去上传：做不到，上传、重试次数与失败原因都由调用方更新 items。',
    ],
    a11y: [
      '来源是 Radix Tabs（role=tablist），← → 切换；上传区是 role=button，名字在 labels.upload.zone。',
      '清单是带名字的 ul；进度条是 role=progressbar，读屏名取文件名；状态写成字（完成带勾、失败带叹号），不只靠颜色。',
      '失败原因与链接不合法的提示是 role=alert，出现时立即播报；两个行内按钮的读屏名带文件名（labels.retry、labels.remove）。',
      '移除之后焦点交给相邻的一行，不落到页面顶。',
      '输入法组字时的 Enter 不添加（isComposing 或 keyCode 229）。',
    ],
  },
} satisfies DocPage
