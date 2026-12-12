// SPDX-License-Identifier: MIT
// 点阵文档站入口：hash 路由，四块——首页、文档、例子、Playground。
import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { DOT_LAYOUTS, DOT_LOOK_NAMES, type DotLayout, type DotLookName, type DotPatternCategory } from '../src/index.ts'
import { DotField } from '../src/react.tsx'
import { KIND_NAME } from './examples.ts'
import { Docs } from './pages/docs.tsx'
import { Examples } from './pages/examples.tsx'
import { Home } from './pages/home.tsx'
import { Playground } from './pages/playground.tsx'
import './site.css'
import { href, useRoute } from './ui.tsx'

function Shell() {
  const { path, query } = useRoute()
  const [theme, setTheme] = useState<'graphite' | 'console'>('graphite')
  useEffect(() => {
    if (theme === 'console') document.documentElement.dataset.theme = 'console'
    else delete document.documentElement.dataset.theme
  }, [theme])
  const section = path.split('/')[1] ?? ''
  const kind = query.get('kind')
  const layout = query.get('layout')
  let page
  if (section === 'docs') page = <Docs slug={path.split('/')[2] ?? 'intro'} />
  else if (section === 'examples')
    page = (
      <Examples
        kind={kind && kind in KIND_NAME ? (kind as DotPatternCategory) : 'all'}
        layout={layout && DOT_LAYOUTS.includes(layout as DotLayout) ? (layout as DotLayout) : 'all'}
        look={
          query.get('look') && DOT_LOOK_NAMES.includes(query.get('look') as DotLookName)
            ? (query.get('look') as DotLookName)
            : 'none'
        }
      />
    )
  else if (section === 'playground') page = <Playground key={query.get('example') ?? ''} query={query} />
  else page = <Home />
  const nav = [
    ['docs', '文档', '/docs/intro'],
    ['examples', '例子', '/examples'],
    ['engine', '引擎', '/docs/engine'],
    ['playground', 'Playground', '/playground'],
  ] as const
  return (
    <>
      <header className="dz-top">
        <a className="dz-brand" href={href('/')}>
          <DotField
            pattern="orbit"
            layout="circle"
            cols={5}
            rows={5}
            pitch={4}
            size={3}
            ghost={0.2}
            label="Katana Dots"
          />
          Katana Dots
        </a>
        <nav className="dz-nav" aria-label="站点">
          {nav.map(([id, name, to]) => {
            const current =
              id === 'engine' ? path === '/docs/engine' : section === id && !(id === 'docs' && path === '/docs/engine')
            return (
              <a key={id} href={href(to)} aria-current={current ? 'page' : undefined}>
                {name}
              </a>
            )
          })}
        </nav>
        <span className="dz-spacer" />
        <select
          className="dz-theme"
          value={theme}
          onChange={(e) => setTheme(e.target.value as 'graphite')}
          aria-label="主题"
        >
          <option value="graphite">Graphite</option>
          <option value="console">Console</option>
        </select>
      </header>
      {page}
      <footer className="dz-page dz-footer" style={{ paddingTop: 20 }}>
        <span>@katana-ui/dots · MIT</span>
        <a href="./llms.txt">llms.txt</a>
        <a href="./.well-known/agent-skills/dots/SKILL.md">Agent 技能</a>
        <span>思路学自 Dots Engine（dotsengine.dev），实现原创</span>
      </footer>
    </>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Shell />
  </StrictMode>,
)
