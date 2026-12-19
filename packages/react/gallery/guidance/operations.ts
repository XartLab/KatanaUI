// SPDX-License-Identifier: MIT
// #485 操作反馈三件的「怎么用 / 无障碍」：OpStatus、InlineConfirm、BatchProgress（来自 KATANAview 1083262，同一作者）。
import type { GuidanceMap } from './types'

const operations: GuidanceMap = {
  'op-status': {
    aliases: ['Status line', 'Inline status', 'Operation feedback', '就地状态'],
    use: [
      '一个按钮触发的、要几秒到几分钟的操作（扩展数据、导出、同步），在按钮下面一句话说进行到哪、结果或失败原因。',
      '一直挂着：空闲也占 20px（1lh + 2px + 2px），换语气、出进度条都不挪位；原件进度条出现时整件长 4px，这里两行一直留着（browser/operations 量五种语气高度相同）。',
      '知道总步数时给 progress：busy 下出 2px 条，宽度走 Progress 的 --dur-snappy，第一次出现从 0 滑到当前进度；不知道总数就只写字，不画来回滑的不确定条（一行字旁边一条在晃太吵）。',
      '颜色：完成不染绿，用主墨色——A 股红涨绿跌（data-updown="cn"）下绿色就是跌，成功是常态、字写「完成」就够；警示 --k-status-warn-foreground，失败 --k-status-danger-foreground（状态色不随 data-updown 对调；红在 cn 下也是涨，所以失败一定写「失败」开头）。',
      '一句话的写法：「状态词 · 细节」，进行中写第几步（「正在扩展 · 第 3 / 12 个月」），失败写原因和下一步（「失败 · 数据源限流，60 秒后再试」）。',
      '长了单行截断，真被截断时才补 title（全文），放得下不冒提示。',
      '按钮忙的样子用 Button 的 pending（同一处一次只留一个等待指示：按钮转圈管「在跑」，状态行管「到哪了」）。',
    ],
    avoid: [
      '一次请求、不到 3 秒、没有中间进度：只用 Button 的 pending。',
      '多条一起跑的批量：用 batch-progress。',
      '要用户改的输入错误：FieldError。',
      '会自己消失的结果提示：toast。',
    ],
    a11y: [
      '文字在 role=status（aria-live=polite）里：换句子时读屏读新的一句，不打断正在读的。',
      '进度条是 progressbar，读屏名取 label；不显示时 visibility: hidden 且 aria-hidden，读屏读不到。',
      '好坏写在字里，不只靠颜色；warn、danger 字色读状态色 token，各主题的对比度见「基础 → 颜色」的状态色字表（#217）。',
    ],
  },
  'inline-confirm': {
    aliases: ['Confirm in place', 'Inline confirmation', 'Destructive confirm', '二次确认'],
    use: [
      '删数据、清缓存这类不能撤销、又不值得开对话框的动作：在按钮下面展开，逐条写清会影响什么。',
      '一直挂着、切 open：展开收起走全库唯一那一套测量高度（Collapsible 根 + bare 内容，theme/motion.css「折叠」）；条件挂载也能用，只是直接出现（首次渲染就开着的不播）。',
      '展开时焦点落在「取消」上（误按 Enter 不执行），Esc 等于取消且不往外冒（外层面板、浮层不跟着关），关上后焦点还回打开前的按钮；调用方在 onConfirm 里已经把焦点挪去别处的不抢。原件没有还焦点，Tab 会从页首重新走。',
      '键盘打开（触发按钮是 :focus-visible）、在块里按 Enter 或 Esc 关上：直接到位，不播动画（同 Collapsible 的 keyboardInstant）。',
      '确认按钮写动作与数量（「清除 41,280 根」），取消在前、确认在后，都是 sm 档；末句写能不能恢复，用 warn 色。',
      '左边 2px --k-status-danger-foreground 细线、不加框不加底：跟上下的块靠细线与留白分开（KATANAview 原样）。',
    ],
    avoid: [
      '能撤销的：直接做，Toast 给撤销。',
      '要输入名字才能删、或要读很长的说明：AlertDialog。',
      '按住才执行的大动作（全平、全撤）：HoldToConfirm。',
    ],
    a11y: [
      'role=alertdialog，名字经 aria-labelledby 取标题（标题可以是节点），影响与末句经 aria-describedby 读；不是模态，不锁焦点。',
      '打开焦点落在取消；Esc 取消；关上焦点回到打开前的元素。',
      '读屏打开时先读标题，再读影响与末句，然后是聚焦的「取消」。',
    ],
  },
  'batch-progress': {
    aliases: ['Bulk action progress', 'Batch status', '批量操作'],
    use: [
      '几十到几万条一起跑的操作（批量重取、批量导出），要看做了多少、能暂停或重试。',
      '计数「done / total」是等宽数字，done 按 total 的位数占位（lib/room 的 digitRoom，n 个 0 叠在同一格、右对齐）：从 9 数到 10、999 数到 1000，进度条左端与按钮不挪（browser/operations 量）。',
      '好坏写在 summary 里（「108 条好了 · 12 条没好：数据源返回 429」），tone 只换进度条颜色。做完默认留 neutral：ok 的绿条在 cn 下就是跌色，只在 intl 的界面里给 ok。',
      'done、total 的负数与 NaN 当 0，done > total 夹到 total；total = 0 时条是空的。',
      '宽时一行（挤了先缩进度条到 80px，再轮到标题截断；按钮靠右）；容器窄于 320px（容器查询）时两行：标题一行，计数、进度条、按钮一行，按钮从不单独掉一行。原件是 flex-wrap，按钮会单独掉到第二行。',
    ],
    avoid: ['单个操作的状态：op-status。', '只要「在跑」不要进度：Button 的 pending。'],
    a11y: [
      '整块 role=group、进度条 progressbar，读屏名都是 progressLabel；summary 在 role=status 里，变了读出来。',
      '计数里的占位 aria-hidden，读屏只读真的数。',
    ],
  },
}

export default operations
