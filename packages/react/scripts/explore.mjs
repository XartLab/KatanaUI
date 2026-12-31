// SPDX-License-Identifier: MIT
// 本地起开发站或复用已启动的站点。CI 的所有入口复用一次构建的 dist。只停止自己启动的进程。
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'
import { exploreOptions } from './explore-options.mjs'

const { url, mode, page, port, time } = exploreOptions(process.env)
if (!['linux-x64', 'linux-arm64', 'darwin-arm64'].includes(process.platform + '-' + process.arch)) {
  throw new Error('Bombadil 需要 Linux 或 Apple Silicon，请使用 GitHub Actions 的 CI 工作流')
}
const cache = resolve('node_modules', '.cache', 'katana-ui-explore')
const stamp = new Date().toISOString().replace(/[:.]/g, '-')
const trace = resolve(cache, 'trace-' + (page || 'docs') + '-' + stamp + '.bin')
mkdirSync(cache, { recursive: true })

let setupError
if (mode !== 'existing') {
  if (mode === 'preview' && !existsSync('dist/index.html')) throw new Error('EXPLORE_DIST 需要已构建的 dist/index.html')
  const server = spawn('pnpm', ['exec', 'vp', mode, '--host', '127.0.0.1', '--port', String(port), '--strictPort'], {
    stdio: 'inherit',
    detached: true,
  })
  // 分离进程组仍会让 Node 的事件循环等它退出，必须解除引用才能触发下方的退出清理。
  server.unref()
  server.once('error', (error) => {
    setupError = error
  })
  server.once('exit', (code, signal) => {
    setupError = new Error('文档站意外退出 ' + (code ?? signal))
  })
  process.on('exit', () => {
    if (server.pid === undefined) return
    try {
      process.kill(-server.pid)
    } catch (error) {
      if (error.code !== 'ESRCH') console.error(error)
    }
  })
  process.on('SIGINT', () => process.exit(130))
  process.on('SIGTERM', () => process.exit(143))
}

const deadline = Date.now() + 30_000
for (;;) {
  if (setupError) throw setupError
  let response
  try {
    response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(1500) })
  } catch (error) {
    if (mode === 'existing' || Date.now() >= deadline) throw new Error('无法连接文档站 ' + url.origin, { cause: error })
    await sleep(160)
    continue
  }
  if (!response.ok || !(await response.text()).includes('<title>KatanaUI components</title>')) {
    throw new Error('目标不是 KatanaUI 组件站或发生重定向，HTTP ' + response.status)
  }
  break
}

const args = ['exec', 'bombadil', 'browser', 'test', '--time-limit', time, '--output-path', trace, '--headless']
if (process.env.CI || process.getuid?.() === 0) args.push('--no-sandbox')
if (process.env.EXPLORE_EXIT_ON_VIOLATION === '1') args.push('--exit-on-violation')
args.push(url.href, 'bombadil/docs-site.spec.ts')
console.log('Bombadil', page || 'docs', time, trace)
const run = spawnSync('pnpm', args, { stdio: 'inherit' })
if (run.error) throw run.error
process.exitCode = run.status ?? 1
