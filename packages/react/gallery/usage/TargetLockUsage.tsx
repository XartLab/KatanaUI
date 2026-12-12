// SPDX-License-Identifier: MIT
import { TargetLock } from '../../src/index'

export function TargetLockUsage() {
  return (
    <TargetLock tag="LOCKED">
      <div style={{ padding: '24px 32px', border: '1px solid var(--k-container-border)' }}>Hover to lock</div>
    </TargetLock>
  )
}
