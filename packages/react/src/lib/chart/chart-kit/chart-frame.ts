// SPDX-License-Identifier: MIT
// 定宽高比的 SVG 图（散点一族）怎么接「变矮三档」（图表契约，#289）：老用法是固定 viewBox（640×360 一类）按宽度等比缩放，外框高由宽定，不分档；
// height='fill' 时外框定高，SVG 改成按量到的像素宽高画（viewBox 就是像素，字不再跟着缩放），边距与刻度数按档取：
//   full：边距照原来的；compact（50–160px）：不画两根轴的名字（axisTitles 为假），上下边距收到 COMPACT_TOP / COMPACT_BOTTOM，只留刻度字的位置
//   （#289 实看：140px 的外框照原边距只剩 40px 画点，刻度字叠成一串）；minimal（< 50px）：四边各留 MINIMAL_PAD，不画轴与刻度。
// 刻度数：纵向随绘图区高度走（chartTickCount，同序列图），横向大约每 TICK_SPACING_X 一个，至少 2 个、最多 6 个。纯函数。
import { chartTickCount, type ChartTier } from './use-chart-tier.ts'

export type PlotFrame = { width: number; height: number; left: number; top: number; right: number; bottom: number }

/** minimal 档四边的留白（px）：点画在边上不被切掉半个。 */
export const MINIMAL_PAD = 4
/** compact 档上边距：刻度字半行高（8px），最上面那个刻度字不被切。 */
export const COMPACT_TOP = 8
/** compact 档下边距：横轴刻度字一行（16px）加 6px 间隔。 */
export const COMPACT_BOTTOM = 22

/** 这一档画不画两根轴的名字（横轴名在下、纵轴名在左上）：只有 full 画。 */
export const frameAxisTitles = (tier: ChartTier): boolean => tier === 'full'
/**
 * 横轴每个刻度大约占这么宽（px）：刻度字最长约 7 个数字（「-12.5%」「1,250」）约 50px，两字之间至少留一个字的空，取 90。
 * 同纵轴刻度分界的估法（一行刻度字 16px、隔一行），没有外部出处。
 */
export const TICK_SPACING_X = 90

/** 按档与量到的尺寸给出画图用的框；size 为 null（不是 fill）时原样返回 base。 */
export function tierFrame(base: PlotFrame, size: { width: number; height: number } | null, tier: ChartTier): PlotFrame {
  if (size === null) return base
  const width = Math.max(1, Math.round(size.width))
  const height = Math.max(1, Math.round(size.height))
  if (tier === 'minimal')
    return { width, height, left: MINIMAL_PAD, top: MINIMAL_PAD, right: MINIMAL_PAD, bottom: MINIMAL_PAD }
  if (tier === 'compact') return { ...base, width, height, top: COMPACT_TOP, bottom: COMPACT_BOTTOM }
  return { ...base, width, height }
}

/** 这个框里横纵各画几个刻度（niceTicks 的目标数）。 */
export function frameTicks(frame: PlotFrame): { x: number; y: number } {
  const plotWidth = frame.width - frame.left - frame.right
  const plotHeight = frame.height - frame.top - frame.bottom
  return {
    x: Math.max(2, Math.min(6, Math.floor(plotWidth / TICK_SPACING_X))),
    y: Math.min(5, chartTickCount(plotHeight)),
  }
}
