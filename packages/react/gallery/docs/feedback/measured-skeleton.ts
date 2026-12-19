// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 360,
  id: 'measured-skeleton',
  group: 'feedback',
  cardHeight: 340,
  title: 'MeasuredSkeleton 量出来的骨架',
  summary:
    '卡片、文章这类形状复杂的加载占位：用真组件加示例数据在不可见层排一次版，量出每行文字、每张图、每个控件的位置再画骨架，内容到了位置不动。外观与 Skeleton 同色、不闪不脉冲。',
  exports: ['MeasuredSkeleton'],
  propParts: [
    {
      part: 'MeasuredSkeleton',
      note: '包 skullet（MIT，锁精确版本）的 Skeleton，件里不直接引第三方；label 必填，读屏读 role=status。',
    },
  ],
  states: [
    '加载中：不到 500ms 不露骨架条（不可见层照样占位），超过了才出，快的请求不闪；出了至少留 minShown（默认 500ms），数据早到也等满再揭示。',
    '骨架：每行文字一条 line-200 的圆角条，图片、按钮、标签各一块，圆角跟随内容；不闪、不脉冲。',
    '数据到了：真内容淡入到骨架的位置，onReveal 调一次；给了 id 的下次进来第一帧就是上次的形状。',
  ],
  donts: [
    '示例数据的文字行数、有没有图要和真的一样，否则内容到了会跳。',
    '表格与图表不用它：表格用按行高的 Skeleton，图表自己画占位。',
    '图片要给宽高或 aspect-ratio，否则加载完才有大小，会跳一次。',
  ],
  composition: 'MeasuredSkeleton\n  span role=status（读屏名）\n  skullet Skeleton（不可见层 + 骨架条）',
  keys: [],
  guidance: {
    aliases: ['Skeleton screen', 'Content placeholder', 'Skullet', 'Shimmer'],
    use: [
      '卡片、文章、建议队列这类形状复杂的加载占位，内容到了位置不动。',
      '示例数据排出的版面要和真数据同样的行数与控件。',
      '前 500ms 整块不可见、只占位（连卡片的边框底色也不露），之后才出骨架条；快的请求不闪。骨架条出了至少留 minShown（默认 500ms），数据早到也等满再揭示（kubai Vibe Design Tips 017）。',
    ],
    avoid: ['表格用按行高的 skeleton，图表自己画占位。', '知道进度时用 progress。'],
    a11y: [
      '加载期间有一个 role=status 的读屏文字，名字由调用方传 label（必填）。',
      '骨架本身 aria-hidden 且 inert，加载的容器带 aria-busy。',
      '骨架不闪不脉冲，所以没有动效要另外照顾。',
    ],
  },
} satisfies DocPage
