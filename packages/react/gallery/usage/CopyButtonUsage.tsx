// SPDX-License-Identifier: MIT
import { CopyButton } from '../../src/index'

export function CopyButtonUsage() {
  return (
    <>
      <CopyButton value="600519" labels={{ copy: '复制代码', copied: '已复制', failed: '复制失败' }} />
      <CopyButton
        variant="icon"
        value="2026122400001738"
        labels={{ copy: '复制订单号', copied: '已复制', failed: '复制失败' }}
      />
    </>
  )
}
