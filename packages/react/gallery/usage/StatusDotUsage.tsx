// SPDX-License-Identifier: MIT
import { StatusDot } from '../../src/index'

export function StatusDotUsage() {
  return (
    <>
      <StatusDot status="online" label="行情已连接" />
      <StatusDot status="degraded" label="延迟 820ms" />
      <StatusDot status="offline" label="已断开" />
      <StatusDot status="busy" label="策略出错" />
      <StatusDot status="away" label="策略已暂停" />
    </>
  )
}
