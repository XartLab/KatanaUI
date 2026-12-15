// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

// —— 显示器图形（#488，1990 年代机甲动画的监视器画面）：Ibelick extract-taste 画板与用户手搭的 canvas-reference 做成可复用件 ——
export default {
  order: 3007,
  id: 'sector-dial',
  group: 'motion',
  cardHeight: 420,
  title: 'SectorDial 扇区盘',
  summary:
    '同心环、从中心节点伸出的几块带格扇区（等分 360°，每块七档横格三条纵道）、外圈一圈薄荷短划，四角放计数。扇区每 125ms 转 3°（3s 一步，硬切）。扇区梯形、环距是 sectors / ringRadii 的纯函数。',
  exports: ['SectorDial'],
  propParts: [
    {
      part: 'SectorDial',
    },
  ],
  states: [
    '运行：每 125ms 顺时针转 3°，两分钟一圈。',
    '入场：扇区一块晚 2 帧（250ms）从盘心伸出，6 帧伸到全长，名牌伸满才出来；loop 时扇区之后每 125ms 转 3°。四角的 MonitorLabel 计数各自滚数。',
    'play：loop / enter / still。动画经动效驱动层的 anime.js（跟全局时钟，可定格、按帧步进），阶梯缓动硬切；减少动态效果或 still 直接画终态、不动。',
    '四角没给内容：不占位。',
  ],
  donts: ['扇区不要超过 6 块：张角变窄，名字放不下。', '不要拿扇区角度表示数据。'],
  composition:
    'SectorDial\n  svg（aria-hidden，680 × 440）：环、短划、扇区（梯形、格、名牌）、中心节点\n  div × 四角（插槽）',
  keys: [],
  guidance: {
    aliases: ['sector-dial', 'Radar', 'Perimeter dial', 'Sector scan', '扇区盘'],
    use: [
      '环 1.6px，每四圈一圈信号橙 70%，其余 --k-monitor-ring-borderColor；扇区暗红底、2px 橙框、1.2px 格线；中心节点黑底 2px 橙框。',
      '扇区内端半宽 0.065、外端 0.21 盘半径（028 帧量的，外端张角约 24°），名牌在半径一半处、顺着扇区转。',
      '四角通常放 MonitorLabel（title 与 counter）。',
      '宽度撑满容器，按 680 × 440 等比。',
    ],
    avoid: ['一屏只放一个：它是画面的主角。'],
    a11y: ['svg aria-hidden；四角插槽里的文字照常可读。'],
  },
} satisfies DocPage
