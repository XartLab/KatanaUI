// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 960,
  id: 'code-block',
  group: 'readouts',
  cardHeight: 565,
  title: 'CodeBlock 代码块',
  summary:
    '带文件名头、行号、一键复制的代码块；配色由一个强调色混出来（关键字取强调色，字符串、数字、函数是它与正文色的不同比例，注释灰），两个主题自动跟着换。词法切分是自己写的，不加依赖。学自 rare-ui。',
  exports: ['CodeBlock'],
  propParts: [
    {
      part: 'CodeBlock',
      note: '认得 ts / tsx / js / json / py / sh / css；别的语言当纯文本。开头的空行与结尾的空白会去掉。',
    },
  ],
  states: [
    '带文件名头、行号、复制钮；复制后钮变对勾、读屏名换成 labels.copied，1.8 秒复原。',
    '可高亮指定的行（强调色 12% 的底）。',
    '没有头：复制钮浮在右上角。',
  ],
  donts: [
    '复制钮的文案由调用方传（labels.copy、labels.copied；旧的 copyLabel / copiedLabel 留一个版本）。',
    '注释不要用 ink-4：深底上不到 3:1，注释色是 ink-3 斜体。',
    '不要拿它执行或渲染代码：代码只当文字画。',
  ],
  composition:
    'CodeBlock\n  div（头：名字 + 复制钮）\n  div role=region（滚动区，可聚焦）\n    pre > 每行一个 div（行号 + token）',
  keys: [
    ['Tab', '复制钮、再到滚动区'],
    ['方向键', '滚动区聚焦时滚动'],
    ['Enter / Space', '复制'],
  ],
  guidance: {
    aliases: ['Code snippet', 'Syntax highlighter', 'Pre', 'Code viewer'],
    use: ['展示一段要复制的代码或配置。', '带文件名和行号的示例。'],
    avoid: ['看结构化数据用 json-viewer。', '行内一个词的代码用普通文字。'],
    a11y: [
      '滚动区是 role=region 且可聚焦，键盘能滚动。',
      '行号对读屏隐藏，不会混进代码。',
      '复制钮的读屏名由调用方传（labels.copy），复制后换成 labels.copied。',
    ],
  },
} satisfies DocPage
