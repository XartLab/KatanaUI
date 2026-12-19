// SPDX-License-Identifier: MIT
// 「怎么用 / 无障碍」写在各页自己的文件里（gallery/docs/<分组>/<页 id>.ts 的 guidance，#461 M1）；没写的页显示「待补」。
import { PAGES } from '../registry.ts'
import type { Guidance, GuidanceMap } from './types'

export const GUIDANCE: GuidanceMap = Object.fromEntries(
  PAGES.flatMap((page) => (page.guidance ? [[page.id, page.guidance]] : [])),
)
export const guidanceOf = (id: string): Guidance => GUIDANCE[id] ?? {}
export type { Guidance } from './types'
