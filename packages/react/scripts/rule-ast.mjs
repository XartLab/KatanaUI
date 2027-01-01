// SPDX-License-Identifier: MIT
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
// 复用锁文件中 Vite 自己依赖的 PostCSS，不依赖 pnpm 的提升布局。
const fromVite = createRequire(require.resolve('vite'))
export const postcss = fromVite('postcss')
const tokenize = fromVite('postcss/lib/tokenize')

export function visitTs({ file, text }, visit) {
  const ts = require('typescript-classic')
  const root = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true)
  if (root.parseDiagnostics.length) return
  function walk(node) {
    visit(node, ts, root)
    ts.forEachChild(node, walk)
  }
  walk(root)
}

export function applyEdits(text, edits) {
  let limit = text.length
  for (const { start, end, replacement } of edits.toSorted((a, b) => b.start - a.start)) {
    if (end > limit || start < 0 || start > end) throw new Error('语法节点的改动范围重叠')
    text = text.slice(0, start) + replacement + text.slice(end)
    limit = start
  }
  return text
}

export function rewriteCss(input, visit) {
  if (!input.file.endsWith('.css')) return input.text
  const root = postcss.parse(input.text, { from: input.file })
  visit(root)
  return root.toString()
}

// 用 PostCSS 的值词法器区分单词、字符串、注释和函数。var() 后备值与 url() 不下钻。
export function words(value) {
  const stream = tokenize(new postcss.Input(value))
  const tokens = []
  while (!stream.endOfFile()) tokens.push(stream.nextToken())
  const result = []
  let skip = 0
  for (let i = 0; i < tokens.length; i++) {
    const [type, word, start, last] = tokens[i]
    const next = tokens[i + 1]
    if (skip) {
      if (type === '(') skip++
      if (type === ')') skip--
      continue
    }
    if (type !== 'word') continue
    if (next?.[0] === '(' && ['var', 'url'].includes(word)) {
      if (word === 'var' && tokens[i + 2]?.[0] === 'word' && tokens[i + 3]?.[0] === ')') {
        const end = tokens[i + 3][2] + 1
        result.push({ value: value.slice(start, end), start, end })
        i += 3
        continue
      }
      skip = 1
      i++
      continue
    }
    if (next?.[0] === 'brackets') {
      if (['calc', 'max', 'min', 'clamp', 'drop-shadow', 'linear-gradient', 'radial-gradient'].includes(word)) {
        const offset = next[2] + 1
        for (const t of words(next[1].slice(1, -1)))
          result.push({ value: t.value, start: t.start + offset, end: t.end + offset })
      } else result.push({ value: word + next[1], start, end: next[3] + 1 })
      i++
    } else if (next?.[0] !== '(') {
      const end = word.endsWith(',') ? last : last + 1
      result.push({ value: value.slice(start, end), start, end })
    }
  }
  return result
}

export function rewriteValues(input, hits, replace) {
  return rewriteCss(input, (root) => {
    root.walkDecls((d) => {
      if (d.raws.value || d.prop.startsWith('--color-')) return
      const offset = d.source.start.offset + d.prop.length + d.raws.between.length
      const edits = []
      for (const hit of hits) {
        if (hit.index < offset || hit.index >= offset + d.value.length) continue
        const token = words(d.value).find((t) => t.start === hit.index - offset)
        if (!token) continue
        const replacement = replace(token.value, d.prop)
        if (replacement) edits.push({ ...token, replacement })
      }
      if (edits.length) d.value = applyEdits(d.value, edits)
    })
  })
}

// 只删同一声明块内、被紧随其后的确定值覆盖的声明。保留降级写法、层叠与继承。
export function prune(input, hits, reset) {
  return rewriteCss(input, (root) => {
    root.walkDecls((d) => {
      const next = d.next()
      if (next?.type !== 'decl' || next.prop !== d.prop || (d.important && !next.important)) return
      if (!hits.some((h) => h.index >= d.source.start.offset && h.index < d.source.end.offset)) return
      if (reset(d, next)) d.remove()
    })
  })
}

// 只接受 JSX 属性、style 对象与类名组合函数里的静态字面量，跳过 Canvas、文案、默认参数和模板插值。
function styleContext(node, ts) {
  let child = node
  for (let p = node.parent; p; p = p.parent) {
    if (ts.isJsxAttribute(p)) {
      const name = p.name.getText()
      if (name === 'className' || /^[a-z]/.test(p.parent.parent.tagName.getText())) return name
      return
    }
    if (ts.isElementAccessExpression(p) || ts.isPropertyAccessExpression(p) || ts.isTemplateSpan(p)) return
    if (ts.isBinaryExpression(p) && p.left === child) return
    if (ts.isCallExpression(p)) return ['cn', 'clsx', 'cva'].includes(p.expression.getText()) ? 'className' : undefined
    if (ts.isPropertyAssignment(p) && p.initializer === child) {
      const outer = p.parent.parent
      if (ts.isJsxExpression(outer) && ts.isJsxAttribute(outer.parent) && outer.parent.name.getText() === 'style')
        return p.name.getText()
    }
    if (ts.isConditionalExpression(p) && p.condition === child) return
    if (ts.isBinaryExpression(p) && p.operatorToken.kind !== ts.SyntaxKind.AmpersandAmpersandToken) return
    if (ts.isStatement(p) || ts.isJsxElement(p) || ts.isJsxSelfClosingElement(p)) return
    child = p
  }
}

export function rewriteStrings(input, hits, replace) {
  const edits = []
  visitTs(input, (node, ts, root) => {
    if (!ts.isStringLiteralLike(node)) return
    const start = node.getStart(root) + 1
    const end = node.end - 1
    if (input.text.slice(start, end) !== node.text) return
    const inside = hits.filter((h) => h.index >= start && h.index < end)
    if (!inside.length) return
    let context = styleContext(node, ts)
    const decl = node.parent
    if (
      !context &&
      ts.isVariableDeclaration(decl) &&
      ts.isIdentifier(decl.name) &&
      decl.initializer === node &&
      decl.parent.flags & ts.NodeFlags.Const
    ) {
      const uses = []
      function collect(n) {
        if (ts.isIdentifier(n) && n !== decl.name && n.text === decl.name.text) uses.push(styleContext(n, ts))
        ts.forEachChild(n, collect)
      }
      collect(root)
      if (uses.length && uses.every((x) => x === 'className')) context = 'className'
    }
    if (!context) return
    const isClass = context === 'className'
    if (!isClass && !/^(color|fill|stroke|background|backgroundColor|borderColor|boxShadow|textShadow)$/.test(context))
      return
    for (const hit of inside) {
      const offset = hit.index - start
      const value = hit.value
      if (
        isClass &&
        ((offset && !/[\s:]/.test(node.text[offset - 1])) || !/^[\s/!]|^$/.test(node.text.slice(offset + value.length)))
      )
        continue
      if (!isClass && node.text !== value) continue
      const replacement = replace(value, context, hit)
      if (replacement) edits.push({ start: hit.index, end: hit.index + value.length, replacement })
    }
  })
  return applyEdits(input.text, edits)
}

// 用命中的声明范围定位长度，只改这个值，不改阴影的其他坐标。
export function rewriteLengths(input, hits, spacing) {
  if (!input.file.endsWith('.css'))
    return rewriteStrings(input, hits, (value, context) => {
      if (context !== 'className') return
      const parts = /^(mt|pt|top|border-[lr])-(?:\[(\d+px)\]|(\d+))$/.exec(value)
      if (!parts) return
      const name = spacing(parts[2] ?? parts[3] + 'px')
      if (name) return parts[1] + '-(' + (parts[1].startsWith('border') ? 'length:' : '') + name + ')'
    })
  const lengths = hits.flatMap(({ value, index }) => {
    const px = /-?\d+px/.exec(value)
    return px ? [{ index: index + px.index }] : []
  })
  return rewriteValues(input, lengths, (value, prop) => {
    if (
      !/^(?:top|bottom|margin-top|padding-top|vertical-align|box-shadow|border-(?:left|right|inline-start|inline-end))$/.test(
        prop,
      )
    )
      return
    const name = spacing(value)
    if (!name || input.text.includes(name + ':')) return
    return name.startsWith('--') ? 'var(' + name + ')' : name
  })
}
