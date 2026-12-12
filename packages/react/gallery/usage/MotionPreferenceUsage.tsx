// SPDX-License-Identifier: MIT
import { Button, MotionPreference } from '../../src/index'

// 默认 full（不写也是它）；跟系统写 value="system"，强制减少写 value="reduce"。
export function MotionPreferenceUsage() {
  return (
    <MotionPreference value="system">
      <Button>Save</Button>
    </MotionPreference>
  )
}
