// SPDX-License-Identifier: MIT
// 只允许本机文档站，不能让 CI 输入或本地环境把随机操作带到其他站点。
const pages = ['data-grid', 'data-link', 'a2ui-catalog', 'link-group', 'event-timeline']

export function exploreOptions(env) {
  const page = env.EXPLORE_PAGE ?? ''
  if (page && !pages.includes(page)) throw new Error('未知 EXPLORE_PAGE，支持 ' + pages.join(', '))
  const time = env.EXPLORE_TIME ?? '5m'
  if (!/^[1-9]\d*[smh]$/.test(time)) throw new Error('EXPLORE_TIME 需要正整数和单位 s、m 或 h')
  if (env.EXPLORE_HEADED && env.EXPLORE_HEADED !== '0') throw new Error('EXPLORE_HEADED 已停用，仅支持无头模式')
  const mode = env.EXPLORE_URL ? 'existing' : env.EXPLORE_DIST === '1' ? 'preview' : 'dev'
  if (mode === 'existing' && env.EXPLORE_DIST === '1') throw new Error('EXPLORE_URL 和 EXPLORE_DIST 不能同时指定')
  const port = Number(env.E2E_PORT ?? 5332)
  if (mode !== 'existing' && (!Number.isInteger(port) || port < 1 || port > 65535)) throw new Error('E2E_PORT 无效')
  const url = new URL(env.EXPLORE_URL || 'http://127.0.0.1:' + port + '/')
  if (
    url.protocol !== 'http:' ||
    !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) ||
    url.username ||
    url.password
  ) {
    throw new Error('EXPLORE_URL 只允许无凭据的本机 HTTP 文档站')
  }
  url.searchParams.delete('explore')
  if (page) {
    url.searchParams.set('explore', page)
    url.hash = '/' + page
  }
  return { url, mode, page, port, time }
}
