// SPDX-License-Identifier: MIT
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vite-plus/test'
import { fold, parseChange } from './changelog.mjs'

describe('changes/ 并进 CHANGELOG（#461）', () => {
  const log = '# 更新日志\n\n## [Unreleased]\n\n### Fixed\n\n- 旧的一条\n\n## [0.7.0] - 2026-12-01\n\n- 发过的\n'

  it('按段归好、段序固定，旧段与新条目同段名时并成一段；Unreleased 留空，旧版本不动', () => {
    const changes = [parseChange('b.md', 'Fixed\n\n- 修了 B\n'), parseChange('a.md', 'Added\n\n- 加了 A\n')]
    const out = fold(log, 'v0.8.0', '2026-12-15', changes)
    expect(out).toContain(
      '## [Unreleased]\n\n## [0.8.0] - 2026-12-15\n\n### Added\n\n- 加了 A\n\n### Fixed\n\n- 旧的一条\n\n- 修了 B\n\n## [0.7.0]',
    )
    expect(out.match(/### Fixed/g)).toHaveLength(1)
    expect(out.endsWith('## [0.7.0] - 2026-12-01\n\n- 发过的\n')).toBe(true)
  })

  it('版本已有就报错', () => {
    expect(() => fold(log, '0.7.0', '2026-12-15', [])).toThrow(/已经有/)
  })

  it('拿真实的 CHANGELOG.md 并一次：新版本段里每个段名最多一次', () => {
    const root = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim()
    const out = fold(readFileSync(join(root, 'CHANGELOG.md'), 'utf8'), '9.9.9', '2026-12-15', [
      parseChange('d.md', 'Added\n\n- 新的'),
    ])
    const start = out.indexOf('## [9.9.9]')
    const block = out.slice(start, out.indexOf('\n## [', start + 5))
    for (const s of ['Added', 'Changed', 'Fixed'])
      expect((block.match(new RegExp(`### ${s}\\b`, 'g')) ?? []).length).toBeLessThanOrEqual(1)
  })

  it('段名不对、没有条目都报错', () => {
    expect(() => parseChange('x.md', 'Removed\n- a')).toThrow(/第一行/)
    expect(() => parseChange('x.md', 'Added\n\n')).toThrow(/没有条目/)
  })
})
