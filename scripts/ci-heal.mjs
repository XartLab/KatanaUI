// SPDX-License-Identifier: MIT
// CI 红了先分「代码真坏了」和「runner 被打断」，被打断的自动重跑（#522）。
// 为什么：#519 的 gate 在自建 runner 上断过，react 单测没出汇总行就退出，重跑一次就绿；main 上两次 gate 也是同样的断法。
// 以前靠人翻日志判断、人点重跑。
//
// 用法（要装 gh 并登录）：
//   node scripts/ci-heal.mjs --pr 519            等那个 PR 最新一次 CI 跑完，处理红的 job
//   node scripts/ci-heal.mjs --run 50590767319   指定某次 run
//   node scripts/ci-heal.mjs --branch main       某个分支的最新一次
//   --repo XartLab/KatanaUI（默认）  --max-rounds 3  --dry（只判定不重跑）
// 退出码：0 全绿（含重跑后转绿）；1 有真失败；2 中断重跑到上限仍红，多半是宿主资源，不是代码。
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

// 失败证据：断言、测试汇总里的失败数、类型与格式检查。ERR_PNPM_RECURSIVE_RUN_FIRST_FAIL 只是 pnpm 的转述，不算证据。
const REAL = [
  /\bFAIL\b/,
  /AssertionError/,
  /^\s*[×✗✘]\s+(?!"pnpm )/m,
  /\b[1-9]\d* failed\b/,
  /Test Files\s+[1-9]\d* failed/,
  /##\[error\]\s+\d+\)\s/,
  /error TS\d+/,
  /Found [1-9]\d* errors?/,
  /Error: ERR_PNPM_(?!RECURSIVE_RUN_FIRST_FAIL)(?!FETCH|NO_MATCHING_VERSION)[A-Z_]+/,
]
// 打断痕迹：runner 被关、进程被杀、磁盘或网络问题。
const INFRA = [
  /runner has received a shutdown signal/i,
  /lost communication with the server/i,
  /operation was canceled/i,
  /exit code 137\b/,
  /\bKilled\b/,
  /JavaScript heap out of memory/,
  /No space left on device|ENOSPC/,
  /ECONNRESET|ETIMEDOUT|socket hang up|ERR_PNPM_FETCH/,
  /The self-hosted runner: .* lost/i,
]

/** 清掉颜色码与行首时间戳。 */
export const clean = (log) => log.replace(/\x1b\[[0-9;]*[A-Za-z]/g, '').replace(/^\d{4}-\d\d-\d\dT[\d:.]+Z /gm, '')

/**
 * 一个失败 job 的日志 → 'real' | 'infra'。
 * 有失败证据就是真失败（哪怕同时有打断痕迹，先让人看代码）；没证据的失败，视为中断。
 */
export function classify(log) {
  const text = clean(log)
  const evidence = REAL.map((re) => text.match(re)?.[0]?.trim()).filter(Boolean)
  if (evidence.length) return { kind: 'real', evidence: evidence.slice(0, 3) }
  const sign = INFRA.map((re) => text.match(re)?.[0]).find(Boolean)
  return { kind: 'infra', evidence: [sign ?? '步骤失败但日志里没有任何失败证据（测试没出汇总行就退出）'] }
}

const gh = (...args) => execFileSync('gh', ['api', ...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
const json = (...args) => JSON.parse(gh(...args))
const sleep = (s) => new Promise((r) => setTimeout(r, s * 1000))

async function main() {
  const o = parse(process.argv.slice(2))
  const repo = o.repo ?? 'XartLab/KatanaUI'
  let runId = o.run
  if (!runId) {
    let q = `repos/${repo}/actions/runs?per_page=1&event=pull_request`
    if (o.pr) {
      const pr = json(`repos/${repo}/pulls/${o.pr}`)
      q = `repos/${repo}/actions/runs?per_page=1&head_sha=${pr.head.sha}`
    } else if (o.branch) q = `repos/${repo}/actions/runs?per_page=1&branch=${o.branch}`
    const run = json(q).workflow_runs?.[0]
    if (!run) return fail(1, '找不到 CI run')
    runId = run.id
  }
  const maxRounds = Number(o['max-rounds'] ?? 3)
  for (let round = 1; ; round++) {
    const run = await settled(repo, runId)
    const jobs = json(`repos/${repo}/actions/runs/${runId}/jobs?per_page=100&filter=latest`).jobs
    const red = jobs.filter((j) => j.conclusion === 'failure')
    if (run.conclusion === 'success' || !red.length) {
      console.log(`✓ CI 全绿${round > 1 ? `（重跑 ${round - 1} 轮后）` : ''}`)
      return 0
    }
    const verdicts = red.map((j) => ({ job: j, ...classify(gh(`repos/${repo}/actions/jobs/${j.id}/logs`)) }))
    const real = verdicts.filter((v) => v.kind === 'real')
    for (const v of verdicts) console.log(`${v.kind === 'real' ? '✗ 真失败' : '↻ 中断  '} ${v.job.name}：${v.evidence.join(' | ')}`)
    if (real.length) return fail(1, `${real.length} 个 job 是真失败，要改代码：${real.map((v) => v.job.name).join('、')}`)
    if (round >= maxRounds)
      return fail(2, `中断 ${round} 轮仍红，多半是宿主资源（内存 / 磁盘 / 并发 runner 太多），查机器，不是代码`)
    if (o.dry) return fail(0, '--dry：只判定不重跑')
    console.log(`重跑 ${verdicts.length} 个中断的 job（第 ${round} 轮）`)
    for (const v of verdicts) gh('-X', 'POST', `repos/${repo}/actions/jobs/${v.job.id}/rerun`)
    await sleep(20)
  }
}

/** 等 run 跑完（不跑完 GitHub 不让重跑）。 */
async function settled(repo, runId, limitMin = 60) {
  for (let t = 0; t < limitMin * 2; t++) {
    const run = json(`repos/${repo}/actions/runs/${runId}`)
    if (run.status === 'completed') return run
    await sleep(30)
  }
  throw new Error(`run ${runId} ${limitMin} 分钟还没跑完`)
}

function parse(argv) {
  const o = {}
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (!a.startsWith('--')) continue
    const key = a.slice(2)
    o[key] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true
  }
  return o
}

function fail(code, msg) {
  console.log(`${code === 0 ? '·' : code === 2 ? '⚠' : '✗'} ${msg}`)
  return code
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().then(
    (code) => process.exit(code),
    (e) => {
      console.error(e.message)
      process.exit(1)
    },
  )
}
