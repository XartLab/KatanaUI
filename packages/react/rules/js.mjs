// SPDX-License-Identifier: MIT
import { matches } from '../scripts/rule-find.mjs'
import { applyEdits, visitTs } from '../scripts/rule-ast.mjs'
const JS = [
  // 写 0 是「直接到位」（键盘操作、减少动态效果），不算手写参数。
  /\b(?:duration|delay|repeatDelay):\s*(?!0(?![\d.]))(?:\d*\.)?\d+/g,
  /\b(?:stiffness|damping|bounce|mass|velocity):\s*(?!0(?![\d.]))(?:\d*\.)?\d+/g,
  /\bease:\s*\[/g,
  /\bease:\s*['"](?:easeIn|easeOut|easeInOut|circIn|circOut|circInOut|backIn|backOut|backInOut|anticipate)['"]/g,
  /\beasing:\s*['"](?:ease|ease-in|ease-out|ease-in-out|cubic-bezier\([^'"]*\))['"]/g,
]

import { modes } from '../scripts/rule-tokens.mjs'
const sample = "import { snappy } from '../lib/motion.ts'\n"
export default {
  id: 'js',
  why: 'JS 动效从 lib/motion.ts 取参数',
  file: 'x.tsx',
  find: (input) => matches(input, JS, 'motion'),
  fix(input, hits = this.find(input)) {
    const edits = []
    let binding
    let conflict = false
    visitTs(input, (node, ts, root) => {
      if (ts.isIdentifier(node) && node.text === 'exit' && !ts.isJsxAttribute(node.parent)) conflict = true
      if (
        ts.isImportDeclaration(node) &&
        node.moduleSpecifier.text === '../lib/motion.ts' &&
        !node.importClause?.isTypeOnly
      ) {
        const names = node.importClause?.namedBindings
        if (names && ts.isNamedImports(names)) binding = names.getStart(root) + 1
      }
      if (
        !ts.isPropertyAssignment(node) ||
        node.name.getText() !== 'duration' ||
        !ts.isNumericLiteral(node.initializer)
      )
        return
      if (!hits.some((h) => h.index === node.getStart(root))) return
      const prop = node.parent.parent
      if (!ts.isPropertyAssignment(prop) || prop.name.getText() !== 'transition') return
      const jsx = prop.parent.parent
      if (!ts.isJsxExpression(jsx) || !ts.isJsxAttribute(jsx.parent) || jsx.parent.name.getText() !== 'exit') return
      if (!jsx.parent.parent.parent.tagName.getText().startsWith('motion.')) return
      if (modes.every(({ tokens }) => tokens['--dur-exit'] === Number(node.initializer.text) * 1000 + 'ms'))
        edits.push({ start: node.initializer.getStart(root), end: node.initializer.end, replacement: 'exit.duration' })
    })
    if (binding === undefined || !edits.length || conflict) return input.text
    return applyEdits(input.text, [...edits, { start: binding, end: binding, replacement: ' exit,' }])
  },
  bad: sample + '<motion.div exit={{transition:{duration:0.12}}}/>',
  good: "import { exit, snappy } from '../lib/motion.ts'\n<motion.div exit={{transition:{duration:exit.duration}}}/>",
}
