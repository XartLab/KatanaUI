// SPDX-License-Identifier: MIT
// 公开 API 报告（#347 S4）：package.json 每个 JS 入口导出了什么、各自的类型签名，写成 api/<入口>.api.md 随代码提交。
// 变了就要在同一个 PR 里一起提交这份报告：审查的人（人或 agent）一眼看到哪些签名变了、有没有破坏性改动，不用读整个 diff。
//   node scripts/api-report.mjs           比对，不一致退出码 1
//   node scripts/api-report.mjs --update  重写报告
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
// TypeScript 7 是原生实现、没有 JS 编译器 API，所以用 typescript-classic（6.x，同 docs-props.mjs）。
import ts from 'typescript-classic'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
// API_REPORT_DIR 只给测试用：指到一份改坏的副本，看比对会不会红。
const outDir = process.env.API_REPORT_DIR ?? join(root, 'api')
const update = process.argv.includes('--update')
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const entries = Object.entries(pkg.exports)
  .filter(([, v]) => typeof v === 'object' && v.source)
  .map(([name, v]) => ({ name, file: join(root, v.source) }))

const config = ts.getParsedCommandLineOfConfigFile(
  join(root, 'tsconfig.json'),
  {},
  { ...ts.sys, onUnRecoverableConfigFileDiagnostic() {} },
)
const program = ts.createProgram(
  entries.map((e) => e.file),
  { ...config.options, noEmit: true },
)
const checker = program.getTypeChecker()
const flags =
  ts.TypeFormatFlags.NoTruncation |
  ts.TypeFormatFlags.UseFullyQualifiedType |
  ts.TypeFormatFlags.WriteArrowStyleSignature

/** 声明的源码压成一行（去掉注释与多余空白）：类型别名、接口照写的样子记，比展开后的结构好读、也稳。 */
const flat = (node) =>
  ts
    .createPrinter({ removeComments: true })
    .printNode(ts.EmitHint.Unspecified, node, node.getSourceFile())
    .replace(/\s+/g, ' ')

/** 函数签名只记参数类型与返回类型：参数解构的写法、形参改名属于实现细节，不进报告（解构的参数统一叫 props）。 */
function signatures(type, decl) {
  return type
    .getCallSignatures()
    .map((sig) => {
      const params = sig.parameters.map((p) => {
        const pd = p.valueDeclaration
        const optional = pd && ts.isParameter(pd) && (pd.questionToken || pd.initializer) ? '?' : ''
        // 只记类型不记形参名：改形参名、改解构写法都是实现细节，不该让报告变。
        const rest = pd && ts.isParameter(pd) && pd.dotDotDotToken ? '...' : ''
        // 写了类型标注就照标注记（短、且不随第三方类型的展开变），没写才用推断出的类型。
        const annotated = pd && ts.isParameter(pd) && pd.type ? flat(pd.type) : null
        return `${rest}${optional ? '?: ' : ''}${annotated ?? checker.typeToString(checker.getTypeOfSymbolAtLocation(p, decl), decl, flags)}`
      })
      const sd = sig.getDeclaration()
      const returns =
        sd && 'type' in sd && sd.type ? flat(sd.type) : checker.typeToString(sig.getReturnType(), decl, flags)
      return `(${params.join(', ')}) => ${returns}`
    })
    .join(' & ')
}

/** 一个导出的一行：种类 名字 签名。 */
function line(symbol) {
  const target = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol
  const name = symbol.getName()
  const decl = target.declarations?.[0]
  if (!decl) return `unknown ${name}`
  if (ts.isTypeAliasDeclaration(decl))
    return `type ${name}${decl.typeParameters ? `<${decl.typeParameters.map(flat).join(', ')}>` : ''} = ${flat(decl.type)}`
  if (ts.isInterfaceDeclaration(decl))
    return flat(decl)
      .replace(/^export /, '')
      .replace(/^interface \w+/, `interface ${name}`)
  const type = checker.getTypeOfSymbolAtLocation(target, decl)
  if (target.flags & ts.SymbolFlags.Function) return `function ${name}${signatures(type, decl).replace(/^\(/, '(')}`
  const kind = target.flags & ts.SymbolFlags.Class ? 'class' : target.flags & ts.SymbolFlags.Enum ? 'enum' : 'const'
  const callable = type.getCallSignatures().length > 0 && type.getProperties().length === 0
  if (callable) return `${kind} ${name}: ${signatures(type, decl)}`
  // 有类型标注照标注记；没标注、推断出来的结构又很长（zod schema、整份 token 数据）只记顶层属性名：
  // 展开的结构会随依赖升级或数据改动整份变，把真正的 API 变化淹掉。
  const annotation = ts.isVariableDeclaration(decl) && decl.type ? flat(decl.type) : null
  if (annotation) return `${kind} ${name}: ${annotation}`
  const text = checker.typeToString(type, decl, flags)
  if (text.length <= LONG) return `${kind} ${name}: ${text}`
  const keys = type.getProperties().map((p) => p.getName())
  return `${kind} ${name}: { ${keys.join('; ')} }  // 推断类型太长，只记顶层属性`
}

/** 推断类型展开后超过这么长就只记顶层属性名。 */
const LONG = 400

/** 绝对路径换成包内路径，报告在不同机器上一样。 */
const portable = (text) =>
  text.replaceAll(`${root}/`, '').replace(/import\("[^"]*node_modules\/(?:\.pnpm\/[^/]+\/node_modules\/)?/g, 'import("')

const fileName = (name) => `${name === '.' ? 'index' : name.slice(2).replaceAll('/', '-')}.api.md`
const reports = new Map()
for (const entry of entries) {
  const source = program.getSourceFile(entry.file)
  const moduleSymbol = source && checker.getSymbolAtLocation(source)
  const exported = moduleSymbol ? checker.getExportsOfModule(moduleSymbol) : []
  const lines = exported
    .map(line)
    .map(portable)
    .toSorted((a, b) => {
      // 按码位比，不用 localeCompare：不同机器的 ICU / locale 排序可能不一样，报告会本机绿、CI 红。
      const [x, y] = [a.split(' ')[1], b.split(' ')[1]]
      return x < y ? -1 : x > y ? 1 : 0
    })
  reports.set(
    fileName(entry.name),
    `# @katana-ui/react${entry.name === '.' ? '' : entry.name.slice(1)} 公开 API\n\n由 scripts/api-report.mjs 生成，别手改。${lines.length} 个导出。\n\n\`\`\`ts\n${lines.join('\n')}\n\`\`\`\n`,
  )
}

if (update) {
  rmSync(outDir, { recursive: true, force: true })
  mkdirSync(outDir, { recursive: true })
  for (const [name, text] of reports) writeFileSync(join(outDir, name), text)
  console.log(`已重写 ${reports.size} 份 API 报告到 api/`)
} else {
  const existing = new Set(
    (() => {
      try {
        return readdirSync(outDir)
      } catch {
        return []
      }
    })(),
  )
  const changed = [...reports].filter(([name, text]) => {
    try {
      return readFileSync(join(outDir, name), 'utf8') !== text
    } catch {
      return true
    }
  })
  const stale = [...existing].filter((name) => !reports.has(name))
  if (changed.length || stale.length) {
    for (const [name] of changed) console.error(`API 变了：api/${name}`)
    for (const name of stale) console.error(`入口没了：api/${name}`)
    console.error('公开 API 变了：跑 pnpm api:update，把 api/ 的改动一起提交，破坏性改动写进 PR 正文。')
    process.exit(1)
  }
  console.log(`API 报告一致（${reports.size} 个入口）`)
}
