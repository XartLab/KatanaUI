// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { CompanyProfile, type CompanyProfileProps } from './company-profile.tsx'

const labels = { more: '展开', less: '收起', empty: '没有公司资料' }
const profile = (extra: Partial<CompanyProfileProps> = {}) =>
  renderToStaticMarkup(
    <CompanyProfile
      title="公司简介"
      facts={[
        { id: 'sector', label: '行业', value: '示例行业' },
        { id: 'industry', label: '细分行业' },
      ]}
      description="示例正文。"
      labels={labels}
      {...extra}
    />,
  )

describe('CompanyProfile', () => {
  it('标题是读屏名；事实是 dl 的 dt / dd 成对，没有值写「—」', () => {
    const out = profile()
    expect(out).toContain('<section class="k-cprofile k-mat-card" data-slot="company-profile" aria-label="公司简介">')
    expect(out).toContain('<dt>行业</dt><dd>示例行业</dd>')
    expect(out).toContain('<dt>细分行业</dt><dd>—</dd>')
  })

  it('折叠：正文按 lines 行裁切；还没量出放不下时不出按钮', () => {
    const out = profile({ lines: 3 })
    expect(out).toMatch(/class="k-cprofile-text" data-clamped="" style="--cprofile-lines:3"/)
    expect(out).not.toContain('k-cprofile-toggle')
  })

  it('展开：不裁切，按钮写「收起」，aria-expanded 与 aria-controls 指着正文', () => {
    const out = profile({ defaultExpanded: true })
    expect(out).not.toContain('data-clamped')
    const id = /class="k-cprofile-text" id="([^"]+)"|id="([^"]+)" class="k-cprofile-text"/.exec(out)
    const textId = id![1] ?? id![2]
    expect(out).toContain(`aria-expanded="true" aria-controls="${textId}">收起</button>`)
    // 受控的 expanded 盖过 defaultExpanded。
    expect(profile({ defaultExpanded: true, expanded: false })).toContain('data-clamped=""')
  })

  it('没有事实也没有正文：空态 role=status，写调用方给的字', () => {
    const out = profile({ facts: [], description: '' })
    expect(out).toContain('<p class="k-cprofile-empty" role="status">没有公司资料</p>')
    expect(out).not.toContain('<dl')
    // 只有正文、只有事实都不是空态。
    expect(profile({ facts: [] })).not.toContain('k-cprofile-empty')
    expect(profile({ description: undefined })).not.toContain('k-cprofile-empty')
  })

  it('不给标题：不写标题，也不挂读屏名', () => {
    const out = profile({ title: undefined })
    expect(out).not.toContain('k-cprofile-title')
    expect(out).not.toContain('aria-label')
  })
})
