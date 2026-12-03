// SPDX-License-Identifier: MIT
// 文档站的小零件：路由（hash）、代码块、演示框、页签按钮。
import { useState, useSyncExternalStore, type ReactNode } from 'react'

const subscribe = (fn: () => void) => {
  window.addEventListener('hashchange', fn)
  return () => window.removeEventListener('hashchange', fn)
}
const read = () => location.hash.replace(/^#/, '') || '/'

/** 当前路由：路径与查询参数（hash 里的 ? 之后）。 */
export function useRoute(): { path: string; query: URLSearchParams } {
  const raw = useSyncExternalStore(subscribe, read, () => '/')
  const [path, search = ''] = raw.split('?')
  return { path: path || '/', query: new URLSearchParams(search) }
}

export const href = (path: string, query?: Record<string, string>) => {
  const search = query ? new URLSearchParams(query).toString() : ''
  return `#${path}${search ? `?${search}` : ''}`
}

export function Code({ children, file }: { children: string; file?: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <div className="dz-code">
      {file ? <div className="dz-code-file">{file}</div> : null}
      <button
        type="button"
        className="dz-btn"
        style={{ height: 22, padding: '0 8px', top: file ? 34 : 6 }}
        onClick={() => {
          void navigator.clipboard?.writeText(children)
          setCopied(true)
          setTimeout(() => setCopied(false), 1200)
        }}
      >
        {copied ? '已复制' : '复制'}
      </button>
      <pre>
        <code>{children}</code>
      </pre>
    </div>
  )
}

export function Demo({ children }: { children: ReactNode }) {
  return <div className="dz-demo">{children}</div>
}

export function Fig({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <figure>
      {children}
      <figcaption>{caption}</figcaption>
    </figure>
  )
}

export function Chips<T extends string>({
  items,
  value,
  onChange,
  label,
  names,
}: {
  items: readonly T[]
  value: T
  onChange: (next: T) => void
  label: string
  names?: Partial<Record<T, string>>
}) {
  return (
    <div className="dz-chips" role="group" aria-label={label}>
      {items.map((item) => (
        <button
          key={item}
          type="button"
          className="dz-chip"
          aria-pressed={item === value}
          onClick={() => onChange(item)}
        >
          {names?.[item] ?? item}
        </button>
      ))}
    </div>
  )
}
