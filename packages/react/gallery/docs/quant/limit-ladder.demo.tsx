// SPDX-License-Identifier: MIT
import { LimitLadderDemo } from '../../pages/quant.tsx'
import { LadderBreadthDemo } from '../../pages/ashare-sentiment.tsx'
import { LimitLadderContract } from '../../pages/chart-adopt-qt'

const Demo = () => (
  <>
    <LimitLadderDemo />
    <LadderBreadthDemo />
    <LimitLadderContract />
  </>
)

export default Demo
