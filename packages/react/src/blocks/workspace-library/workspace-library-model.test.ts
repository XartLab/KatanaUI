// SPDX-License-Identifier: MIT
import { expect, it } from 'vite-plus/test'
import { browseWorkspace, type WorkspaceEntry, type WorkspaceOrder } from './workspace-library-model.ts'
const items: WorkspaceEntry[] = [
  { id: 'a', name: 'Z', category: 'cn', tools: ['龙虎榜'], code: 'LHB', favorite: true },
  { id: 'b', name: 'A', category: 'global', lastUsed: 15 },
  { id: 'c', name: 'C', category: 'cn', lastUsed: 20, cells: [{ x: 0, y: 0, width: 1, height: 1, label: '回放' }] },
]
function ids(order: WorkspaceOrder, query = '', groups: string[] = [], saved = false, seed = 1) {
  return browseWorkspace(items, [{ id: 'cn', name: '盘中' }], query, groups, saved, order, seed).rows.map((i) => i.id)
}
it('工具、布局、分组、助记码都能搜，收藏与类别取并集', () => {
  expect(ids('match', '龙虎榜')).toEqual(['a'])
  expect(ids('match', 'lhb')).toEqual(['a'])
  expect(ids('match', '回放')).toEqual(['c'])
  expect(ids('match', '盘中')).toEqual(['a', 'c'])
  expect(ids('recommended', '', ['global'], true)).toEqual(['a', 'b'])
  expect(ids('match', '空缺')).toEqual([])
})
it('最近用过按时间倒排，换种子后重排，同一批搜索不洗牌', () => {
  expect(ids('recent')).toEqual(['c', 'b', 'a'])
  expect(ids('name')).toEqual(['b', 'c', 'a'])
  expect(ids('shuffle', '盘中')).toEqual(ids('shuffle').filter((id) => id !== 'b'))
  expect(new Set([1, 2, 3, 4].map((seed) => ids('shuffle', '', [], false, seed).join())).size).toBeGreaterThan(1)
  expect(ids('recommended')).toEqual(['a', 'b', 'c'])
})
