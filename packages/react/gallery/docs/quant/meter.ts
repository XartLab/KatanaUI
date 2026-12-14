// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 850,
  id: 'meter',
  group: 'quant',
  cardHeight: 645,
  title: 'Meter 仪表',
  summary:
    '横向仪表，三种形态：条（进度、负载、敞口）、刻度（0 到 100 的读数带指针）、同步率条（带齿分段加琥珀评估刻度与右侧大百分比）；限额板传预警线与硬限，越线自己换色；颜色只传 tone。',
  exports: ['Meter'],
  props: [
    {
      part: 'Meter',
      note: '名字与数永远在，不做只有一根条。填充与指针走 gentle 弹簧；tone 一变成 warn，条体脉冲一次。',
      rows: [
        { name: 'label', type: 'ReactNode', desc: '名字（左上，ink-300）。' },
        { name: 'value', type: 'number', desc: '当前值；越界贴边。' },
        {
          name: 'max',
          type: 'number',
          default: '100',
          desc: '满量程；给了 warnAt / hardAt 而没给它时取已用与两条线里最大的，越限的部分看得见。',
        },
        { name: 'valueText', type: 'string', desc: '右边的数怎么写；不给就是四舍五入的百分数。' },
        {
          name: 'tone',
          type: 'SeverityExt',
          default: "'accent'",
          desc: '进行中 accent（橙）、健康 ok（绿）、受限或越界 warn（琥珀）、弱势 danger（红）、中性 neutral（有数、不表态，中性墨色填充）、停用 off。',
        },
        {
          name: 'display',
          type: "'bar' | 'gauge' | 'sync'",
          default: "'bar'",
          desc: 'sync 只给 paper 进度、容量使用、偏离门距离、回放进度。',
        },
        { name: 'mark', type: 'number', desc: '刻度（跟 value 同单位）：琥珀竖线，sync 里是评估点；gauge 不画。' },
        { name: 'markLabel', type: 'string', desc: '读屏用：刻度是什么（评估点、上限）；有 mark 时要给。' },
        {
          name: 'warnAt',
          type: 'number',
          desc: '预警线（软限，跟 value 同单位）：半透明琥珀 1px；达到它 tone 换成 warn。gauge 不画。',
        },
        { name: 'hardAt', type: 'number', desc: '硬限：红色 2px；达到它 tone 换成 danger。gauge 不画。' },
        {
          name: 'limitLabels',
          type: '{ warn?: string; hard?: string }',
          desc: '读屏用：两条线的说法，数与单位由调用方写（预警线 80%、硬限 100%），接在读数后面。',
        },
      ],
    },
  ],
  states: [
    'bar：10px 凹槽里点阵纹理填充（4px 实 2px 空），长度编码量。',
    'gauge：34px 凹槽、中线、底部 0/25/50/75/100 刻度，指针带光；弱势用 danger（红）。',
    'sync：14px 带齿条，右侧大百分比（display-dense 字），琥珀刻度是评估点。',
    'warn：条与数转琥珀，条体脉冲一次；off：全部转灰。',
    'tone 是 SeverityExt（G6）：neutral 是中性档（#178），填充与指针用中性墨色 --k-status-neutral-foreground，名字与数照常，不像 off 那样全部转灰。',
    '限额：线下照传入的 tone；达到预警线（等于也算）转琥珀并脉冲一次，达到硬限转红再脉冲一次；根上 data-state 是 normal / warn / breach。',
  ],
  donts: [
    '不要传颜色，只传 tone。',
    '限额板不要自己按线算 tone，传 warnAt / hardAt；状态词（接近、越限）写进 valueText。',
    '越界、受限要在名字或数里写字，不只靠琥珀色。',
    '不要用 sync 做普通进度条。',
    '高频（> 2Hz）更新的量不要用它，用读数。',
  ],
  composition: 'Meter\n  role="meter" 的槽（读屏读 aria-valuenow 与 valuetext）',
  keys: [],
  guidance: {
    aliases: ['Progress bar', 'Gauge', 'Level meter', 'Utilization bar'],
    use: ['保证金占用、仓位敞口、风控额度的占用比。', '同步率、延迟等 0 到 100 的状态读数。'],
    avoid: ['高频（> 2Hz）更新的量用读数。', '普通任务进度别用 sync 形态，用 bar 形态。'],
    a11y: [
      '是 role="meter"，带 aria-valuenow 与 aria-labelledby 指向名字。',
      '越界、受限在名字或数里写字，不只靠琥珀色。',
    ],
  },
} satisfies DocPage
