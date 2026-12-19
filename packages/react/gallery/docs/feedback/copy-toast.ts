// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 550,
  id: 'copy-toast',
  group: 'feedback',
  cardHeight: 300,
  title: 'CopyToast 复制图与结果提示',
  summary:
    '图右上的相机钮把整张图拍成 PNG 写进剪贴板（ClipboardItem），剪贴板不支持或被拒就退回下载文件；结果（已复制 / 已改为下载 / 失败与原因）用一条 Toast 说。copyImage、copyText 不抛错，返回 CopyResult；提示的计时由 useCopyFeedback 管。',
  exports: ['CopyToast', 'useCopyFeedback', 'copyImage', 'copyText', 'canCopyImage', 'elementToPng'],
  propParts: [
    {
      part: 'CopyToast',
      note: 'toast 来自 useCopyFeedback；viewport=false 只画这一条（文档与截图）。文案全在 labels（CopyToastLabels）。',
    },
    {
      part: 'useCopyFeedback({ duration? })',
      note: '返回 { toast, report, dismiss, pause, resume }：report(结果或 Promise) 插一条新的（新 key，读屏会再读），默认 2400ms 后收；pause / resume 接到 CopyToast 的 onPause / onResume，指针或焦点在上面时不收。',
    },
    {
      part: 'copyImage(node, { filename?, background?, scale?, noDownload?, embedFonts? })',
      note: '拍 node（ChartActions 交来的是图的 figure）：逐元素抄计算样式、canvas 换成图片，放进 SVG foreignObject 画到 canvas 上，转 PNG；data-copy-image="skip" 的元素（工具条）不进图。默认倍数 devicePixelRatio（1–3），底色取最近一个不透明的祖先背景。图里用到的同源网页字体内嵌成 data URL（#87，embedFonts 默认 true），拍出来字形跟页面一致。',
    },
    {
      part: 'copyText(text) / canCopyImage() / elementToPng(node)',
      note: 'copyText 写文字（复制代码、直链）；canCopyImage 判剪贴板能不能写图（ClipboardItem、安全上下文、supports("image/png")）；elementToPng 只拍不写。',
    },
  ],
  states: [
    '已复制（copied）：ok 语气、勾，标题「已复制图片」或「已复制」。',
    '已改为下载（downloaded）：warn 语气、下载图标，说明写原因（不支持 / 被拒）。',
    '失败（failed）：danger 语气、警示图标；拍图失败（render）不会下载。',
  ],
  donts: [
    '不要在点击处理里先 await 别的再调 copyImage：浏览器会认为不是用户手势，剪贴板被拒。',
    '不要因为复制在进行就禁用相机钮：复制可以重来，禁用会丢焦点（modern-web-guidance copy-button）。',
    '不要在包里造直链：复制链接只给回调，地址由宿主给。',
  ],
  composition:
    'ChartActions\n  表格视图 · 导出 CSV · 复制图（相机） · 全屏\nCopyToast（ToastViewport）\n  Toast（tone 按结果）\n    ToastIcon · ToastTitle · ToastDescription · ToastClose',
  keys: [
    ['Tab', '走到相机钮'],
    ['Enter / Space', '复制图'],
  ],
  guidance: {
    aliases: ['Copy image', 'Snapshot', 'Copy to clipboard', 'Take a snapshot', '复制图', '截图'],
    use: [
      '图右上的相机钮：TradingView 截图（相机）菜单里「复制图片」同一件事；我们只给一个钮直接复制，不另起菜单，下载与直链由宿主另加。',
      '钮的位置固定：表格视图 · 导出 CSV · 复制图 · 全屏，24 × 24、图标 14px，跟另外三件同一套 .k-ck-action。',
      '图里只有图：ChartActions 一组带 data-copy-image="skip" 不进图（TradingView 的截图同样不带工具条）；标题、图例、刻度、来源行都进图。',
      '倍数取 devicePixelRatio（1–3），底色取最近一个不透明祖先的背景色（透明 PNG 贴进聊天会变黑底或白底）。',
      '剪贴板不支持（非 https、浏览器不认 image/png）或被拒：自动改成下载 <图名>.png，提示写「已改为下载」和原因；拍不出图才算失败。',
      '提示：一条 Toast，2400ms 后自己收，指针或焦点在上面时不收；再点一次是新的一条。语气 ok / warn / danger 对应已复制 / 已改为下载 / 失败。',
      '复制文字（代码、直链）用 copyText，提示同一条 CopyToast（copiedText）。',
      '接了相机钮的图（#87）：EquityCurve、QuantileLayers 与用 ChartViewProps 的几张（Ridgeline、FlowSankey、VintageSeries、UptimeBars、SymbolGalaxy、ConnectedScatter、SlopeChart、ParamScatter、MaeMfeScatter、UnderwaterChart、BrushChart）都收 onCopyImage，再给 actions 文案的 copyImage 就出钮；MarketHeatmap 的相机钮在工具条上、全屏钮前（照 TradingView 热力图的相机钮），它与全屏钮不进图。',
      '字体（#87）：图里用到的网页字体内嵌进图片（只嵌用到的族、unicode-range 碰到图里文字的那几片，取过的按地址缓存），拍出来跟页面一致；跨源样式表里的字体（读不到规则）与取失败的照旧退回系统字体。embedFonts: false 关掉。',
    ],
    avoid: [
      '要用户确认的结果（导出了什么文件）不要只靠这条提示，它会自己消失。',
      '跨源加载的字体（如 Google Fonts 的样式表）读不到规则，在图里会退回系统字体；要字形一致，字体随站点同源发布（本包的 fonts.css 就是），或宿主用服务端渲染。',
    ],
    a11y: [
      '相机钮是普通 button，读屏名与悬停提示是 labels.copyImage；复制时不禁用钮（禁用会丢焦点、挡住重试）。',
      '结果经 ToastViewport（aria-live=polite）读出，下载与失败两条自带 role=alert；每次是新插入的节点，同一句也会再读（modern-web-guidance copy-button）。',
      '语气不只靠颜色：标题就是结果，原因写在说明里。',
    ],
  },
} satisfies DocPage
