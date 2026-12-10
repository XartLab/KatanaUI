// SPDX-License-Identifier: MIT
// HUD 族（#376）的「怎么用 / 无障碍」。语法出处：XartLab/design-pipeline examples/arknights-endfield-ui-kit 的 GRAMMAR.md（MIT，同组织，2026-12-10 读）。
// 共同的数：数据字 ≥ 12px；关键读数比标签大两档；标题 ≤ 标签约 3 倍（HudTitle 28 / 12 = 2.3）；文字对比度 ≥ 4.5:1，tertiary（ink-400 那一级）不当字；
// 强调色只表选中 / 焦点；状态 = 灯 + 固定词。
import type { GuidanceMap } from './types'

const hud: GuidanceMap = {
  lettering: {
    aliases: ['Display lettering', 'Stencil type', 'Tactical lettering', '战术字', '工业字'],
    use: [
      '页名前缀 `//`、导航代号 K-03、模式标记 SIM、品牌字 KATANA 这类 2–12 个字符的装饰短串。',
      '字高 9–32px；HudTitle 的 `//` 是 9px，品牌字 24px。',
      '要窄体：glyphWidth 0.46、stroke 0.15、chamfer 0.12（套件页名用的那组）；要模板字：stencil 0.07。',
    ],
    avoid: [
      '中文、句子、读数都不用它：中文用正文字体，读数用 Lcd 或数字字体。',
      '可点的文字不用它：按钮与链接的字要能被选中、能缩放。',
    ],
    a11y: [
      '默认 role=img、aria-label 是原文，读屏读原文；纯装饰的给 decorative，对读屏隐藏。',
      '填色 currentColor：对比度跟随所在文字色，放在 secondary 以上的字色里（≥ 4.5:1）。',
      '回退成文字时（有画不出的字符）照样是可读的文字，并在控制台警告一次，提醒换成画得出的写法。',
    ],
  },
  'hud-title': {
    aliases: ['Page title', 'Page header', 'Title block', '页头', '标题块'],
    use: [
      '「终末地左线终端」布局的每页页头：左边 SideNav rail，右上角放它，左导航与右对齐标题成对角平衡。',
      'page 写所在模块与页名（「自动化运行 · 一屏总览」），title 写页名本身（「运行中心」）。',
      'meta 依次放连接灯 + 词、时钟（等宽数字）、模式 Tag（SIM / LIVE），间距 16px，放不下换行仍靠右。',
    ],
    avoid: ['面板里的小标题用 Panel 的标题或 Toolbar，不用它。', '不需要右对齐的普通页面用常规的 h1。'],
    a11y: [
      '标题是真的 h1（as 可换 h2 / h3），读屏名就是 title；[ ] 两个括号 aria-hidden，不读。',
      '`//` 是装饰 svg（aria-hidden）；页名是普通段落文字。',
      '页名、括号、meta 用 secondary 字色（Graphite 下 #a0a0a0 压底色约 8:1），不用 tertiary。',
      'meta 里的连接灯必须旁边写词（已连接 / 已断开），灯本身的 label 与词一致。',
    ],
  },
  'source-line': {
    aliases: ['Data source', 'Attribution', 'Freshness indicator', 'Stale banner', '来源行', '数据口径'],
    use: [
      '每屏底部写清数据从哪来、什么口径（「来源 / 模拟 L2 · 固定种子 20261210」）。',
      '行情源断了、超过刷新周期没来：传 stale={{ since, source }}，读数保留最后的值不清空。',
      'since 传过期那一刻（Date 或毫秒数，写成本地时:分:秒），不是现在的时间。',
    ],
    avoid: ['要人马上处理的断线用 SystemStatus（全站消息条）；这一行只说明数据新旧。', '一屏只放一条来源行。'],
    a11y: [
      '过期那段是 role=status：后来才过期时读屏会读一遍，之后不重复读。',
      '颜色只上 6px 的灯（status-warn），字是 body 字色（Graphite 下 ink-200 那一级，约 12:1）；「过期」这个词总在，不只靠颜色。',
      '灯对读屏隐藏：词已经说了，不重复读。',
    ],
  },
  slogan: {
    aliases: ['Tagline', 'Wordmark strip', 'Decorative caption', '标语', '页脚标语'],
    use: [
      '页脚或品牌下方一条：品牌 · 产品口号 · 数据源，一屏只出现一次。',
      '容器要比字宽：字距 0.6em，20 个字符约 230px。',
    ],
    avoid: ['任何需要被读到的信息都不放这里：它对读屏隐藏。', '不做跑马灯、不打字机。'],
    a11y: [
      'aria-hidden、data-deco：读屏跳过，自动检查按装饰算。',
      '字色 secondary（≥ 4.5:1），12px：虽是装饰也看得清。',
    ],
  },
}

export default hud
