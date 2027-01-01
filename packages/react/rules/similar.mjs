// SPDX-License-Identifier: MIT
export const SIMILAR = 0.45
/** 标签太少的件（几行的包装）指纹没有意义，不比。 */
const MIN_TAGS = 10

/** JSX 开标签：`<` 前一个非空字符是词字符、`)`、`]` 的是泛型或比较（useState<string>、a < b），不算。 */
function jsxTags(text) {
  const out = []
  for (const m of text.matchAll(/<([A-Za-z][\w.]*)/g)) {
    const before = text.slice(0, m.index).trimEnd().at(-1)
    if (before && /[\w)\]]/.test(before)) continue
    let i = m.index + m[0].length
    let depth = 0
    let attrs = ''
    for (; i < text.length; i++) {
      const c = text[i]
      if (c === '{') depth++
      else if (c === '}') depth--
      else if (depth === 0 && c === '>') break
      if (depth === 0) attrs += c
    }
    out.push({ tag: m[1], attrs: [...attrs.matchAll(/(?:^|\s)([a-zA-Z][\w-]*)=/g)].map((a) => a[1]) })
  }
  return out
}

/** 渲染树的指纹：JSX 标签按出现顺序三个一组成片，加上「标签@属性名」。按文件算（一个文件多个导出件时合在一起）。 */
export function shingles(text) {
  const tags = jsxTags(text)
  if (tags.length < MIN_TAGS) return null
  const set = new Set()
  for (let i = 0; i + 2 < tags.length; i++) set.add(`${tags[i].tag}>${tags[i + 1].tag}>${tags[i + 2].tag}`)
  for (const { tag, attrs } of tags) for (const a of attrs) set.add(`${tag}@${a}`)
  return set
}
export function jaccard(a, b) {
  let inter = 0
  for (const x of a) if (b.has(x)) inter++
  return inter / (a.size + b.size - inter)
}

const example = '<Row/>'.repeat(10)
export default {
  id: 'similar',
  why: '渲染树相似',
  manual: '需要核对两个件的用途与兼容性',
  domain: 'trees',
  find({ text, file, peers }) {
    const set = shingles(text)
    if (!set) return []
    const hits = []
    for (const b of peers) {
      const other = b.set ?? shingles(b.text)
      if (!other || Math.min(set.size, other.size) / Math.max(set.size, other.size) < SIMILAR) continue
      const score = jaccard(set, other)
      if (score >= SIMILAR)
        hits.push({ key: [file, b.file].toSorted((a, b) => (a < b ? -1 : 1)).join(' ~ '), value: b.file, score })
    }
    return hits
  },
  peers: [{ file: 'b.tsx', text: example }],
  bad: example,
  good: '<Row/>',
}
