// SPDX-License-Identifier: MIT
import { RadarChartMain, RadarChartNarrow, RadarChartWorst } from '../usage/RadarChartUsage.tsx'
import { Row } from './parts.tsx'

/** RadarChart 的文档页：常规（叠昨日）、最坏情况（缺一维、全 0、全 100、超长中文轴名）、窄格降级。数都是写死的示例。 */
export function RadarChartDemo() {
  return (
    <>
      <p className="gal-note">演示数据：写死的示例读数，不是行情。</p>
      <Row name="六个维度，叠一条对照（昨日）">
        <RadarChartMain />
      </Row>
      <Row name="最坏情况">
        <RadarChartWorst />
      </Row>
      <Row name="窄格降级：容器窄于 240px、或轴少于 3 根，改画条形读数">
        <RadarChartNarrow />
      </Row>
    </>
  )
}
