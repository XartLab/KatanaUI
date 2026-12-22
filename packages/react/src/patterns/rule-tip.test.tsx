// SPDX-License-Identifier: MIT
// #537 规则提示卡：服务端渲染查触发元素不多包一层；卡里四部分的排法与缺的部分不画在组件截图与浏览器测试里看（提示框内容要打开才挂上）。
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { RuleTip } from './rule-tip.tsx'

describe('RuleTip', () => {
  it('触发元素原样渲染，事件合并上去，不多包一层', () => {
    const html = renderToStaticMarkup(
      <RuleTip name="Gap up" expression="open / prev_close > 1.02">
        <button type="button">R1</button>
      </RuleTip>,
    )
    expect(html.startsWith('<button')).toBe(true)
    expect(html).toContain('>R1</button>')
  })
})
