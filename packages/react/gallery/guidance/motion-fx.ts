// SPDX-License-Identifier: MIT
// 动效组里「过场、背景、特效、媒体」的「怎么用 / 无障碍」；aliases 里写 SmoothUI 原件名，方便从原件名搜到。
import type { GuidanceMap } from './types'

const motionFx: GuidanceMap = {
  'shader-reveal': {
    aliases: [
      'shader-reveal-transition',
      'shader-reveal-noise-transition',
      'shader-reveal-zoom-transition',
      'shader-reveal-circle-transition',
      'shader-reveal-wipe-transition',
      'shader-reveal-luma-transition',
      'shader-reveal-planetary-transition',
      'shader-reveal-stripes-transition',
      'shader-reveal-push-transition',
      'Page transition',
      'View transition',
    ],
    use: [
      '整块视图换内容（持仓、订单、成交）时盖一下，让人看出「换了」。',
      '要某个原件的样子，给 variant 填它的名字；八种共用一个引擎。',
      '颜色默认取强调橙、蓝、琥珀、绿，换主题自动跟；要自己的色，传 colors。',
    ],
    avoid: [
      '表格行与价格的刷新不用它（用 LiveFlash 与 ReadoutFlash）。',
      '一屏不要放多个过场件：每个占一个 WebGL 上下文。',
    ],
    a11y: [
      '画布是 aria-hidden，不抢焦点，不挡指针。',
      '过半时才换内容：读屏用户拿到的是换好后的内容，不会读到旧的。',
      '没有跟随系统的「减少动态效果」（产品底线）；WebGL 不可用时退回淡入淡出。',
    ],
  },
  'sdf-blob-transition': {
    aliases: [
      'sdf-blob-transition',
      'sdf-circle-transition',
      'warped-circle-transition',
      'organic-merge-transition',
      'radial-circles-transition',
    ],
    use: [
      '首页、引导页的整页切换：形状从中间长开。',
      '五种形状（circle、warped、merge、radial、final）对应原件的五个名字。',
    ],
    avoid: ['盘中视图切换用更克制的 ShaderReveal 的 wipe。'],
    a11y: ['画布 aria-hidden，不挡指针。', '过半换内容，读屏拿到的是新内容。'],
  },
  'aperture-blur-transition': {
    aliases: ['aperture-blur-transition'],
    use: ['对话框式的整块内容换页：最短的一个，0.76 秒。'],
    avoid: ['不要在行情区用。'],
    a11y: ['画布 aria-hidden，不挡指针。', '过半换内容。'],
  },
  'signal-motion': {
    aliases: ['signal-motion', 'Cuvii', 'FUI'],
    use: [
      '适合首次连接或模块就绪时的短暂提示。通过 React key 重播。',
      '源码取自 Cuvii LABS Motion（https://labs.cuvii.dev/volume/motion），原设计为 Jerry Liu 的 FUI Field Guide。',
    ],
    avoid: ['部分效果含闪烁，只在低频场景单次播放。'],
    a11y: ['装饰层不读屏，状态另用文字表达。减少动效时只显示末帧。'],
  },
  'chroma-blur-transition': {
    aliases: ['chroma-blur-transition'],
    use: ['整页或整块视图的切换：更柔更慢，1 秒出头。'],
    avoid: ['不要在行情区用。'],
    a11y: ['画布 aria-hidden，不挡指针。', '过半换内容。'],
  },
  'aurora-curtain': {
    aliases: ['aurora-curtain', 'Aurora background', 'Northern lights'],
    use: [
      '工作台的空状态、登录页、加载页的底：给空白一点氛围。',
      '内容放 children，永远在光带上面；对比不够就给内容加底色。',
      '颜色默认取绿、蓝、强调色；换主题自动跟。',
    ],
    avoid: ['不要拿它承载数据或状态（状态用 Led、Badge）。', '一屏不要放多个。'],
    a11y: [
      '整层 aria-hidden，不进读屏。',
      '屏外与标签页隐藏时停；paused 让它停在当前帧。',
      '没有跟随系统的「减少动态效果」（产品底线）。',
    ],
  },
  'gravity-stars': {
    aliases: ['gravity-stars', 'Starfield', 'Particle background'],
    use: ['文档站首页、未连接的占位页的底。', '指针即引力井：不需要额外控件。'],
    avoid: ['不要放进行情区：连线会被读成关联。', 'count 别开太高再放多个。'],
    a11y: ['整层 aria-hidden。', '屏外与标签页隐藏时停；paused 定格。', '没有精细指针（触屏）时只有漂移，没有引力。'],
  },
  'liquid-metal': {
    aliases: ['liquid-metal', 'Chrome text', 'Metallic surface'],
    use: ['会员、高级功能的徽标与标题：maskText 把材质裁进字形。', '四种材质：chrome、gold、mercury、oil。'],
    avoid: ['maskText 的字不当唯一信息：字形里是渐变，对比不稳。', '行情区不用。'],
    a11y: ['画布层 aria-hidden；maskText 时字仍是真文字，读屏照读。', '屏外停；paused 定格。'],
  },
  orb: {
    aliases: ['orb', 'Gradient orb', 'AI orb', 'Shader orb'],
    use: ['AI 思考中、连接中的占位：配一行文字说明状态。', '要听与想的状态（待命、聆听、思考）用 MatrixOrb。'],
    avoid: ['不要拿颜色表达数据。'],
    a11y: ['画布 aria-hidden：状态必须用文字另外说。', '约 60 帧封顶，离开屏幕就停。'],
  },
  'pixel-flow-field': {
    aliases: ['pixel-flow-field', 'Pixel text', 'Dot matrix background'],
    use: [
      '连接中、加载中的占位页：一个词（text）或一张图（src）化成会流动的像素。',
      '点「重播」同款的 scatter 加一，字炸开再聚拢。',
    ],
    avoid: ['不要用它显示要读的字：画布里的字读不到也复制不了。'],
    a11y: ['整层 aria-hidden：词本身要在页面上另有真文字。', '屏外停；paused 定格。'],
  },
  'border-beam': {
    aliases: ['border-beam', 'Magic border', 'Animated border', 'Shine border'],
    use: [
      '「等你处理」的卡片：AI 建议待审批、风控告警未确认；处理完设 active=false。',
      '圆角要跟卡片一致：radius 传像素，或 squircle。',
    ],
    avoid: ['不要同时让多张卡在跑。', '不要用它代替状态文字。'],
    a11y: ['SVG aria-hidden，不挡指针；光束不传达信息，信息要写在内容里。'],
  },
  'contour-field': {
    aliases: ['contour-field', 'Topographic background', 'Contour lines', 'Isolines'],
    use: [
      '标题卡、空状态、封面的底：9 条等级、特征尺寸 0.4 短边、域扭曲 0.35、采样 4px（texture.ef-contour-field 的默认）。',
      '线宽 1px（原片 2px@1080 短边），方格格距 0.29 短边、1px；强调色只给一条等级（accentLevel）。',
      '漂移默认每秒 1/40 个等级间距（CONTOUR_DRIFT_PER_SECOND）；speed 是倍数，0 不动。',
      '换种子换地形；要固定画面就固定 seed，同种子同尺寸逐像素同一张。',
    ],
    avoid: ['线的疏密不表示任何数据。', '一屏不要放多个在跑的：每帧要重切 9 条等级。'],
    a11y: ['画布 aria-hidden；减少动态效果时只画相位 0 的一帧；paused 定格；屏外与标签页隐藏时停。'],
  },
  'wind-field': {
    aliases: ['wind-field', 'Grass field', 'Rotor downwash', 'Wind vortex', '风场', '草地'],
    use: [
      '封面、空状态、加载页的底：默认底风 26px/s，旋翼间距 120px、环量 220px/s、核半径 46px（飞高时到 1.5 倍）、下洗外流 80px/s。',
      '一个周期 16 秒：0–1 秒原地起转（转速 0→1）、1–2.2 秒爬升、2.2–11.6 秒横向 8 字（中段舱前倾到 0.85）、12.2–14.6 秒悬停拆层、14.8–16 秒降落停转；打到地面的下洗 = 转速 ×（1 − 0.35 × 高度）×（1 − 0.4 × 前倾）。',
      '水波只在涡旋到了水上才起：涡心离河道中线不超过半宽为满，往外一个核半径内降到 0。',
      'onFrame 每帧回传飞行状态与旋翼间距，叠加层（如演示里的旋翼机）在里面同步画：旋翼毂正在两个风眼上方。',
      '花：flowers 是带花的草的比例（默认 0.04），只在传了第四个颜色时画。',
      '草长 12px（远处按纵深缩到 75%），朝向偏右 0.18 rad、散布 ±0.35 rad；根宽 1.4px，梢收到 25%；颜色从根色（--k-chart-grid-borderColor）到梢色（--k-content-tertiary-foreground）按 s 插值。',
      '水波：波长 14px、外扩 28px/s、振幅按 e^(-r/50) 衰减；28 × 16 是 14 的整数倍，所以水波也 16 秒回到起点。',
      '要固定画面用 still={ time }；截图与测试都用它。',
    ],
    avoid: ['草的朝向、疏密不表示任何数据。', '一屏不要放多个在跑的；密度 30（约 9 万根）只放一个。'],
    a11y: ['画布 aria-hidden；减少动态效果画 t = 0 的一帧；paused 定格；屏外与标签页隐藏时停。'],
  },
  'slice-stack': {
    aliases: ['slice-stack', 'Sprite stacking', 'Voxel slices', 'Exploded view', '切片叠层', '拆层'],
    use: [
      '合拢间距默认等于 scale（演示的旋翼机用 0.9 × scale），拆满时每层再拉开 explodeGap（默认 4 × scale）。',
      '每层明暗从最下 0.62 线性到最上 1；影子是所有层的剪影，落在落点、不随 lift 抬高，透明度由调用方给。',
      '要跟别的动效同步，在对方的帧回调里调 drawSliceStack；挂件（桨叶、灯）按 sliceToScreen(局部格, 层, 姿态, 落点) 算位置。',
    ],
    avoid: ['不要用它表示数据。', '不要开平滑缩放：像素风就是硬边。'],
    a11y: ['装饰时 aria-hidden；传 label 时是 role=img。'],
  },
  'chart-ground': {
    aliases: ['chart-ground', 'Perspective grid', 'Synthwave grid', 'Graph paper'],
    use: [
      '主格 0.29 短边（原片量出）、4 个次格；每个次格一根 2.5px 刻度，主格交点 4px 半长十字（原片 9px@1080）。',
      '透视：tilt 是倾角，fov 是短边上的视角，焦距 f = 短边/2 ÷ tan(fov/2)，灭点在中心上方 f·cot(tilt)；fov 0 是正交，线保持平行。',
      '地平线下 0.35 高度内由透明渐到不透明，远处的密线不出摩尔纹。',
      '漂移默认每秒 1/20 个主格距（GROUND_DRIFT_PER_SECOND），按主格距回绕，循环无缝。',
    ],
    avoid: ['它没有刻度值，不当坐标轴用。', 'tilt 80 配大 fov 时地平线贴近中心，画面大半是密线。'],
    a11y: ['画布 aria-hidden；减少动态效果停在平移 0；paused 定格；屏外停。'],
  },
  'segment-counter': {
    aliases: ['segment-counter', 'Seven segment', 'Fourteen segment', 'LED digits', 'Split-flap counter'],
    use: [
      '计数、计时、短代号：七段画数字、- _ : .；十四段再加 A–Z 与 + / *。',
      '七段字宽 0.63、段厚 0.2、前倾 tan 10° = 0.176、缝 0.025、字距 0.04（type.ef-segment-counter）；没亮的段透明度 0.08。',
      '变值只切差异段：8→9 只灭 e 一段。cut 同一帧切完；sequential 第 i 个差异段晚 i × --stagger（30ms）。',
      '百叶 slats 13 条、每条挡 0.35，是终末地计数器的样子；默认不加。',
    ],
    avoid: ['不做连续插值的滚动数字：要滚动用 RollingText。', '每秒变几次的值用 cut，不用 sequential。'],
    a11y: [
      '读屏读 sr-only 里的真实文字；live="polite" 时变值会播报，默认不播。',
      '段是 aria-hidden 的 svg；颜色是 currentColor，跟字色走。',
      '减少动态效果时 --stagger 为 0，sequential 也同一帧切完。',
    ],
  },
  'geometric-title': {
    aliases: ['geometric-title', 'Industrial lettering', 'Stencil title', 'Kinetic title'],
    use: [
      '封面、章节页的一到三个词：笔画 0.2 字高、字距 0、对角切角 0.1；stencil 0.06 出模板字断口。',
      'reveal="stroke" 一笔一笔切入，"char" 一个字一个字；第 i 个单位晚 i × --stagger（30ms），40 笔约 1.2 秒。',
      '字形引擎与 Lettering 同一个（design-pipeline 的 lettering.cjs 移植），字形只有拉丁大写、数字与常用符号。',
    ],
    avoid: ['汉字标题用正文字体：画不出的字符整串回退成普通文字。', '长串用 reveal="none"。'],
    a11y: ['svg 是 role=img、aria-label=原文；减少动态效果时整串一帧出现。'],
  },
  'slash-wipe': {
    aliases: ['slash-wipe', 'Diagonal wipe', 'Stripe transition', 'Slash transition'],
    use: [
      '整块内容换页：6 条 45° 斜带（x + y = c，正好是 // 的角度）错峰盖满，换内容，再朝同一方向让开。',
      '每段时长 --dur-gentle（约 0.5 秒），曲线是 hover 的先快后缓（单调、不过冲）；相邻带起步错开单条时长的 0.35（SLASH_LAG）。',
      '颜色默认 --accent；bands 1–24，direction right 从左上到右下，left 反过来。',
    ],
    avoid: ['小块、频繁切换的内容不用：一次要两段 --dur-gentle。'],
    a11y: ['斜带 aria-hidden、不挡指针；减少动态效果或标签页隐藏时直接换内容。', '换内容后焦点不动，调用方按需移焦。'],
  },
  'cursor-image-trail': {
    aliases: ['cursor-image-trail', 'Image trail', 'Mouse trail'],
    use: ['首页、作品集式的页面：指针经过留一串图。'],
    avoid: ['不要放进有操作的区域。', '不进盯盘界面。'],
    a11y: ['图层 aria-hidden，不挡指针；只在有精细指针的设备上启用。', '每张图的 alt 仍必填（类型要求）。'],
  },
  'drawing-cursor': {
    aliases: ['drawing-cursor', 'Cursor drawing', 'Scribble'],
    use: ['在图表截图上圈一下给同事看：decay=0 时笔迹留着，ref.clear() 清掉。', 'ref.toDataURL() 取走画布。'],
    avoid: ['不是正式的绘图工具：没有撤销与图层。', '不要盖在可点击的图表上。'],
    a11y: ['画布 aria-hidden，不挡指针；只在有精细指针的设备上启用，触屏与键盘没有对应操作。'],
  },
  'emboss-surface': {
    aliases: ['emboss-surface', 'Neumorphism', 'Letterpress', 'Deboss'],
    use: ['会员徽章、奖牌卡的面：压凸、压凹、石膏、金属压印四种。', 'interactive 让光源跟指针转。'],
    avoid: ['盘面上的控件用扁平的 token，不要浮雕。'],
    a11y: ['浮雕只是阴影，文字对比仍按文字色与底色算；石膏的 SVG 滤镜 aria-hidden。'],
  },
  'holographic-foil': {
    aliases: ['holographic-foil', 'Holo card', 'Foil card', 'Shiny card'],
    use: ['年度最佳策略、里程碑这类奖牌卡。', '四种箔：prism、aurora、gold、oil；颜色全由 token 混出，跟主题走。'],
    avoid: ['卡里的小字要有底色，箔会从下面透出来。', '列表里不要放几十张。'],
    a11y: [
      '箔层与柔光 aria-hidden；卡内容是普通 DOM，读屏照读。',
      'orientationLabel（授权按钮的文字）由调用方传，不传就没有按钮。',
    ],
  },
  'magnetic-field': {
    aliases: ['magnetic-field', 'Magnetic effect', 'Gravity tags'],
    use: [
      '首页的板块标签云：指针靠近时被吸、被推或绕着转。',
      '三种：attract、repel、orbit。',
      '传 items 时由组件排版：横排换行、间距 12px（gap-3），className 可改；传 children 时排版归调用方。',
    ],
    avoid: ['不要用在按钮、输入框上：它们会跑开，点不到。'],
    a11y: ['只在有精细指针的设备上启用；元素本身仍是普通 DOM，键盘与读屏照常。'],
  },
  'parallax-layers': {
    aliases: ['parallax-layers', 'Parallax', 'Scroll parallax'],
    use: ['首页头图、章节引子：多层按深度随滚动错位。', 'container 指向滚动容器时跟它滚。'],
    avoid: ['不要把要读的正文放进最前面的层。', '数据、表格不放进去。'],
    a11y: ['层的内容是普通 DOM，读屏照读；装饰层请自己带 aria-hidden。'],
  },
  'progressive-blur': {
    aliases: ['progressive-blur', 'Gradient blur', 'Edge blur', 'Scroll fade'],
    use: ['滚动列表的边缘渐渐虚掉，提示「下面还有」：新闻流、日志、侧栏。'],
    avoid: ['不要盖在需要点击的内容上：它不挡指针。', '表格里要读的行不要被它盖住。'],
    a11y: ['模糊层 aria-hidden，不挡指针；children 若有会保持可交互、可读。'],
  },
  'scroll-image-reveal': {
    aliases: ['scroll-image-reveal', 'Image reveal', 'Scroll mask'],
    use: ['首页、策略介绍页的配图：擦除、帘子、圆形、百叶、缩放。', 'once 让图揭开后不再合上。'],
    avoid: ['盘中界面的图表不用它。'],
    a11y: ['alt 必填：图是内容，不是装饰。'],
  },
  'svg-clip-mask': {
    aliases: ['svg-clip-mask', 'Clip path morph', 'Blob mask'],
    use: [
      '头像、封面图的异形裁切：blob、拱、菱形、波浪，或自己的路径（0 到 1 的坐标）。',
      '变形用的路径要有相同的命令结构。',
      '外框要给定宽高（className 或父级）：路径按外框算，外框被 flex 或块级撑宽时形状跟着拉宽、内容只露出一截；要铺满（如横幅波浪）就让外框铺满。',
    ],
    avoid: ['数据图表不裁。', '被裁掉的角上别放可点的东西。'],
    a11y: ['裁切只是视觉，children 是普通 DOM；被裁掉的部分看不到也点不到。'],
  },
  'svg-draw-on-scroll': {
    aliases: ['svg-draw-on-scroll', 'Draw on scroll', 'Path animation'],
    use: [
      '策略复盘页的权益曲线入场、引导页的路线图。',
      'marker 挂在笔尖：位置由路径几何算出，不依赖 CSS offset-path。',
    ],
    avoid: ['要读数的曲线用 EquityCurve：画到一半的曲线没有刻度。'],
    a11y: ['SVG aria-hidden：曲线表达的内容要另外写成文字。'],
  },
  'ascii-render': {
    aliases: ['ascii-render', 'ASCII art', 'Text image'],
    use: ['首页的氛围图、加载页的占位：把图或视频化成字符。', 'color=source 时字符带原图的色。'],
    avoid: ['不要拿它显示要读的图表。', 'columns 不超过 240。'],
    a11y: ['字符层 aria-hidden，alt 另放在 sr-only 里；读屏读 alt。', '屏外与 paused 时视频暂停。'],
  },
  'dither-image': {
    aliases: ['dither-image', 'Halftone', 'Dithering', 'Pixel image'],
    use: ['首页、文档的像素风配图：Bayer、Atkinson、Floyd-Steinberg、阈值四种。', 'progressive 让图滚进视口时擦出。'],
    avoid: ['不要拿它显示图表：量化后读不出数。'],
    a11y: ['原图的 alt 必填，抖动层 aria-hidden。'],
  },
  'pixel-brush-canvas': {
    aliases: ['pixel-brush-canvas', 'Pixel editor', 'Sprite editor'],
    use: [
      '给头像、策略图标画像素风小图：onChange 拿到像素缓冲，ref.toDataURL() 导出 PNG。',
      '读屏名、工具名、播报全走 labels，调用方传。',
    ],
    avoid: ['不是通用绘图工具：一层、最多九色、没有缩放。'],
    a11y: [
      '网格是 role=application，可聚焦；方向键移动，空格落笔，B、E、G 切笔，Ctrl 或 Cmd 加 Z 撤销。',
      '光标移动与落笔时 aria-live 播报当前格（labels.cell）。',
      '色板与工具是带 aria-pressed 的按钮。',
    ],
  },
}

export default motionFx
