// SPDX-License-Identifier: MIT
// MarginalPlot（#460 M2）的「怎么用 / 无障碍」：设计决定一条一句，写数值和做法。
import type { GuidanceMap } from './types'

const guidance: GuidanceMap = {
  'marginal-plot': {
    aliases: ['Marginal plot', 'Joint plot', '2D spectrum with projections', 'Heatmap with marginal histograms'],
    use: [
      '看一张二维格的形状，同时看它沿两根轴各自的分布（二维谱图、联合分布、两个参数的扫描结果）。',
      '投影用 reduce 选：sum 看总量（降采样前后总和相等），mean 看平均水平（按有效格数加权），max 看最高处。',
      '三块的位置由一个纯函数 marginalLayout 算：顶部投影与主图同左同宽，左侧投影与主图同上同高；准线由 crosshairGeometry 一份算出，三块的线落在同一个像素上（取到 .5）。',
      '格多于主图像素时按整数倍合成 bin（每个 bin 至多 1px），bin 里存和、有效数、最大三份，所以三种投影与不聚合时相等。',
      '格子画在画布上：先画成一格一像素的图，再不平滑地放大；缺值格的斜线 6px 一格，读 --k-chart-grid-borderColor。',
      '视图切换只有两层交叉淡入（--dur-gentle / --ease-gentle）；准线、读数、投影高亮跟指针直接走，不加动效。',
      '尺寸三档：small 主图 160px、投影 40px；default 240 / 56；large 360 / 72；纵轴刻度留 44px，横轴刻度 18px，投影与主图之间缝 4px。',
    ],
    avoid: [
      '只有一维的分布用 RangeHistogramSlider 或直方图。',
      '格是参数扫描、要看最优格的邻域稳定度时用 ParamSurfaceHeatmap。',
    ],
    a11y: [
      '主图是 role=application、可聚焦，读屏名是 labels.plot；方向键移准线，Enter / 空格钉住，Esc 取消。',
      '每移一格，aria-live=polite 的一句读出两轴坐标、格值与两条投影的值；读数行本身 aria-live=off，不重复播。',
      '缺值读成 labels.missing，不读成 0 或 NaN。',
      '投影与刻度对读屏隐藏，读数都在播报那一句里。',
    ],
  },
}

export default guidance
