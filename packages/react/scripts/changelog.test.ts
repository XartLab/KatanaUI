// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vite-plus/test'
import { fold, parseChange } from './changelog.mjs'

describe('changes/ 并进 CHANGELOG（#461）', () => {
  const log = '# 更新日志\n\n## [Unreleased]\n\n### Fixed\n\n- 旧的一条\n\n## [0.7.0] - 2026-12-01\n\n- 发过的\n'

  it('按段归好，并进新版本段，Unreleased 留空，旧版本不动', () => {
    const changes = [parseChange('b.md', 'Fixed\n\n- 修了 B\n'), parseChange('a.md', 'Added\n\n- 加了 A\n')]
    const out = fold(log, 'v0.8.0', '2026-12-15', changes)
    expect(out).toContain(
      '## [Unreleased]\n\n## [0.8.0] - 2026-12-15\n\n### Fixed\n\n- 旧的一条\n\n### Added\n\n- 加了 A\n\n### Fixed\n\n- 修了 B\n',
    )
    expect(out.endsWith('## [0.7.0] - 2026-12-01\n\n- 发过的\n')).toBe(true)
  })

  it('段名不对、没有条目都报错', () => {
    expect(() => parseChange('x.md', 'Removed\n- a')).toThrow(/第一行/)
    expect(() => parseChange('x.md', 'Added\n\n')).toThrow(/没有条目/)
  })
})
