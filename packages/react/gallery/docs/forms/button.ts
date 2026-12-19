// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 10,
  id: 'button',
  group: 'forms',
  cardHeight: 350,
  title: 'Button 按钮',
  summary:
    '30 高的默认按钮，六种变体与三种尺寸；悬停提亮、按下下沉 2px 且顶边高光消失（松开 snappy 回弹，共用 theme/press.css），禁用降到 45% 不透明度。颜色只读 actionable（bold = primary、subtle = icon、negative = danger）、content、separable、focused 这几类 characteristic，高度与内距读密度（data-density 的 size-base、size-row、spacing-*）；「主题 × 密度」那三行在 high、medium、low 下各摆一遍。',
  exports: ['Button', 'buttonVariants'],
  propParts: [
    {
      part: 'Button',
      note: '其余属性透传给原生 button；type 默认 button，放进表单不会误提交。pending：动作进行中，满 300ms 才在原地出转圈（出了至少留 500ms），字与宽度不变，期间再按无效但仍可聚焦，aria-busy=true；spinIcon 配 pending，按钮自己的图标就是动作（刷新、同步）时转它自己，至少一整圈、停在整圈上。',
    },
    { part: 'buttonVariants', note: '返回类名的函数，给不是 button 的元素画成按钮（包着文件输入的 label 之类）。' },
  ],
  states: [
    '默认：4% 白底 8% 白边，悬停提亮，按下下沉 2px、顶边 1px 高光消失（--press-sink、--shadow-press-highlight），松开走 snappy 回弹；ghost 只沉不画高光，icon 与 link 不沉。',
    '尺寸：md（默认，30 高）、sm（26 高、圆角 8、字 11 粗 600）、icon（28 见方，只放图标）；旧名 size="default" 等于 md。',
    '禁用：45% 不透明度，不响应指针。',
    '进行中（pending）：满 300ms 才出一个小环（有字的按钮画在左内边距里，图标按钮里换掉原图标），出了至少留 500ms；字与宽度不变，不灰，aria-busy，再按无效但键盘与读屏仍能到；300ms 内结束的不出转圈。',
    '焦点：键盘 Tab 到时画 focus-ring 的外框。',
    'effect（改自 SmoothUI，MIT）：magnetic 指针靠近时按钮朝它偏、离开弹回；dot-morph 前面一颗点悬停时拉成竖条；clip-corners 四个角切掉、悬停时切口变大。三种只在有精确指针的设备上动。',
  ],
  donts: [
    '不要在一个区域放两个主要按钮。',
    '图标按钮必须带 aria-label。',
    '不要用颜色以外没有字的危险按钮。',
    'effect 一个界面里最多给一两个主操作用，不要成排；dot-morph 不能与 asChild 同用。',
    '不要在按钮转圈的同时再盖整页遮罩或顶部进度条：一次等待只留一个指示。',
  ],
  composition: 'Button',
  keys: [
    ['Tab', '聚焦，焦点环 2px'],
    ['Enter / Space', '触发点击'],
  ],
  guidance: {
    aliases: ['Action', '操作按钮', 'Button (Salt / MUI)'],
    use: [
      '下单面板、对话框底部的确认与取消。',
      '工具条上带图标的单点操作（icon 变体）。',
      '表单提交，一个区域只放一个主按钮。',
      '尺寸只有 sm（26 高）与 md（30 高，默认）；size="icon" 是 28 的正方形，给只有图标的按钮。旧名 size="default" 等于 md，留一个版本（G1，2026-11-18）。',
      '颜色只读 characteristics（--k-actionable-*），是所有件迁移 token 的模板。',
      '按钮等一次请求（约 0.3 到 3 秒）用 pending：在按钮原地说，字与宽度不变；pending 满 300ms 才出转圈、出了至少留 500ms（useDelayedFlag，数值在 lib/delayed-flag.ts：PENDING_DELAY_MS、PENDING_MIN_MS），300ms 内结束的不出；不灰整页，不再叠别的加载指示。出处：kubai Vibe Design Tips 017。',
      '按钮自己的图标就是动作（刷新、同步）：加 spinIcon，按下立刻转那颗图标（不等 300ms、不另出转圈），至少转一整圈（640ms），停在整圈上。',
      '进行中的结果由调用方说：成功、失败用 toast 或行内状态（Button 不管），失败要用户处理的事留在原处并给重试。',
      'dot-morph 的点宽高固定 8 × 8，悬停只动 scaleY 到 2（--dur-snappy），按钮宽度与字的位置不变。',
    ],
    avoid: ['不可撤销的动作（全平、全撤）改用 HoldToConfirm。', '只在两三个选项里切换，用 ToggleGroup。'],
    a11y: [
      '原生 button，读屏名取按钮文字；纯图标按钮必须传 aria-label。',
      '禁用走 disabled 属性，读屏读作「不可用」，同时降到 45% 不透明度。',
      '进行中（pending）：aria-busy=true，再按无效（aria-disabled 加吞掉点击，Enter 与空格也一样），不用 disabled 属性，所以键盘与读屏仍能到按钮、焦点不丢；不降不透明度；完成或失败由调用方经 toast 或行内状态播报。asChild 时没有转圈，只有 aria 与吞掉传给 Button 的 onClick。',
      '键盘聚焦画 focus-ring 外框，鼠标点击不画。',
    ],
  },
} satisfies DocPage
