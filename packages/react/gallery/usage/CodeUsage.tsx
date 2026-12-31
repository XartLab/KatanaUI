// SPDX-License-Identifier: MIT
import { Code } from '../../src/index'

export function CodeUsage() {
  return (
    <div>
      <p>
        执行 <Code text="git switch  main" /> 切回主分支。
      </p>
      <div style={{ display: 'flex', gap: 'var(--space-2)', maxWidth: '24ch' }}>
        <span style={{ flexShrink: 0 }}>提交</span>
        <Code text="8a171ab" variant="plain" />
      </div>
      <div style={{ display: 'flex', gap: 'var(--space-2)', maxWidth: '24ch' }}>
        <span style={{ flexShrink: 0 }}>分支</span>
        <Code text="feature/portfolio-execution-cost-reconciliation" variant="plain" />
      </div>
    </div>
  )
}
