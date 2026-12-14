// SPDX-License-Identifier: MIT
// MarginalPlot 的文档页演示（#460 M2）：中性数据（高斯峰叠加），不是行情；最坏情况一组常驻页上，组件截图守着。
import { MarginalPlot, type MarginalPlotLabels } from '../../src/index.ts'
import { MARGINAL_LABELS, MarginalPlotUsage } from '../usage/MarginalPlotUsage.tsx'
import { DEMO, LARGE, WORST } from '../marginal-plot-data.ts'
import { Row } from './parts.tsx'

const MEAN_LABELS: MarginalPlotLabels = { ...MARGINAL_LABELS, xProjection: '沿 y 取均值', yProjection: '沿 x 取均值' }
const MAX_LABELS: MarginalPlotLabels = { ...MARGINAL_LABELS, xProjection: '沿 y 取最大', yProjection: '沿 x 取最大' }
export const LONG_LABELS: MarginalPlotLabels = {
  ...MARGINAL_LABELS,
  x: '横轴：化学位移（以四甲基硅烷为零点，百万分之一，取自第二维采样后的插值网格）',
  y: '纵轴：第二维化学位移（同上，仅在相关峰附近有效，其余区域为外推）',
  value: '归一化后的积分强度（任意单位）',
}

/** 最坏情况一组：同一份标签，小尺寸，一格一件。截图与文档页共用。 */
export function MarginalPlotWorstCase() {
  return (
    <div
      className="gal-wide"
      style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}
    >
      {WORST.map((w) => (
        <div key={w.key} data-worst={w.key}>
          <p className="gal-cap">{w.name}</p>
          <MarginalPlot
            data={w.data}
            size="small"
            view={w.key === 'flat' ? 'contour' : 'raster'}
            labels={MARGINAL_LABELS}
          />
        </div>
      ))}
      <div data-worst="long-names">
        <p className="gal-cap">超长轴名</p>
        <MarginalPlot data={DEMO} size="small" labels={LONG_LABELS} />
      </div>
      <div data-worst="states">
        <p className="gal-cap">出错</p>
        <MarginalPlot
          data={{ z: [] }}
          size="small"
          labels={MARGINAL_LABELS}
          status={{ error: { title: '读不到数据', description: '源文件格式不对', detail: 'ParseError: line 3' } }}
        />
      </div>
    </div>
  )
}

export function MarginalPlotDemo() {
  return (
    <>
      <p className="gal-note">
        演示数据：64 × 48 的格，三个高斯峰叠加（左下一个对称峰、右边一个横向拉长的峰、右上一个小峰）。悬停或 Tab
        进图后用方向键移动准线，三块一起走；Enter 钉住。切到「等高线」准线不动。
      </p>
      <Row name="格子 · sum（默认）">
        <MarginalPlotUsage />
      </Row>
      <Row name="等高线 · mean · 12 条等级">
        <div style={{ width: 480 }}>
          <MarginalPlot data={DEMO} view="contour" reduce="mean" levels={12} labels={MEAN_LABELS} />
        </div>
      </Row>
      <Row name="500 × 500 · max · large（按主图像素聚合成 bin）">
        <div style={{ width: 640 }}>
          <MarginalPlot data={LARGE} reduce="max" size="large" labels={MAX_LABELS} />
        </div>
      </Row>
      <Row name="最坏情况">
        <MarginalPlotWorstCase />
      </Row>
    </>
  )
}
