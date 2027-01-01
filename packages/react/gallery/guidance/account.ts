// SPDX-License-Identifier: MIT
// 账户四件（#104）的「怎么用 / 无障碍」。
import type { GuidanceMap } from './types'

const account: GuidanceMap = {
  'positions-table': {
    aliases: ['Positions', 'Open positions', '持仓', '仓位列表'],
    use: [
      '合约账户的当前持仓，要一眼看出谁离强平近。',
      'liquidationWarnPct 传你的预警线（默认 10%），再近一半自动是危险档。',
      '要和委托放一起用 PositionsOrdersTabs，页签上带数量。',
    ],
    avoid: ['现货持仓没有强平价，用普通表格即可。', '件不下单：平仓全部还是部分、要不要二次确认放进 onClose 里做。'],
    a11y: [
      '强平风险是图标加文字加颜色三重表达，图标有读屏名。',
      '多空是文字，不只靠颜色。',
      '行内按钮的读屏名带品种。',
    ],
  },
  'orders-table': {
    aliases: ['Open orders', 'Order list', '委托', '当前委托'],
    use: ['在途委托：撤单、改价、全部撤单。', '改价框保留未分组的原价，回车只提交能明确解析的新价格，Esc 取消。'],
    avoid: ['成交历史用普通表格，这里只放还能操作的单。', '不要在件里等交易所回报，发出回调后由调用方改 status。'],
    a11y: [
      '改价输入框的读屏名带品种；非法输入有文字提示。',
      '买卖、状态都是文字。',
      '撤单中的单，撤单钮是进行中（Button pending）：aria-busy、aria-disabled，再按无效，键盘仍能到，不再置灰。',
      '改价框在输入法组字时（isComposing 或 keyCode 229）Enter 不提交、Esc 不取消，选字上屏不会误改单。',
    ],
  },
  'account-equity': {
    aliases: ['Account summary', 'Margin ratio', '账户概览', '保证金率'],
    use: [
      '账户顶部的总权益、可用、已用保证金与风险条。',
      '阈值与方向由调用方传：维持保证金率那种越低越危险写 direction=lower。',
    ],
    avoid: ['不要在件里定阈值，各家交易所口径不同。', '要多日权益走势用 equity-curve，这里的曲线只是缩略。'],
    a11y: ['风险档位同时写成文字标签。', '风险条是 role=meter，带当前值与档位。'],
  },
  'funding-rate': {
    aliases: ['Funding', 'Perpetual funding', '资金费', '永续费率'],
    use: ['永续合约的当前费率、预测费率与下次结算倒计时。', '回放或测试时传 now 固定时钟。'],
    avoid: ['不要在件里读结算时间表，nextSettlement 由调用方传。', '历史柱按这段历史归一，不当绝对值比较。'],
    a11y: ['费率正负靠符号与文字，不只靠颜色。', '倒计时不做 aria-live 播报，避免每秒打扰。'],
  },
  'derivatives-board': {
    aliases: ['Trading data', 'Derivatives data', 'Market stats', '交易数据', '衍生品数据'],
    use: [
      '永续合约详情页的「交易数据」：持仓量、资金费率、主动买卖、多空比、大户多空、基差一屏看。',
      '一张卡一个周期：onPeriodChange(kind, period) 里换那张卡的数据，别的卡不动。',
      '只要其中几张：kinds 选画哪几张与次序；单张放进自己的面板用 DerivativesCard。',
    ],
    avoid: [
      '默认周期照 OKX：持仓量、主动买卖、多空比 5 分钟 / 15 分钟 / 1 小时 / 4 小时 / 1 日，精英多空 5 分钟 / 1 小时 / 1 日，基差 1 分钟 / 5 分钟 / 1 小时 / 4 小时 / 1 日，资金费率近 7 / 14 天；数据源不支持的档用 periods 去掉。',
      '单品种的价格走势用图表包；这里只放衍生品的统计序列。',
    ],
    a11y: [
      '每张卡是 article，标题是 h3；信息钮的读屏名写「某某的说明」，说明在悬停或焦点出的提示里。',
      '周期按钮组是 role=group，读屏名写「某某的周期」，选中项 aria-pressed。',
      '图是一个 role=group 的停靠点，读屏名写卡名与最新值；← → 扫读时一个 aria-live 区读出时间与各序列的值。',
      '序列靠图例的字与悬停窗的字区分，涨跌不只靠颜色；空态是 role=status。',
    ],
  },
  'notification-center': {
    aliases: ['收件箱', '通知中心', '未读'],
    use: ['交互参考 UIArc Notification center。宿主传入日期或来源分组、时间文字和读状态。'],
    avoid: ['不在浏览时自动确认风险提醒。'],
    a11y: ['读状态用操作名称和圆点共同表示，全部读完由状态区播报。'],
  },
  'workspace-library': {
    aliases: ['工作区模板', '面板目录', '模板收藏'],
    use: [
      '参考 UIArc Filter toolbar 和 Command palette。搜索覆盖名称、分组、说明、代码与模板内的工具。',
      '卡片按真实布局的坐标绘制。推荐顺序由宿主提供，精选跳过已收藏项。',
    ],
    avoid: ['不在组件里另建存档。编辑提示词等文本模板用 TemplateLibrary。'],
    a11y: ['斜杠返回搜索，方向键移动，收藏星可独立聚焦。'],
  },
  'options-surface': {
    aliases: ['期权波动率曲面', 'OptionsSurface'],
    use: [
      '到期日按行、行权价按列。参考 Elia Kuratli 的期权矩阵，选中两腿时联动展示调用方给出的净成本、风险指标与到期损益。',
    ],
    avoid: ['不要把预览当作下单。缺值显示破折号，不触发选中。'],
    a11y: ['方向键走格，Shift + 左右键扩选，回车或空格确认。'],
  },
  'latency-distribution': {
    aliases: ['回报耗时分布', 'LatencyDistribution'],
    use: ['参考 Talos 手册第 13 页，比较同一阶段的回报耗时。'],
    avoid: ['不要混合成交和确认耗时。'],
    a11y: ['图中行按次序读出五个分位点和样本数。'],
  },
  'ai-insight-card': {
    aliases: ['AiInsightCard', '指标洞察'],
    use: ['把一项读数、对照走势和影响项放在一起。数据版本变化时停止旧解读，点问题可以在原处追问。'],
    avoid: ['异步解读必须带上数据版本，切换账户后不能沿用上一条结果。'],
    a11y: ['方向键查看时点，回车选择。聚焦影响项时标出图上对应的点。'],
  },
  'data-link': {
    aliases: ['DataLink', '数据联动'],
    use: [
      '把同一业务范围内的图和表放进同组。bind 自动辨认账户、策略、场所、品种、订单、成交、板块、交易日和时间。异名列只需在数据源声明一次。',
    ],
    avoid: ['订单号有歧义时显式映射。联动选择只供查看，不发送委托。'],
    a11y: ['用上方品种按钮改变选择，表格和合计同步刷新。'],
  },
  beeswarm: {
    aliases: ['Beeswarm', '蜂群图'],
    use: ['每个点保留一条观测的身份。变更指标或拆分场所时，原来的点移到新位置。'],
    avoid: ['缺少时间戳的回报不计为零毫秒。'],
    a11y: ['键盘进入点列后可选择记录；也能在图内拖选数值区间。'],
  },
  'agent-handoffs': {
    aliases: ['AgentHandoffs', '交接回放'],
    use: ['沿节点间的曲线回放交接。前向和返回分开绘制，拖动时间轨道可检查每次交接。'],
    avoid: ['缺少可验证的交接时间时用事件列表。'],
    a11y: ['空格操作播放按钮，方向键调整时间。'],
  },
  'branch-graph': {
    aliases: ['BranchGraph', '分支图'],
    use: ['由稳定的节点与父节点编号画出分支和合并。筛选与重排时保留节点身份。'],
    avoid: ['不能用同名标签推断父子关系。'],
    a11y: ['用方向键浏览节点，回车选择。'],
  },
  'sortable-table': {
    aliases: ['SortableTable', '排序表'],
    use: ['按列排序，选择保持在同一条记录上。重排过程中保留行的位置变化和选中标记。'],
    avoid: ['金额、百分比和时长都按原值排序。'],
    a11y: ['用回车或空格操作列头和可选择的行。'],
  },
  'comparison-matrix': {
    aliases: ['ComparisonMatrix', '比较矩阵'],
    use: ['逐行比对多个方案，折叠分组或仅看不同项。在窄屏上按列切换。'],
    avoid: ['按原值判断差异，未知、未包含和零有各自的含义。'],
    a11y: ['在列头选中方案，焦点可移动到分组和差异开关。'],
  },
  sunburst: {
    aliases: ['旭日图', 'Sunburst'],
    use: ['参考 UIArc Sunburst，按非负金额逐层分解，点扇区或图例同步筛选，点圆心返回。'],
    avoid: ['扇区只表示非负份额，正负偏差用标注。'],
    a11y: ['方向键切换同级和父子节点，回车或空格下钻，Esc 或退格返回。'],
  },
  streamgraph: {
    aliases: ['流图', 'Streamgraph'],
    use: ['参考 UIArc Streamgraph，居中堆叠各系列。切换图例时保留时间轴，按可见系列重新计算高度。'],
    avoid: ['只传非负贡献值。比较绝对总量时用 zero 基线。'],
    a11y: ['滑条用左右键读数，图例用空格切换。'],
  },
  'options-chain': {
    aliases: ['Option chain', 'T-quote', 'T 型报价', '期权链'],
    use: [
      '同一到期日的认购认沽并排报价。',
      '每翼的列用 fields 配，认购翼自动镜像。',
      '点格回调 onQuoteSelect(strike, side, field)，用于下单面板预填。',
    ],
    avoid: ['不要在件里定价，IV 与 Delta 由调用方给。', '不要用涨跌色区分认购认沽，靠左右位置。'],
    a11y: [
      'role=grid，单一 Tab 停靠点，方向键移动。',
      '每格读屏名带行权价、认购或认沽与字段名。',
      '平值行有「平值」文字，实值区不只靠底色。',
    ],
  },
}

export default account
