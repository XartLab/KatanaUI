// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2600,
  id: 'animated-file-upload',
  group: 'forms',
  cardHeight: 210,
  title: 'AnimatedFileUpload 文件上传区',
  summary:
    '拖文件进来时区块放大、图标上浮，放下后文件行错落滑入，删除时向右滑出、剩下的补位；整块是一个按钮，超限的文件过滤掉并提示。导入回测数据、策略文件用。',
  exports: ['AnimatedFileUpload', 'formatBytes'],
  propParts: [{ part: 'AnimatedFileUpload' }, { part: 'formatBytes', note: '字节数写成 B / KB / MB。' }],
  states: [
    '待机：虚线框与说明。',
    '拖入：框放大、实线强调色、图标上浮、说明换成「松开」。',
    '有文件：下面列出文件行，每行可移除。',
    '超限：红字提示（role=alert），超限文件不进列表。',
    '禁用：45% 不透明度，不响应拖放。',
  ],
  donts: [
    '不要在这里做上传进度：它只收文件，上传由调用方做。要带进度、失败重试的多文件清单用 FileImport（它把这里的 list 关掉、只用 onFilesAdded）。',
    '不要把 accept 当安全校验：它只是选择器的提示，要在服务端再验。',
  ],
  composition:
    'AnimatedFileUpload\n  input[type=file]（隐藏）\n  div role=button（落点）\n  p role=alert（错误）\n  ul（文件行）',
  keys: [['Enter / Space', '打开文件选择']],
  guidance: {
    aliases: ['Dropzone', 'File picker', 'Import'],
    use: [
      '导入回测数据、策略文件：拖入或点击选择，有大小与类型限制。',
      '报错怎么出现（#352）：超限提示用 FieldError 的 expand 撑开（0fr → 1fr，--dur-snappy），下面的文件列表平滑下移，不在一帧里被推开 12px 缝加一行字。',
    ],
    avoid: [
      '要显示上传进度或做真实上传，由调用方在 onFilesSelected 里做；要带进度、失败重试的多文件清单用 file-import（它给本件传 list={false}、只用 onFilesAdded 拿新加的文件）。',
      '只选一个文件且已有按钮的地方，用普通按钮加隐藏 input。',
    ],
    a11y: [
      '落点是 role=button，名字与说明在 labels.zone；Enter 或 Space 打开选择器；隐藏的 input 不进读屏树。',
      '超限提示是 role=alert，立即播报。',
    ],
  },
} satisfies DocPage
