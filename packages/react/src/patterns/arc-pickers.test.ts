// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vite-plus/test'
import { contrastOn, moveSwatch, sameColor, saveSwatch, toHex, writeColor } from './color-picker-model.ts'
import { triggerOf, triggersOf, type MentionSource } from './mention-input-model.ts'
import { mentionsFromText, mentionsToText } from './mention-input.tsx'
import { inRange, nearestOption, timeOptions, toMinutes } from './time-picker-model.ts'

describe('TimePicker 的时刻', () => {
  it('按步长从 min 列到 max，两头都含', () => {
    expect(timeOptions({ min: '09:30', max: '10:00', step: 10 })).toEqual(['09:30', '09:40', '09:50', '10:00'])
    expect(timeOptions()).toHaveLength(96)
    expect(timeOptions({ step: 1 })).toHaveLength(1440)
  })
  it('max 早于 min 是跨零点', () => {
    const night = { min: '23:00', max: '01:00', step: 30 }
    expect(timeOptions(night)).toEqual(['23:00', '23:30', '00:00', '00:30', '01:00'])
    expect(inRange('00:15', night)).toBe(true)
    expect(inRange('01:01', night)).toBe(false)
    expect(inRange('12:00', night)).toBe(false)
  })
  it('步长写坏了也不死循环', () => {
    expect(timeOptions({ min: '09:00', max: '09:02', step: 0 })).toEqual(['09:00', '09:01', '09:02'])
    expect(timeOptions({ min: '09:00', max: '09:02', step: Number.NaN })).toHaveLength(3)
  })
  it('读不懂的时刻不算在范围内', () => {
    expect(toMinutes('24:00')).toBeNull()
    expect(inRange('', {})).toBe(false)
  })
  it('不在格上停在前面最近的一格，早于第一格停第一格', () => {
    const options = timeOptions({ min: '09:30', max: '15:00', step: 5 })
    expect(nearestOption(options, '09:31')).toBe('09:30')
    expect(nearestOption(options, '08:00')).toBe('09:30')
    expect(nearestOption(options, '16:20')).toBe('15:00')
    expect(nearestOption(options, '')).toBe('09:30')
    expect(nearestOption(timeOptions({ min: '21:00', max: '02:30', step: 30 }), '00:10')).toBe('00:00')
  })
  it('时段外落到更近的一端，跨零点也一样', () => {
    const night = timeOptions({ min: '21:00', max: '02:30', step: 30 })
    expect(nearestOption(night, '03:00')).toBe('02:30')
    expect(nearestOption(night, '11:00')).toBe('02:30')
    expect(nearestOption(night, '12:00')).toBe('21:00')
    expect(nearestOption(night, '20:59')).toBe('21:00')
    const day = timeOptions({ min: '09:30', max: '15:00', step: 5 })
    expect(nearestOption(day, '15:01')).toBe('15:00')
    expect(nearestOption(day, '03:00')).toBe('09:30')
  })
})

describe('ColorPicker 的颜色', () => {
  it('任何 CSS 写法都归到小写 hex，带透明 8 位，读不懂给 null', () => {
    expect(toHex('rgb(238 189 48)')).toBe('#eebd30')
    expect(toHex('#EEBD3080')).toBe('#eebd3080')
    expect(toHex('nope')).toBeNull()
  })
  it('四种写法来回一趟不丢色', () => {
    const spread = Array.from({ length: 500 }, (_, i) => `#${((i * 33547) % 2 ** 24).toString(16).padStart(6, '0')}`)
    for (const hex of ['#eebd30', '#5fae8c', '#f2607c', '#000000', '#ffffff80', ...spread])
      for (const format of ['srgb', 'hsl', 'oklch'] as const) expect(toHex(writeColor(hex, format)!)).toBe(hex)
  })
  it('存色放最前、去重、满了丢最后', () => {
    expect(saveSwatch(['#111111', '#eebd30'], 'rgb(238 189 48)', 8)).toEqual(['#eebd30', '#111111'])
    expect(saveSwatch(['#111111', '#222222'], '#333333', 2)).toEqual(['#333333', '#111111'])
    expect(saveSwatch(['#111111'], 'nope', 2)).toEqual(['#111111'])
    expect(sameColor('#FFF', 'white')).toBe(true)
  })
  it('挪一格，到头不动', () => {
    expect(moveSwatch(['a', 'b', 'c'], 0, 1)).toEqual(['b', 'a', 'c'])
    expect(moveSwatch(['a', 'b', 'c'], 0, -1)).toEqual(['a', 'b', 'c'])
    expect(moveSwatch(['a', 'b', 'c'], 2, 1)).toEqual(['a', 'b', 'c'])
  })
  it('对比度按叠在底色上以后算', () => {
    expect(contrastOn('#ffffff', '#000000')).toMatchObject({ grade: 'AAA' })
    expect(contrastOn('#ffffff', '#000000')!.ratio).toBeCloseTo(21, 5)
    expect(contrastOn('#ffffff00', '#101010')!.ratio).toBeCloseTo(1, 5)
    expect(contrastOn('#101010', '#101010')!.grade).toBe('fail')
    expect(contrastOn('#101010', 'nope')).toBeNull()
  })
})

describe('MentionInput 的来源', () => {
  const symbols: MentionSource = { type: 'symbol', label: '品种', items: [{ id: '600519', label: '贵州茅台' }] }
  const strategies: MentionSource = { type: 'strategy', label: '策略', items: [{ id: 'm20', label: '动量' }] }
  const run = async (sources: MentionSource[], query: string) => {
    const items = triggersOf(sources)[0]!.items
    return typeof items === 'function' ? await items(query, { signal: new AbortController().signal } as never) : items
  }

  it('同一个字符的几类并成一个触发、各成一组；不同字符分开', () => {
    const [at, ...rest] = triggersOf([symbols, strategies])
    expect(rest).toEqual([])
    expect(at).toMatchObject({ char: '@', items: [{ label: '品种' }, { label: '策略' }] })
    expect(triggersOf([symbols, { ...strategies, trigger: '/' }]).map((t) => t.char)).toEqual(['@', '/'])
  })
  it('两类里 id 相同也不撞：候选值带类别，插入时写回原 id', () => {
    const [at] = triggersOf([symbols, { ...strategies, items: [{ id: '600519', label: '同名策略' }] }])
    const groups = at!.items as { items: { value: string }[] }[]
    const values = groups.flatMap((group) => group.items)
    expect(new Set(values.map((item) => item.value)).size).toBe(2)
    expect(at!.insert!(values[1] as never, {} as never)).toEqual({
      type: 'strategy',
      value: '600519',
      label: '同名策略',
    })
  })
  it('类别写成中文直接报错：写进文本的提及读不回来', () => {
    expect(() => triggersOf([{ ...symbols, type: '品种' }])).toThrow(/品种/)
    expect(() => triggersOf([{ ...symbols, type: 'a:b' }])).toThrow()
    expect(mentionsFromText('[@贵州茅台](品种:600519)')).toEqual(['[@贵州茅台](品种:600519)'])
  })
  it('有一类要查询时，其余数组照样按词过滤，空组不出标题', async () => {
    const remote: MentionSource = { type: 'symbol', label: '品种', items: async (q) => [{ id: q, label: `查到 ${q}` }] }
    expect(await run([remote, strategies], '动')).toMatchObject([{ label: '品种' }, { label: '策略' }])
    expect(await run([remote, strategies], 'zz')).toMatchObject([{ label: '品种' }])
  })
  it('值写成字再读回来一样，字里的方括号不会被当成提及', () => {
    const value = ['看看 [@假的](symbol:1) ', { type: 'symbol', value: '600519.SH', label: '贵州[茅]台' }, ' 今天']
    const back = mentionsFromText(mentionsToText(value))
    expect(back.map((part) => (typeof part === 'string' ? part : [part.type, part.value, part.label]))).toEqual([
      '看看 [@假的](symbol:1) ',
      ['symbol', '600519.SH', '贵州[茅]台'],
      ' 今天',
    ])
    expect(triggerOf([symbols], 'gone')).toBe('@')
  })
})
