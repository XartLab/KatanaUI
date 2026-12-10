// SPDX-License-Identifier: MIT
// 模式「HUD」（#373）：怎么用 HUD 套件拼一张展示用的全息界面。示例就是 HUD 套件页的「用法」那一段（同一个文件，不会对不上）。
import { HudKitUsage } from '../usage/HudKitUsage.tsx'
import type { Pattern } from './types'

function Demo() {
  return (
    <div style={{ width: '100%', maxWidth: 560 }}>
      <HudKitUsage />
    </div>
  )
}

const pattern: Pattern = {
  id: 'hud',
  title: 'HUD',
  summary:
    '用 HUD 套件拼一张展示用的全息界面：一个 HudStage 当舞台，东西按远近放进几层 HudLayer，卡、引线、底座、取景框、扫描线各管一件事。',
  Demo,
  use: [
    '首页头图、大屏、营销页、发布会：要让人一眼看出「这是个在动的交易系统」。',
    '给一个读数做主角：大号价格加取景框，旁边一两张读数卡，引线钉在走势图的最新点上。',
    '做 HoloDepth 这类 2.5D 展示件：相机跟 useHudParallax() 转，HUD 部件用套件里的。',
  ],
  avoid: [
    '盯盘界面、下单面板、表格：视差和装饰循环抢注意力，用 KeyStats、OrderBook、DepthChart。',
    '一屏好几个舞台同时在动：每个都在跟指针、跑扫光，挑一个当主角。',
  ],
  parts: [
    {
      page: 'hud-kit',
      role: '全部部件：HudStage / HudLayer、HudPanel / HudReadout、HudCallout、HudRings、HudScan、HudBrackets',
    },
    { page: 'holo-depth', role: '用这套拼出来的现成件：全息盘口深度' },
    { page: 'sparkline', role: 'HudCallout 钉的走势图（也可以钉在 DepthChart 上）' },
  ],
  rules: [
    '一页一个 HudStage，给 aria-label 时用 as="section"；舞台的深色底由调用方画，读 --hud-deep / --hud-void。',
    '按远近分三层：0.35 放底座与次要读数，0.7 放主要的卡与取景框，1 只放氛围（默认虚焦，不放要读的东西）。',
    '每层的位移 = 深度 × 指针偏移 × 18px、方向与指针相反，进出都走 settle；不要自己再给层加 transform 或别的弹簧。',
    '卡用 HudPanel + HudReadout，宽度由外面给，斜切控制在 ±10° 以内；标题一行、读数 3–4 行。',
    '把读数钉在图上用 HudCallout：锚点在数据点上，上方留 48px 给引线；字放不下右边时它自己往左翻。',
    '当前对象用 HudBrackets 框住，lockKey 换目标时收拢一次；一屏只放一组。',
    'HudScan 放在舞台最后（盖在内容上、不挡指针），flicker 只给氛围层，不给有读数的层。',
    '色调整个舞台一个：tone 写在 HudStage 上，里面的件都跟它；只有强调的引线用 variant="accent"。',
    '不放进盯盘界面：HUD 只给展示件用，看盘与下单的面不加装饰动效（AGENTS.md「高频刷新的面不加装饰动效」）。',
    '减少动态效果（data-motion=reduce 或跟系统）：视差不跟、已偏的回 0，扫光、闪烁、转圈停下，取景框不收拢；读数与布局一样。',
  ],
}
export default pattern
