// SPDX-License-Identifier: MIT
// 外部与导航链接协议白名单：仅放行 http(s)://、mailto:、tel: 与站内相对路径，拦截 javascript:/data:/vbscript:/协议相对与控制字符混淆。
// eslint-disable-next-line no-control-regex
const CTRL_RE = new RegExp('[\\u0000-\\u001f\\u007f]', 'g')
const SAFE_RE = /^(?:https?:\/\/|mailto:|tel:|\/(?!\/)|\.{1,2}\/|[#?])/i

export function safeHref(raw: string | null | undefined): string | undefined {
  if (!raw) return undefined
  const s = raw.replace(CTRL_RE, '').trim()
  return s && SAFE_RE.test(s) ? s : undefined
}
