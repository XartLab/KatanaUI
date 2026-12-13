// SPDX-License-Identifier: MIT
import { describe, expect, test } from 'vite-plus/test'
import { navGroups } from './docs.tsx'

// 侧栏分组的 key：同 id 的分组并成一节（「设计决策」基础三页与组件组里的页），不能出现两个同 id 的分组，
// 不然 React 报 `Encountered two children with the same key, decisions`，侧栏里也会有两个「设计决策」标题（#139）。
describe('文档站侧栏', () => {
  test('分组 id 与标题各不重复', () => {
    const ids = navGroups.map((group) => group.id)
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([])
    const titles = navGroups.map((group) => group.title)
    expect(titles.filter((title, i) => titles.indexOf(title) !== i)).toEqual([])
  })

  test('每页只在一个分组里出现一次', () => {
    const items = navGroups.flatMap((group) => group.items.map((item) => item.id))
    expect(items.filter((id, i) => items.indexOf(id) !== i)).toEqual([])
  })

  test('「设计决策」一节里既有基础页也有组件组里的页', () => {
    const decisions = navGroups.filter((group) => group.id === 'decisions')
    expect(decisions).toHaveLength(1)
    expect(decisions[0]!.items.length).toBeGreaterThan(5)
  })
})
