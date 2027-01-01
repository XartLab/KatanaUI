// SPDX-License-Identifier: MIT
import { dirname, join, normalize, sep } from 'node:path'
export const LAYERS = {
  lib: 0,
  theme: 0,
  fonts: 0,
  primitives: 1,
  layout: 1,
  katana: 2,
  motion: 2,
  patterns: 2,
  quotes: 3,
  quant: 3,
  cn: 3,
  ai: 3,
  blocks: 3,
  scenarios: 3,
  a2ui: 4,
  labs: 4,
}
/** src 根下的文件：出口桶在最上层，其余（tokens-json.ts 这类工具）在最底层。 */
const ROOT_FILES = { 'index.ts': 4 }
/** 文件（或目录，如 '../lib' 指向的 src/lib）的层；没登记的顶层目录直接报错，逼新目录先定层。 */
export const layerOf = (rel) => {
  const parts = rel.split('/')
  if (parts.length === 2 && !/\.\w+$/.test(parts[1])) parts.push('index.ts')
  if (parts.length === 2) return ROOT_FILES[parts[1]] ?? 0
  const layer = LAYERS[parts[1]]
  if (layer === undefined) throw new Error(`src/${parts[1]}/ 没在 rules/layer.mjs 的 LAYERS 里登记层`)
  return layer
}

const stripComments = (text) => text.replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, (s) => ' '.repeat(s.length))

/** 低层引高层的次数：静态 import / export … from / import type / 动态 import() 都算（类型耦合也是往上依赖）。 */
function find({ file, text }) {
  const from = layerOf(file)
  const hits = []
  for (const m of stripComments(text).matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)['"](\.{1,2}\/[^'"]+)['"]/g)) {
    const target = normalize(join(dirname(file), m[1]))
      .split(sep)
      .join('/')
    if (target.startsWith('src/') && layerOf(target) > from)
      hits.push({ value: target, line: text.slice(0, m.index).split('\n').length })
  }
  return hits
}

export const layerViolations = (file, text) => find({ file, text }).length
export default {
  id: 'layer',
  why: '低层不能依赖高层',
  manual: '需要确认依赖方向和导出边界',
  find,
  file: 'src/lib/x.ts',
  bad: "import '../katana/x'",
  good: "import './x'",
}
