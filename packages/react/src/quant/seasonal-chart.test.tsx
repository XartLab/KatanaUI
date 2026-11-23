// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { SeasonalChart, type SeasonalChartProps } from './seasonal-chart.tsx'
import {
  calendarDay,
  changeAt,
  monthClose,
  monthStep,
  SEASON_DAYS,
  seasonExtent,
  seasonLines,
  slotDate,
  splitByYear,
  type SeasonalYear,
} from './seasonal-chart-model.ts'

describe('calendarDay / slotDate', () => {
  it('366 格日历：元旦 0，2 月 29 日 59，3 月 1 日 60，12 月 31 日 365', () => {
    expect(calendarDay(0, 1)).toBe(0)
    expect(calendarDay(1, 29)).toBe(59)
    expect(calendarDay(2, 1)).toBe(60)
    expect(calendarDay(11, 31)).toBe(365)
  })
  it('每一格反过来是几月几日，来回一致', () => {
    expect(slotDate(60)).toEqual({ month: 2, date: 1 })
    expect(slotDate(59)).toEqual({ month: 1, date: 29 })
    for (let day = 0; day < SEASON_DAYS; day++) {
      const { month, date } = slotDate(day)
      expect(calendarDay(month, date)).toBe(day)
    }
  })
})

describe('seasonLines', () => {
  it('丢掉非有限数与越界的格，按格排，同一格留最后给的', () => {
    const [line] = seasonLines([
      {
        key: 'a',
        label: 'A',
        points: [
          { day: 10, value: 110 },
          { day: 0, value: 100 },
          { day: 10, value: 120 },
          { day: 5, value: Number.NaN },
          { day: 400, value: 1 },
        ],
      },
    ])
    expect(line!.points.map((point) => [point.day, point.value])).toEqual([
      [0, 100],
      [10, 120],
    ])
    expect(line!.points[1]!.change).toBeCloseTo(20)
  })
  it('基准：给了 base 用它，不给用第一个点；基准不是正数或没有点的年不要', () => {
    const lines = seasonLines([
      { key: 'given', label: 'G', base: 50, points: [{ day: 3, value: 100 }] },
      { key: 'first', label: 'F', points: [{ day: 3, value: 80 }] },
      { key: 'zero', label: 'Z', points: [{ day: 3, value: 0 }] },
      { key: 'none', label: 'N', points: [] },
    ])
    expect(lines.map((line) => line.key)).toEqual(['given', 'first'])
    expect(lines[0]!.points[0]!.change).toBeCloseTo(100)
    expect(lines[1]!.points[0]!.change).toBe(0)
  })
})

const line = seasonLines([
  {
    key: 'y',
    label: 'Y',
    points: [
      { day: 2, value: 100 },
      { day: 40, value: 110 },
      { day: 70, value: 90 },
    ],
  },
])[0]!

describe('changeAt / monthClose', () => {
  it('取不晚于这一格的最后一个点；早于第一个点是 null', () => {
    expect(changeAt(line, 1)).toBeNull()
    expect(changeAt(line, 2)).toBe(0)
    expect(changeAt(line, 39)).toBe(0)
    expect(changeAt(line, 40)).toBeCloseTo(10)
  })
  it('晚于最后一个点：往年沿用到年底，今年（carry=false）是 null', () => {
    expect(changeAt(line, 365)).toBeCloseTo(-10)
    expect(changeAt(line, 365, false)).toBeNull()
    expect(changeAt(line, 70, false)).toBeCloseTo(-10)
  })
  it('月末：这个月里最后一个点，没有点的月是 null', () => {
    expect(monthClose(line, 0)).toBe(0)
    expect(monthClose(line, 1)).toBeCloseTo(10)
    expect(monthClose(line, 2)).toBeCloseTo(-10)
    expect(monthClose(line, 3)).toBeNull()
  })
  it('纵向范围带上 0', () => {
    expect(seasonExtent([line])).toEqual([expect.closeTo(-10), expect.closeTo(10)])
    expect(seasonExtent([])).toEqual([0, 0])
  })
  it('PageUp / PageDown 跳到上一个 / 下一个月初，头尾贴边', () => {
    expect(monthStep(40, 1)).toBe(60)
    expect(monthStep(40, -1)).toBe(31)
    expect(monthStep(31, -1)).toBe(0)
    expect(monthStep(0, -1)).toBe(0)
    expect(monthStep(340, 1)).toBe(SEASON_DAYS - 1)
  })
})

describe('splitByYear', () => {
  const at = (y: number, m: number, d: number) => Date.UTC(y, m, d)
  it('按年切，从旧到新；基准是上一年最后一个收盘价，最早一年用自己第一个点', () => {
    const years = splitByYear([
      { time: at(2025, 0, 2), value: 100 },
      { time: at(2024, 11, 31), value: 80 },
      { time: at(2024, 0, 2), value: 60 },
      { time: at(2025, 2, 1), value: 120 },
    ])
    expect(years.map((year) => year.key)).toEqual(['2024', '2025'])
    expect(years[0]!.base).toBeUndefined()
    expect(years[1]!.base).toBe(80)
    expect(years[1]!.points).toEqual([
      { day: 1, value: 100 },
      { day: 60, value: 120 },
    ])
  })
  it('dateOf 定日子：北京时间元旦零点（UTC 前一天 16 点）算进新的一年', () => {
    const cst = (time: number) => {
      const d = new Date(time + 8 * 3_600_000)
      return { year: d.getUTCFullYear(), month: d.getUTCMonth(), date: d.getUTCDate() }
    }
    const newYear = Date.UTC(2025, 11, 31, 16)
    expect(splitByYear([{ time: newYear, value: 1 }])[0]!.key).toBe('2025')
    expect(splitByYear([{ time: newYear, value: 1 }], cst)[0]).toMatchObject({ key: '2026', points: [{ day: 0 }] })
  })
})

const YEARS: SeasonalYear[] = [2023, 2024, 2025, 2026].map((year, i) => ({
  key: String(year),
  label: String(year),
  points: [
    { day: 1, value: 100 },
    { day: 120, value: 100 + 5 * (i + 1) },
    { day: year === 2026 ? 300 : 363, value: 100 - 2 * i },
  ],
}))

const props: SeasonalChartProps = {
  years: YEARS,
  labels: {
    chart: '季节性',
    legend: '年份',
    months: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
    month: '月份',
    empty: '没有数据',
  },
  formatDay: (day) => `第${day}格`,
  formatChange: (change) => `${change >= 0 ? '+' : ''}${change.toFixed(1)}%`,
  actionLabels: { group: '操作', table: '表格视图', exportCsv: '导出', fullscreen: '全屏' },
  tableLabel: '表',
}

const count = (html: string, pattern: RegExp) => html.match(pattern)?.length ?? 0

describe('SeasonalChart', () => {
  it('一年一条线，今年（默认最后一年）加粗压在最上面；图例今年在前，往年从近到远', () => {
    const html = renderToStaticMarkup(<SeasonalChart {...props} />)
    expect(count(html, /data-slot="seasonal-line"/g)).toBe(4)
    expect(html).toMatch(/data-slot="seasonal-line" data-year="2026" data-current="true"[^>]*><\/path><\/svg>/)
    const legend = [...html.matchAll(/data-slot="seasonal-key" data-year="(\d+)"/g)].map((m) => m[1])
    expect(legend).toEqual(['2026', '2025', '2024', '2023'])
  })
  it('颜色：往年从最近一年起取 series-1、series-2……，今年是主墨色', () => {
    const html = renderToStaticMarkup(<SeasonalChart {...props} />)
    expect(html).toContain('data-year="2025" aria-pressed="true" style="--k-sc-color:var(--series-1)"')
    expect(html).toContain('data-year="2023" aria-pressed="true" style="--k-sc-color:var(--series-3)"')
    expect(html).toContain('style="--k-sc-color:var(--k-content-primary-foreground)"')
  })
  it('defaultHidden 关掉的年不画线、图例 aria-pressed=false，也不进读数', () => {
    const html = renderToStaticMarkup(<SeasonalChart {...props} defaultHidden={['2024']} />)
    expect(count(html, /data-slot="seasonal-line"/g)).toBe(3)
    expect(html).not.toContain('data-slot="seasonal-line" data-year="2024"')
    expect(html).toContain('data-year="2024" aria-pressed="false"')
    expect(html).not.toMatch(/aria-valuetext="[^"]*2024/)
  })
  it('读屏：没选中时读今年最后一个点那一格，往年沿用、写每年的涨跌幅；今年末端一个点，不在图上标字', () => {
    const html = renderToStaticMarkup(<SeasonalChart {...props} />)
    expect(html).toContain('aria-valuenow="300"')
    expect(html).toContain('aria-valuetext="第300格  2026 -6.0%  2025 +15.0%  2024 +10.0%  2023 +5.0%"')
    expect(html).toContain('data-slot="end-marker"')
    expect(html).not.toContain('k-ck-end-value')
    expect(html).toMatch(
      /data-year="2026" data-current="true"[^>]*><i aria-hidden="true"><\/i><span class="k-sc-key-name">2026<\/span><span class="k-sc-key-value">-6\.0%</,
    )
  })
  it('current 指定今年：那一年加粗，读数在它的最后一个点；今年之后的日子不读', () => {
    const html = renderToStaticMarkup(<SeasonalChart {...props} current="2024" />)
    expect(html).toContain('data-slot="seasonal-line" data-year="2024" data-current="true"')
    expect(html).toContain('aria-valuenow="363"')
  })
  it('横轴 12 个月名，纵轴有零线与刻度', () => {
    const html = renderToStaticMarkup(<SeasonalChart {...props} />)
    expect(count(html, /data-align="mid"/g)).toBe(12)
    expect(html).toContain('class="k-plot-zero"')
    expect(count(html, /data-slot="seasonal-month-grid"/g)).toBe(11)
  })
  it('没有能画的年写空态', () => {
    const html = renderToStaticMarkup(<SeasonalChart {...props} years={[{ key: 'x', label: 'X', points: [] }]} />)
    expect(html).toContain('data-empty="true"')
    expect(html).toContain('没有数据')
  })
})
