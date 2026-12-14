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
} satisfies DocPage
