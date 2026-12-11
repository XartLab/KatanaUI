// SPDX-License-Identifier: MIT
// #387 第二批 fx（B）的六页页数据；合并时接进 registry.ts 的 PAGES（动效组，放在 #384 那五页后面）。
import type { DocPage } from './registry.ts'

export const FX2B_PAGES: readonly DocPage[] = [
  {
    id: 'message-bubble',
    group: 'motion',
    cardHeight: 220,
    title: 'MessageBubble 消息气泡',
    summary:
      '对话气泡：圆角矩形加一条两段三次贝塞尔的尾巴，合成一条外轮廓，实色、玻璃（背景模糊 14px）、描边三种材质共用它。出现时从尾尖弹出——transform-origin 就在尾尖（盒外 7px、贴底），从 0.4 倍放大到原大（snappy 令牌曲线），不透明度先到（hover）；同一组里第 i 条晚 i 个 --stagger，写成动效描述经驱动层放，可定格、可审核。连续消息（first / middle / last）尾巴一侧挨着的圆角从 16 收到 4，只有最后一条带尾巴。',
    exports: ['MessageBubble'],
    propParts: [
      {
        part: 'MessageBubble',
        note: '其余属性透传给根 div。轮廓按实际尺寸量（ResizeObserver），没量到前退回 border-radius。',
      },
    ],
    states: [
      '弹出（data-appear）：挂上时播一次，换 key 重播；still 给定一帧（0–1）不播。',
      '分组：first 下角小、middle 上下角小、last 上角小且带尾巴、single 四角都是 16 且带尾巴；tail=false 不画尾巴。',
      '材质：solid 对方用 container-primary、自己用 actionable-bold；glass 半透明加模糊；outline 只描 1px 线（自己那侧是 --accent）。',
      '减少动态效果：直接出现，不弹。',
    ],
    donts: [
      '不要把很长的段落塞进一个气泡：最宽 36ch，长内容用卡片。',
      '玻璃材质不要放在纯色底上：看不出模糊，用实色。',
    ],
    composition:
      'MessageBubble\n  div.k-bubble-fill（aria-hidden，clip-path 轮廓）\n  svg.k-bubble-line（aria-hidden，玻璃与描边）\n  div.k-bubble-body（children）',
    keys: [],
  },
  {
    id: 'tactile-press',
    group: 'motion',
    cardHeight: 200,
    title: 'TactilePress 拟物按压',
    summary:
      '给任意可点元素（Button、图标按钮、卡片）套一块有高度的壳。光从固定方位来（light，顺时针从正上量，默认 330° 左上），影子朝反方向投，偏移 = 高度 × 影子方向；按下时高度降下来，壳子朝影子方向挪「静止高度 − 按下高度」，影子在桌面上的落点不动。raised 软投影（5 → 1px）、keycap 硬边侧壁（5 → 1px）、soft 拟物软 UI（4 → 0，按下变 2px 内凹）。指针与 Enter / 空格都算按下；过渡走 --press-* 令牌。',
    exports: ['TactilePress'],
    propParts: [{ part: 'TactilePress', note: '外壳是 span，不抢焦点；按键事件从里面的可点元素冒上来。' }],
    states: [
      '静止：影子在 light 的反方向，偏移等于静止高度。',
      '按下（data-pressed）：位移 = 高度差，影子换成按下的那组，按下 --press-dur、松开 --press-release-*（snappy 回弹）。',
      '禁用（里面的元素 disabled 或 aria-disabled）：不沉。',
      '减少动态效果：位移乘 --k-motion 归零，只换影子。',
    ],
    donts: [
      '不要套在下单确认这类结果按钮上：按下没有重量反馈是故意的（press.css）。',
      '一屏里光照方向保持一致：不要每个按钮一个 light。',
    ],
    composition: 'TactilePress\n  span.k-tactile（box-shadow、translate）\n    children',
    keys: [
      ['Enter', '按下壳子（松开时弹回）'],
      ['Space', '按下壳子（松开时弹回）'],
    ],
  },
  {
    id: 'card-exit',
    group: 'motion',
    cardHeight: 280,
    title: 'CardExit 卡片离场',
    summary:
      '一列带 key 的卡：从 children 里拿掉一张，它先离场，再把自己的高度连同下方间距收到 0，下面的邻居补上来。四种离场：shrink 缩到 0.86 淡出、slide 右滑 0.6 卡宽淡出、collapse 直接折叠高度（内容上提 4px 淡出）、shatter 卡面换成 8px 点距的点阵向外飞散。卡面离场 --dur-exit，收高照「状态切换」的展开样板先量当前高度再收（--dur-exit / --ease-exit），碎点 --dur-gentle。离场全程总高度 = 原高 − p ×（卡高 + 间距），收完等于去掉那张的列表。',
    exports: ['CardExit'],
    propParts: [{ part: 'CardExit', note: 'children 要带 key；离场中的卡 inert，不再响应点击。' }],
    states: [
      '离场（data-exiting）：卡面按 variant 走到终态。',
      '补位（data-collapsing）：高度从量到的 px 收到 0，margin-block-end 收掉一个 gap；折叠没有前一段，直接收。',
      '摘掉：到时候从 DOM 去掉并调 onExited(key)；同 key 再出现就是新卡。',
      '减少动态效果：直接摘掉，邻居一帧到位。',
    ],
    donts: [
      '不要用在每秒变化的列表上（行情、日志流）：离场要两段 --dur-exit。',
      '删除要能撤销时，配 Toast 的撤销，不要只靠动画让人看清删了什么。',
    ],
    composition:
      'CardExit（div.k-card-exit，flex 列）\n  div.k-card-exit-slot × 卡\n    div.k-card-exit-body（children 的一项）\n    div.k-card-exit-dots（aria-hidden，碎裂时）',
    keys: [],
  },
  {
    id: 'scroll-cards',
    group: 'motion',
    cardHeight: 300,
    title: 'ScrollCards 滚动卡片',
    summary:
      '滚动驱动的五种卡片交互：stack 堆叠（下面的每压一张缩 0.05、上提 10px）、fan 扇形展开（相邻 9°）、depth 景深推进（z 间距 260px，越远越糊，每段 4px）、carousel 竖滚横走、parallax 视差错层（第 i 层速度 1 + 0.4i）。滚动进度 P → transform 是纯函数；支持滚动时间线时采样成关键帧交给 ScrollTimeline（合成线程跑），不支持时用 IntersectionObserver 只在可见时听滚动。每张卡占 0.6 个框高的滚动距离。',
    exports: ['ScrollCards'],
    propParts: [{ part: 'ScrollCards', note: '容器是可聚焦的 region（label 必填），方向键与翻页键滚动。' }],
    states: [
      '滚动：卡随 P 走，P = 0 时第一张在位，P = 1 时最后一张在位（fan 是全部张开）。',
      'still：钉在给定进度，不跟滚动。',
      '减少动态效果：不做映射，卡按普通竖排列出来。',
    ],
    donts: ['不要把要读的长文放进卡里：卡在动，读不住。', '一页别放好几个同时滚：滚动区域套滚动区域，手势会被抢。'],
    composition:
      'ScrollCards（div[role=region]，自己滚）\n  div.k-scroll-cards-track（滚动长度）\n    div.k-scroll-cards-stage（吸顶舞台）\n      div.k-scroll-card × children',
    keys: [
      ['↑ / ↓', '滚动'],
      ['PageUp / PageDown', '翻一屏'],
    ],
  },
  {
    id: 'dot-reveal',
    group: 'motion',
    cardHeight: 240,
    title: 'DotReveal 点阵出图',
    summary:
      'AI 生图式的等待与出图：status 为 waiting 时，一片方点阵按从中心向外的余弦相位波明灭（每秒 0.8 圈、波长 9 格，不透明度 0.06–0.4）；变成 done 且图载好后，每格读出图的感知亮度（luma），阈值从 1.12 单调降到 −0.12，显影键越过阈值的点用图的颜色显影（软边 0.12）。默认 dark-first 从暗到亮（键 = 1 − 亮度，暗部先显、高光最后），bright-first 反过来；终点全部显影，再把原图 --dur-gentle 淡上来。显影时长 = --dur-enter × 1.5。格子用点阵场的 buildLattice。',
    exports: ['DotReveal'],
    propParts: [{ part: 'DotReveal', note: 'src 要同源或 data: 地址，才能读像素；读不了就跳过逐点、直接出图。' }],
    states: [
      '等待（aria-busy）：相位波循环；屏外与标签页隐藏时停。',
      '显影：阈值单调下降，显影的点数单调不减；order 定先暗后亮还是先亮后暗。',
      '完成（data-revealed）：原图盖上，调 onRevealed。',
      '减少动态效果：等待画 t = 0 的一帧，完成直接出图。',
    ],
    donts: ['不要拿它当进度条：波动不代表进度。', '点距别小于 4：点太密，等待时像噪声。'],
    composition: 'DotReveal（div[role=img]，aria-label=alt）\n  canvas（aria-hidden）\n  img（alt 空，原图）',
    keys: [],
  },
  {
    id: 'icon-motion-card',
    group: 'motion',
    cardHeight: 220,
    title: 'IconMotionCard 图标动效卡',
    summary:
      '一张可选的工具卡，图标由调用方给（任意描边 SVG）。挂上时、悬停或聚焦时图标描边绘入：每条几何的 stroke-dasharray = getTotalLength()，dashoffset 从长度降到 0，gentle 令牌曲线，第 i 条晚 0.25 段；写成动效描述经驱动层（GSAP）放，可定格、可审核。点一下切换选中（aria-pressed）：描边换 --accent、底换 selectable-selected、右上角出勾（--dur-hover 淡入、snappy 放大）。outline、solid、ghost 三种底；draw 选 mount / hover / both / none。按下走 k-press-flat。',
    exports: ['IconMotionCard'],
    propParts: [
      { part: 'IconMotionCard', note: '根是 button（type=button）；selected 受控，或 defaultSelected 不受控。' },
    ],
    states: [
      '绘入（data-draw=run）：先瞬间藏起再画，错峰 0.25 段。',
      '悬停：底提亮、边变 --line-200，draw 含 hover 时重画一遍。',
      '选中（aria-pressed=true）：--accent 边、图标变强调色、角标出现。',
      '减少动态效果：不绘入，图标直接画完。',
    ],
    donts: [
      '图标要是描边的：纯填充的图标没有描边可画，只会直接出现。',
      '不要一屏放几十张都在 hover 时重画：扫过去满屏在动。',
    ],
    composition:
      'IconMotionCard（button[aria-pressed]）\n  span.k-icon-card-icon（aria-hidden，icon）\n  span.k-icon-card-text\n    span.k-icon-card-label\n    span.k-icon-card-desc\n  svg.k-icon-card-check（aria-hidden）',
    keys: [
      ['Enter', '切换选中'],
      ['Space', '切换选中'],
    ],
  },
  {
    id: 'pixel-grow',
    group: 'motion',
    cardHeight: 240,
    title: 'PixelGrow 像素生长',
    summary:
      '一张字符画按算出来的顺序一格一格长出来：有色格当成 8 邻接的图，从种子格（from 指的那一边最靠外的格，默认底边）做广度优先，步数 = 到种子的最短格数，同一步从正上方顺时针排；不连通的块接着从离已长出部分最近的格长，步数接着数。第 i 格晚 i 个 --stagger × pace，从 0.6 倍弹到原大（--dur-snappy）。可选每格一声，五声音阶随步数升，默认关。灵感：Soumik 的 pixel daisy（designeer.xyz），原作手排编号，这里算出来。',
    exports: ['PixelGrow'],
    propParts: [
      { part: 'PixelGrow', note: 'palette 填颜色，建议用 token，比如 var(--accent)；字符画里的 . 和空格是空格子。' },
    ],
    states: [
      '生长：顺序单调，每格出场时旁边已有亮着的格（每块第一格除外）。',
      '长完：调 onGrown。',
      '定格（still）：只显示前 still 比例的格，不动。',
      '减少动态效果：令牌为 0，全部直接出现，不出声。',
    ],
    donts: ['不要用它显示数据：格子的先后只是生长顺序，不代表数值。', '格子别太多：一格一个元素，几百格以内。'],
    composition: 'PixelGrow（div[role=img]，aria-label=label）\n  span.k-pixel-grow-cell × 有色格（aria-hidden）',
    keys: [],
  },
]
