// SPDX-License-Identifier: MIT
import { RangeBarDemo } from '../../pages/quotes.tsx'
import { RangeBarTvDemo } from '../../pages/overview.tsx'
import { RangeBarContract } from '../../pages/chart-adopt-qt'

const Demo = () => (
  <>
    <RangeBarDemo />
    <RangeBarTvDemo />
    <RangeBarContract />
  </>
)

export default Demo
