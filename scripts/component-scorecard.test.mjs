// SPDX-License-Identifier: MIT
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import {
  buildScorecard,
  formatPerfCell,
  renderMarkdown,
  stripCommentsPreserveLines,
} from './component-scorecard.mjs'

test('stripCommentsPreserveLines 保留行号并剔除注释中的伪标签', () => {
  const lines = stripCommentsPreserveLines([
    '// <button>not real</button>',
    '/* <input />',
    '<textarea /> */',
    '<button type="button">ok</button>',
  ].join('\n'))
  assert.equal(lines.length, 4)
  assert.equal(lines[0].includes('<button'), false)
  assert.equal(lines[1].includes('<input'), false)
  assert.equal(lines[2].includes('<textarea'), false)
  assert.equal(lines[3].includes('<button'), true)
})

test('scorecard 统计直引+薄封装、标出原生控件和同名自写件行号、不合成总分', () => {
  const dir = mkdtempSync(join(tmpdir(), 'scorecard-fixture-'))
  try {
    mkdirSync(join(dir, 'src/ui'), { recursive: true })
    mkdirSync(join(dir, 'src/panels'), { recursive: true })

    // src/ui/Button.tsx 薄封装
    writeFileSync(
      join(dir, 'src/ui/Button.tsx'),
      `import { Button as ButtonBase } from '@katana-ui/react'\nexport function Button(p: any) { return <ButtonBase {...p} /> }\n`,
    )
    // src/ui/Markdown.tsx 纯同名自写件（不引 @katana-ui）
    writeFileSync(
      join(dir, 'src/ui/Markdown.tsx'),
      `export function Markdown() {\n  return <div />\n}\n`,
    )
    // 面板里用到 3 个 Button + 1 个原生 <button> + 1 个原生 <textarea>
    writeFileSync(
      join(dir, 'src/panels/Demo.tsx'),
      [
        `import { Button } from '../ui/Button'`,
        `import { DropdownMenu, DropdownMenuTrigger, DropdownMenuItem } from '@katana-ui/react'`,
        `export function Demo() {`,
        `  return (`,
        `    <div>`,
        `      <Button>A</Button>`,
        `      <Button>B</Button>`,
        `      <Button>C</Button>`,
        `      <button type="button">raw</button>`,
        `      <textarea />`,
        `      <DropdownMenu><DropdownMenuTrigger /><DropdownMenuItem /></DropdownMenu>`,
        `    </div>`,
        `  )`,
        `}`,
      ].join('\n'),
    )

    const report = buildScorecard({ appRoot: dir, top: 20 })
    assert.equal(report.rows[0].component, 'Button')
    assert.equal(report.rows[0].totalRefs, 3)
    assert.equal(report.rows[0].rawControls.length, 1)
    assert.equal(report.rows[0].rawControls[0].file, 'src/panels/Demo.tsx')
    assert.equal(report.rows[0].rawControls[0].line, 9)
    assert.equal(report.rows[0].perfText, '未验')

    const mdDup = report.unmigratedDuplicates.find((r) => r.component === 'Markdown')
    assert.ok(mdDup, '应把未迁移的同名自写件 Markdown 列出')
    assert.equal(mdDup.twins[0].file, 'src/ui/Markdown.tsx')
    assert.equal(mdDup.twins[0].line, 1)
    assert.equal(mdDup.twins[0].pureDuplicate, true)

    const taDup = report.unmigratedDuplicates.find((r) => r.component === 'Textarea')
    assert.ok(taDup, '应把原生 <textarea> 归到 Textarea')
    assert.equal(taDup.rawControls[0].line, 10)

    const md = renderMarkdown(report)
    assert.ok(md.includes('四栏分开记、不合成总分'))
    assert.ok(md.includes('src/panels/Demo.tsx:9'))
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('无硬件显卡时键盘和拖动帧耗时必须标为未验', () => {
  const swText = formatPerfCell(
    { interaction: '键盘焦点切换', p50_ms: 16.7, p95_ms: 33.4, frames: 40 },
    { softwareRendering: true, renderer: 'Google SwiftShader' },
  )
  assert.ok(swText.startsWith('未验'))

  const hwText = formatPerfCell(
    { interaction: '键盘焦点切换', p50_ms: 8.2, p95_ms: 14.1, frames: 40 },
    { softwareRendering: false, renderer: 'ANGLE (NVIDIA RTX)' },
  )
  assert.ok(hwText.startsWith('顺'))
})
