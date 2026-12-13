// SPDX-License-Identifier: MIT
// NewsFeed 虚拟列表的行高（#455，#447 审查）：超过虚拟化阈值、胶囊带涨跌幅、窄容器里标题恰好因为胶囊变宽而折成两行时，
// 算出来的行高（虚拟列表给的固定高）等于真渲染出来的自然高度。量法照 e2e/ui-gallery.spec.ts 的「算的行高 = 渲染出来的」：
// 去掉固定高度量内容。会红的两种：rowOf 不传涨跌幅文字（#451 之前）；涨跌幅用 tabular-nums（canvas 不认，画出来比量的宽，#455）。
import { describe, expect, test } from 'vite-plus/test'
import { NewsFeed, type NewsFeedLabels, type NewsItem } from '../src/blocks/index.ts'
import { symbolChange } from '../src/blocks/news-feed/news-feed-model.ts'
import { listRowHeight, readRowFonts, VIRTUAL_THRESHOLD } from '../src/blocks/news-feed/news-feed-rows.ts'
import { NEWS_LABELS, NEWS_NOW } from '../gallery/pages/blocks.tsx'
import { NewsFeedChipsWorstCase } from '../gallery/pages/news-feed-worst.tsx'
import { mount } from './render.tsx'

const NOW = Date.UTC(2026, 11, 13, 2, 0, 0)
const SYMBOLS = [
  { code: '600001', name: '星河锂业', change: 3.47 },
  { code: '000002', name: '远山科技', change: -0.59 },
] as const
const LABELS: NewsFeedLabels = {
  all: '全部',
  feed: '新闻流',
  channels: '频道',
  sources: '来源',
  clearSources: '清除来源筛选',
  search: '搜索关键词',
  layout: '排法',
  layoutList: '列表',
  layoutCard: '卡片',
  pause: '暂停',
  resume: '继续',
  newItems: (n) => `${n} 条新消息`,
  ago: (s) => `${Math.floor(s / 60)} 分钟前`,
  absolute: (t) => new Date(t).toISOString(),
  important: '重要',
  empty: '没有符合筛选的新闻',
}
// 标题从 4 个字到 63 个字逐个加长：总有几条落在「不带涨跌幅一行放得下、带了就折行」的区间里（下面用模型确认真的有）。
const ITEMS: NewsItem[] = Array.from({ length: VIRTUAL_THRESHOLD + 10 }, (_, i) => ({
  id: `n${i}`,
  time: NOW - i * 60_000,
  channel: 'flash',
  source: 'wire',
  title: `${i}.${'长'.repeat(4 + i)}`,
  symbols: SYMBOLS,
}))

const naturalMismatch = (rows: HTMLElement[]) =>
  rows
    .map((el) => {
      const set = el.getBoundingClientRect().height
      const keep = el.style.height
      el.style.height = 'auto'
      el.style.minHeight = '32px'
      const natural = el.getBoundingClientRect().height
      el.style.height = keep
      el.style.minHeight = ''
      return { id: el.dataset.newsId, set, natural }
    })
    .filter((row) => Math.abs(row.set - row.natural) > 0.6)

const mountFeed = async (width: number) => {
  const frame = await mount(
    <div style={{ width, height: 3600 }}>
      <NewsFeed
        items={ITEMS}
        channels={[{ value: 'flash', label: '快讯' }]}
        sources={[{ value: 'wire', label: '通讯社' }]}
        now={NOW}
        labels={LABELS}
        symbolStyle="chips"
        chrome="bare"
      />
    </div>,
  )
  const list = frame.querySelector<HTMLElement>('.k-news-items')!
  await expect.poll(() => list.hasAttribute('data-virtual')).toBe(true)
  const rows = () => [...frame.querySelectorAll<HTMLElement>('.k-news-item')]
  await expect.poll(() => rows().length).toBe(ITEMS.length)
  return { frame, list, rows }
}

describe('NewsFeed 行高：胶囊带涨跌幅（#455）', () => {
  test('超过虚拟化阈值、窄容器：标题恰好因胶囊变宽而折行的行，算的高 = 渲染出来的高', async () => {
    const { frame, list, rows } = await mountFeed(560)

    // 用同一个宽度模型挑出「涨跌幅让标题多折一行」的那几条，确认这种情形真在列表里。
    const fonts = readRowFonts(frame.querySelector<HTMLElement>('.k-news-scroll')!)
    const width = list.getBoundingClientRect().width
    const changes = SYMBOLS.map((symbol) => symbolChange(symbol.change)!.text)
    const base = (title: string) => ({
      title,
      source: '通讯社',
      time: '',
      important: false,
      symbolCodes: SYMBOLS.map((symbol) => symbol.code),
      symbolStyle: 'chips' as const,
      hasActions: false,
    })
    const pushed = ITEMS.filter(
      (item) =>
        listRowHeight({ ...base(item.title), symbolChanges: changes }, fonts, width) >
        listRowHeight(base(item.title), fonts, width),
    ).map((item) => item.id)
    expect(pushed.length, '没有哪条标题是因为涨跌幅才折行的：换个容器宽或标题长度').toBeGreaterThan(0)

    // 这几行真渲染出来是两行标题、胶囊上确实画着涨跌幅；所有行算的高都等于自然高度。
    for (const id of pushed) {
      const row = frame.querySelector<HTMLElement>(`[data-news-id="${id}"]`)!
      expect(row.querySelectorAll('[data-slot="news-symbol-change"]')).toHaveLength(SYMBOLS.length)
      const title = row.querySelector<HTMLElement>('.k-news-title')!
      expect(Math.round(title.getBoundingClientRect().height / fonts.lineHeight)).toBe(2)
    }
    expect(naturalMismatch(rows())).toEqual([])
  })

  test('更窄（420px）放不下两枚带涨跌幅的胶囊：胶囊折成两行、标题被挤没，算的高仍 = 渲染出来的高', async () => {
    const { frame, rows } = await mountFeed(420)
    const wrapped = rows().filter(
      (row) => row.querySelector<HTMLElement>('.k-news-symbols')!.getBoundingClientRect().height > 20.5,
    )
    expect(wrapped.length, '420px 下胶囊没有折行：这条没测到要测的情形').toBeGreaterThan(0)
    expect(frame.querySelectorAll('[data-slot="news-symbol-change"]').length).toBe(ITEMS.length * SYMBOLS.length)
    expect(naturalMismatch(rows())).toEqual([])
  })

  test('文档页的最坏情况示例（420px、60 条、涨跌停与缺值）：从上滚到底，每一屏算的高 = 渲染出来的高', async () => {
    const frame = await mount(<NewsFeedChipsWorstCase labels={NEWS_LABELS} now={NEWS_NOW} />)
    const scroll = frame.querySelector<HTMLElement>('.k-news-scroll')!
    await expect.poll(() => frame.querySelector('.k-news-items')?.hasAttribute('data-virtual')).toBe(true)
    const rows = () => [...frame.querySelectorAll<HTMLElement>('.k-news-item')]
    const texts = new Set<string>()
    for (let top = 0; top <= scroll.scrollHeight; top += 200) {
      scroll.scrollTop = top
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      for (const el of frame.querySelectorAll('[data-slot="news-symbol-change"]')) texts.add(el.textContent!)
      expect(naturalMismatch(rows()), `scrollTop ${top}`).toEqual([])
    }
    // 示例真的带上了要守的几种值：涨跌停、零、缺值。
    for (const text of ['+10.01%', '-10.00%', '+20.00%', '-19.98%', '0.00%', '—']) expect(texts).toContain(text)
  })
})
