// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { expect, test } from 'vite-plus/test'
import { userEvent } from 'vite-plus/test/browser'
import { NumberInput } from '../src/patterns/number-input.tsx'
import { DateRangePicker } from '../src/patterns/date-range-picker.tsx'
import { mount } from './render.tsx'

function ControlledNumber() {
  const [value, setValue] = useState(200)
  return <NumberInput label="数值" expression value={value} onValueChange={setValue} />
}

async function enterPercent(key: string) {
  for (const typed of [false, true]) {
    const frame = await mount(
      <>
        <ControlledNumber />
        <textarea readOnly value="50%" />
      </>,
    )
    if (!typed) {
      frame.querySelector('textarea')!.select()
      await userEvent.keyboard('{Control>}c{/Control}')
    }
    const input = frame.querySelector('input')!
    input.select()
    if (typed) await userEvent.keyboard('50%')
    else await userEvent.keyboard('{Control>}v{/Control}')
    await userEvent.keyboard(key)
    expect(input.value).toBe('100')
  }
}

test('A06 逐键和粘贴百分比后 {Enter} 使用同一基数', () => enterPercent('{Enter}'))
test('A06 逐键和粘贴百分比后 {Tab} 使用同一基数', () => enterPercent('{Tab}'))

function Dates() {
  const [value, setValue] = useState<{ start: string; end: string } | null>(null)
  return (
    <>
      <DateRangePicker
        locale="en-CA"
        today="2026-11-14"
        value={value}
        onValueChange={setValue}
        labels={{
          start: '起点',
          end: '终点',
          pickRange: '选日期',
          calendar: '日历',
          previousMonth: '上月',
          nextMonth: '下月',
          presets: '快捷',
          preset: { today: '今天', week: '本周', month: '本月', ytd: '今年' },
          custom: '自选',
        }}
      />
      <button type="button" onClick={() => setValue({ start: '2026-12-01', end: '2026-12-10' })}>
        十二月
      </button>
      <output>
        {value?.start}~{value?.end}
      </output>
    </>
  )
}
test('A09 外部范围替换半填日期，补终点保留新起点', async () => {
  const frame = await mount(<Dates />)
  const part = (name: string) => frame.querySelector<HTMLElement>(`[aria-label="${name}"]`)!
  await userEvent.click(part('year, 起点'))
  await userEvent.keyboard('20261101')
  expect(frame.querySelector('output')!.textContent).toBe('~')
  await userEvent.click(frame.querySelector('button:last-of-type:not([aria-label])')!)
  expect.soft((part('month, 起点') as HTMLInputElement).value).toBe('12')
  expect.soft((part('day, 终点') as HTMLInputElement).value).toBe('10')
  await userEvent.click(part('year, 终点'))
  await userEvent.keyboard('20261211')
  expect(frame.querySelector('output')!.textContent).toBe('2026-12-01~2026-12-11')
})
