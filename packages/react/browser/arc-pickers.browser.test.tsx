// SPDX-License-Identifier: MIT
// SearchField、TimePicker、ColorPicker、MentionInput（#544）：真点真按的行为，与组件截图（测试名等于文件名）。
import { useState } from 'react'
import { beforeAll, describe, expect, test, vi } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { AiPromptInput, ColorPicker, MentionInput, mentionsToText, SearchField, TimePicker } from '../src/index.ts'
import type { MentionValue } from '../src/index.ts'
import { ColorPickerUsage } from '../gallery/usage/ColorPickerUsage.tsx'
import { MentionInputUsage } from '../gallery/usage/MentionInputUsage.tsx'
import { SearchFieldUsage } from '../gallery/usage/SearchFieldUsage.tsx'
import { TimePickerUsage } from '../gallery/usage/TimePickerUsage.tsx'
import { ColorPickerDemo, MentionInputDemo, SearchFieldDemo, TimePickerDemo } from '../gallery/pages/arc-pickers.tsx'
import { toHex } from '../src/patterns/color-picker-model.ts'
import { mount } from './render.tsx'

const settle = () => new Promise((r) => setTimeout(r, 900))
const el = (selector: string) => document.querySelector<HTMLElement>(selector)!

beforeAll(async () => {
  await page.viewport(900, 1000)
})

describe('SearchField', () => {
  test('有字没字框宽不变；清除后焦点回框；Esc 有字只清字、空着放行', async () => {
    const outer = vi.fn()
    await mount(
      <div style={{ width: 240 }} onKeyDown={(event) => outer(event.key)}>
        <SearchField label="搜索" labels={{ clear: '清空' }} />
      </div>,
    )
    const input = page.getByRole('searchbox', { name: '搜索' })
    const width = () => el('[data-slot=input]').getBoundingClientRect().width
    const empty = width()
    await input.fill('茅台')
    expect(width()).toBe(empty)
    await page.getByRole('button', { name: '清空' }).click()
    await expect.element(input).toHaveValue('')
    await expect.element(input).toHaveFocus()
    await input.fill('a')
    outer.mockClear()
    await userEvent.keyboard('{Escape}')
    await expect.element(input).toHaveValue('')
    expect(outer).not.toHaveBeenCalled()
    await userEvent.keyboard('{Escape}')
    expect(outer).toHaveBeenCalledWith('Escape')
  })

  test('ghost 列表首行无上边框与圆角；三种高度为 26 / 30 / 36px；回车提交且禁用整块统一变淡', async () => {
    const onSubmit = vi.fn()
    await mount(
      <div style={{ width: 240, display: 'grid', gap: 8 }}>
        <SearchField label="小号" size="sm" />
        <SearchField label="中号" size="md" onSubmit={onSubmit} labels={{ clear: '清空中号' }} />
        <SearchField label="大号" size="lg" variant="ghost" />
        <SearchField label="禁用" defaultValue="MACD" disabled labels={{ clear: '清空禁用' }} />
      </div>,
    )
    const groups = [...document.querySelectorAll<HTMLElement>('[data-slot=input-group]')]
    expect(Math.round(groups[0].getBoundingClientRect().height)).toBe(26)
    expect(Math.round(groups[1].getBoundingClientRect().height)).toBe(30)
    expect(Math.round(groups[2].getBoundingClientRect().height)).toBe(36)

    const ghostStyle = getComputedStyle(groups[2])
    expect(ghostStyle.borderTopWidth).toBe('0px')
    expect(ghostStyle.borderBottomWidth).toBe('1px')
    expect(ghostStyle.borderRadius).toBe('0px')

    const midInput = page.getByRole('searchbox', { name: '中号' })
    await midInput.fill('600519')
    await userEvent.keyboard('{Enter}')
    expect(onSubmit).toHaveBeenCalledWith('600519')

    const disabledGroupStyle = getComputedStyle(groups[3])
    const disabledInputStyle = getComputedStyle(groups[3].querySelector<HTMLElement>('[data-slot=input]')!)
    expect(Number(disabledGroupStyle.opacity)).toBeCloseTo(0.45, 2)
    expect(Number(disabledInputStyle.opacity)).toBe(1)
  })

  test('上下键进入下方列表（aria-controls 与 ghost 紧邻兄弟），跳过禁用项并尊重 onKeyDown 接管', async () => {
    await mount(
      <div style={{ width: 240 }}>
        <SearchField variant="ghost" label="列表搜索" labels={{ clear: '清空' }} />
        <div role="listbox" aria-label="候选">
          <div style={{ display: 'none' }}>
            <div role="option" tabIndex={-1}>
              祖先隐藏项
            </div>
          </div>
          <div role="option" tabIndex={-1} aria-disabled="true">
            停牌项
          </div>
          <div role="option" tabIndex={-1}>
            第一项
          </div>
          <div role="option" tabIndex={-1}>
            最后项
          </div>
          <div role="option" tabIndex={-1} style={{ visibility: 'hidden' }}>
            不可见尾项
          </div>
        </div>
      </div>,
    )
    const input = page.getByRole('searchbox', { name: '列表搜索' })
    await input.click()
    await userEvent.keyboard('{ArrowDown}')
    expect(document.activeElement?.textContent).toBe('第一项')
    await input.click()
    await userEvent.keyboard('{ArrowUp}')
    expect(document.activeElement?.textContent).toBe('最后项')

    const customDown = vi.fn()
    await mount(
      <div style={{ width: 240 }}>
        <SearchField
          label="自定义接管"
          aria-controls="controlled-list"
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown') {
              event.preventDefault()
              customDown()
            }
          }}
        />
        <div id="controlled-list">
          <button type="button">列表按钮一</button>
          <button type="button">列表按钮二</button>
        </div>
      </div>,
    )
    const input2 = page.getByRole('searchbox', { name: '自定义接管' })
    await input2.click()
    await userEvent.keyboard('{ArrowDown}')
    expect(customDown).toHaveBeenCalledTimes(1)
    expect(document.activeElement).toBe(document.querySelector('[aria-label="自定义接管"]'))
    await userEvent.keyboard('{ArrowUp}')
    expect(document.activeElement?.textContent).toBe('列表按钮二')
  })
})

describe('TimePicker', () => {
  const setup = async (value: string) => {
    const onValueChange = vi.fn()
    await mount(
      <TimePicker
        label="触发"
        defaultValue={value}
        onValueChange={onValueChange}
        range={{ min: '09:30', max: '15:00', step: 5 }}
        labels={{ pick: '选时刻', list: '时刻' }}
        locale="zh-CN"
      />,
    )
    return onValueChange
  }

  test('打开时当前值居中且有焦点；↓ 走一格、Enter 选中收起、焦点回钮', async () => {
    const change = await setup('12:00')
    await page.getByRole('button', { name: '选时刻' }).click()
    await expect.poll(() => document.activeElement?.textContent).toBe('12:00')
    const row = document.activeElement!.getBoundingClientRect()
    const list = el('[role=listbox]').getBoundingClientRect()
    expect(Math.abs((row.top + row.bottom) / 2 - (list.top + list.bottom) / 2)).toBeLessThan(2)
    await userEvent.keyboard('{ArrowDown}')
    expect(document.activeElement?.textContent).toBe('12:05')
    await userEvent.keyboard('{Enter}')
    expect(change).toHaveBeenLastCalledWith('12:05')
    await expect.poll(() => document.querySelector('[role=listbox]')).toBeNull()
    await expect.element(page.getByRole('button', { name: '选时刻' })).toHaveFocus()
  })

  test('键盘打开不会顺手选中；首尾相接；点已选的那一格也收起', async () => {
    const change = await setup('09:30')
    el('button').focus()
    await userEvent.keyboard('{Enter}')
    await expect.poll(() => document.activeElement?.textContent).toBe('09:30')
    await userEvent.keyboard('{ArrowUp}')
    expect(document.activeElement?.textContent).toBe('15:00')
    await userEvent.keyboard('{ArrowDown}')
    expect(document.activeElement?.textContent).toBe('09:30')
    await page.getByRole('option', { name: '09:30' }).click()
    await expect.poll(() => document.querySelector('[role=listbox]')).toBeNull()
    expect(change).not.toHaveBeenCalled()
  })

  test('能打不在格上的时刻；范围外标无效', async () => {
    const change = await setup('')
    const segments = document.querySelectorAll<HTMLInputElement>('.k-dt-seg')
    expect([...segments].map((segment) => segment.placeholder.trim() !== '')).toEqual([true, true])
    segments[0]!.focus()
    await userEvent.keyboard('0931')
    expect(change).toHaveBeenLastCalledWith('09:31')
    expect(document.querySelector('.k-dt-time[data-invalid]')).toBeNull()
    segments[0]!.focus()
    await userEvent.keyboard('1620')
    expect(change).toHaveBeenLastCalledWith('16:20')
    expect(document.querySelector('.k-dt-time[data-invalid]')).not.toBeNull()
  })
})

describe('ColorPicker', () => {
  test('打开焦点在取色面；方向键改色、回调给 hex；换写法不回调；读不懂的退回', async () => {
    const change = vi.fn()
    function Host() {
      const [color, setColor] = useState('#eebd30')
      return (
        <ColorPicker
          label="MA20"
          value={color}
          onValueChange={(next) => {
            setColor(next)
            change(next)
          }}
          background="#101010"
          labels={{
            area: '面',
            areaValue: (s, v) => `${s} ${v}`,
            hue: '色相',
            alpha: '透明',
            input: '值',
            format: (name) => `写法 ${name}`,
            eyeDropper: '吸管',
            swatches: '存色',
            save: '存',
            contrast: { caption: '对比', AAA: '好', AA: '行', large: '粗', fail: '差' },
          }}
        />
      )
    }
    await mount(<Host />)
    await page.getByRole('button', { name: 'MA20 #eebd30' }).click()
    const area = page.getByRole('slider', { name: '面' })
    await expect.element(area).toHaveFocus()
    await expect.element(area).toHaveAttribute('aria-valuetext', '80 93')
    await userEvent.keyboard('{ArrowLeft}')
    expect(change).toHaveBeenCalledTimes(1)
    expect(change.mock.lastCall![0]).toMatch(/^#[0-9a-f]{6}$/)

    const input = page.getByRole('textbox', { name: '值' })
    await input.fill('rgb(95 174 140)')
    await userEvent.keyboard('{Enter}')
    expect(change).toHaveBeenLastCalledWith('#5fae8c')
    const calls = change.mock.calls.length
    await page.getByRole('button', { name: '写法 Hex' }).click()
    await expect.element(input).toHaveValue('rgb(95 174 140)')
    await input.fill('nope')
    await userEvent.keyboard('{Enter}')
    await expect.element(input).toHaveValue('rgb(95 174 140)')
    expect(change).toHaveBeenCalledTimes(calls)

    await input.fill('half')
    await userEvent.keyboard('{Escape}')
    await expect.element(input).toHaveValue('rgb(95 174 140)')
    await expect.element(input).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => document.querySelector('.k-color-panel')).toBeNull()
  })

  test('存色：存到最前、Alt + → 挪、Delete 删且焦点留在存色里', async () => {
    await mount(<ColorPickerUsage />)
    await page.getByRole('button', { name: /MA20 line/ }).click()
    const colors = () =>
      [...document.querySelectorAll<HTMLElement>('.k-color-swatch')].map((node) => node.dataset.color)
    const input = page.getByRole('textbox', { name: 'Color value' })
    await input.fill('#123456')
    await userEvent.keyboard('{Enter}')
    await page.getByRole('button', { name: 'Save this color' }).click()
    expect(colors()).toEqual(['#123456', '#eebd30', '#5fae8c', '#f2607c'])
    el('[data-color="#123456"]').focus()
    await userEvent.keyboard('{Alt>}{ArrowRight}{/Alt}')
    await expect.poll(colors).toEqual(['#eebd30', '#123456', '#5fae8c', '#f2607c'])
    await expect.poll(() => (document.activeElement as HTMLElement).dataset.color).toBe('#123456')
    await userEvent.keyboard('{Delete}')
    await expect.poll(colors).toEqual(['#eebd30', '#5fae8c', '#f2607c'])
    await expect.poll(() => (document.activeElement as HTMLElement).dataset.color).toBe('#5fae8c')
    await page.getByRole('option', { name: '#f2607c' }).click()
    await expect.element(input).toHaveValue('#f2607c')
  })
})

test('ColorPicker 受控且调用方拒收新值：面板、输入框与色块都回到原色', async () => {
  const change = vi.fn()
  const labels = {
    area: '面',
    areaValue: (saturation: number, brightness: number) => `${saturation} ${brightness}`,
    hue: '色相',
    alpha: '透明',
    input: '值',
    format: (name: string) => `写法 ${name}`,
    eyeDropper: '吸管',
    swatches: '存色',
    save: '存',
  }
  await mount(<ColorPicker label="锁定" value="#eebd30" onValueChange={change} labels={labels} />)
  await page.getByRole('button', { name: '锁定 #eebd30' }).click()
  const area = page.getByRole('slider', { name: '面' })
  await expect.element(area).toHaveFocus()
  await userEvent.keyboard('{ArrowLeft}{ArrowLeft}')
  expect(change).toHaveBeenCalled()
  await expect.element(area).toHaveAttribute('aria-valuetext', '80 93')
  const input = page.getByRole('textbox', { name: '值' })
  await input.fill('#5fae8c')
  await userEvent.keyboard('{Enter}')
  expect(change).toHaveBeenLastCalledWith('#5fae8c')
  await expect.element(input).toHaveValue('#eebd30')
  expect(el('[data-slot=color-picker-trigger]').textContent).toBe('#eebd30')
  expect(toHex(getComputedStyle(el('.k-color')).getPropertyValue('--color-picker-color'))).toBe('#eebd30')
})

test('ColorPicker 存色拖动换位，松手不当成点选', async () => {
  await mount(<ColorPickerUsage />)
  await page.getByRole('button', { name: /MA20 line/ }).click()
  await settle()
  // userEvent.dragAndDrop 一步跳到终点，motion 要逐帧的速度才换位，所以自己逐帧发。
  const from = el('[data-color="#5fae8c"]')
  const box = from.getBoundingClientRect()
  const send = (type: string, target: EventTarget, dx: number) =>
    target.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        isPrimary: true,
        pointerId: 1,
        pointerType: 'mouse',
        button: type === 'pointermove' ? -1 : 0,
        buttons: type === 'pointerup' ? 0 : 1,
        clientX: box.left + 10 + dx,
        clientY: box.top + 10,
      }),
    )
  send('pointerdown', from, 0)
  for (let dx = 2; dx <= 26; dx += 2) {
    await new Promise(requestAnimationFrame)
    send('pointermove', from, dx)
  }
  await new Promise(requestAnimationFrame)
  send('pointerup', from, 26)
  from.click()
  await expect
    .poll(() => [...document.querySelectorAll<HTMLElement>('.k-color-swatch')].map((node) => node.dataset.color))
    .toEqual(['#eebd30', '#f2607c', '#5fae8c'])
  await expect.element(page.getByRole('textbox', { name: 'Color value' })).toHaveValue('#eebd30')
})

describe('MentionInput', () => {
  const sources = [
    { type: 'symbol', label: '品种', items: [{ id: '600519.SH', label: '贵州茅台', keywords: ['gzmt'] }] },
    { type: 'strategy', label: '策略', items: [{ id: 'm20', label: '二十日动量' }] },
  ]
  const labels = { count: (n: number) => `${n} 个`, empty: '没有匹配' }

  test('中文后面直接打 @ 就开；按别名过滤；Enter 插入不提交；退格整块删；撤销找回', async () => {
    const submit = vi.fn()
    let text = ''
    function Host() {
      const [value, setValue] = useState<MentionValue>([])
      text = mentionsToText(value)
      return (
        <div style={{ width: 360 }}>
          <MentionInput
            label="备注"
            value={value}
            onValueChange={setValue}
            onSubmit={submit}
            sources={sources}
            labels={labels}
          />
        </div>
      )
    }
    await mount(<Host />)
    const box = page.getByRole('textbox', { name: '备注' })
    await box.click()
    await userEvent.keyboard('看看@')
    await expect.poll(() => document.querySelectorAll('[role=option]').length).toBe(2)
    await expect.element(page.getByRole('group', { name: '品种' })).toBeVisible()
    await userEvent.keyboard('gzmt')
    await expect.poll(() => document.querySelectorAll('[role=option]').length).toBe(1)
    await userEvent.keyboard('{Enter}')
    await expect.poll(() => text).toBe('看看[@贵州茅台](symbol:600519.SH) ')
    expect(submit).not.toHaveBeenCalled()
    await userEvent.keyboard('{Backspace}{Backspace}')
    await expect.poll(() => text).toBe('看看')
    await userEvent.keyboard('{Control>}z{/Control}')
    await expect.poll(() => text).toContain('[@贵州茅台](symbol:600519.SH)')
    await userEvent.keyboard('{Enter}')
    expect(submit).toHaveBeenCalledTimes(1)
  })

  test('没有匹配写 empty；Esc 收起，焦点还在框里', async () => {
    await mount(<MentionInput label="备注" sources={sources} labels={labels} style={{ width: 300 }} />)
    await page.getByRole('textbox', { name: '备注' }).click()
    await userEvent.keyboard('@没这个')
    await expect.element(page.getByText('没有匹配')).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => document.querySelector('.k-mention-pop[data-open]')).toBeNull()
    await expect.element(page.getByRole('textbox', { name: '备注' })).toHaveFocus()
  })

  test('AiPromptInput 的 mentions：发出带类别与 id 的字，发完清空', async () => {
    const submit = vi.fn()
    await mount(
      <div style={{ width: 400 }}>
        <AiPromptInput
          label="提问"
          labels={{ send: '发送', stop: '停止' }}
          mentions={{ sources, labels }}
          onSubmit={submit}
        />
      </div>,
    )
    const box = page.getByRole('textbox', { name: '提问' })
    await box.click()
    await userEvent.keyboard('@二十{Enter}表现如何')
    await userEvent.keyboard('{Enter}')
    await expect.poll(() => submit.mock.lastCall?.[0]).toBe('[@二十日动量](strategy:m20) 表现如何')
    await expect.poll(() => el('.k-mention-editor').textContent?.replace(/[​﻿]/g, '')).toBe('')
    await userEvent.keyboard('再来')
    await userEvent.keyboard('{Enter}')
    await expect.poll(() => submit.mock.lastCall?.[0]).toBe('再来')
  })
})

describe('AiPromptInput 受控加 mentions', () => {
  const sources = [
    { type: 'symbol', label: '品种', items: [{ id: '600519.SH', label: '贵州茅台' }] },
    { type: 'topic', label: '话题', trigger: '#', items: [{ id: 't1', label: '白酒' }] },
  ]
  const mentions = { sources, labels: { count: (n: number) => `${n} 个` } }
  const labels = { send: '发送', stop: '停止' }
  // 每个提及旁边有一段只给读屏的类别名，不算看得见的字。
  const shown = () => {
    const copy = el('.k-mention-editor').cloneNode(true) as HTMLElement
    for (const token of copy.querySelectorAll('.k-mention-token'))
      token.closest('[data-slot=token-input-host]')?.replaceChildren(token)
    return (copy.textContent ?? '').replace(/[\u200b\ufeff]/g, '')
  }
  let write: (next: string) => void = () => {}
  let draft = ''
  function Host({ start = '', maxLength }: { start?: string; maxLength?: number }) {
    const [value, setValue] = useState(start)
    write = setValue
    draft = value
    return (
      <div style={{ width: 400 }}>
        <AiPromptInput
          label="提问"
          labels={labels}
          mentions={mentions}
          value={value}
          onValueChange={setValue}
          maxLength={maxLength}
        />
      </div>
    )
  }

  test('预填的提及画成整块；外部改写、清空都跟着变', async () => {
    await mount(<Host start="看看 [@贵州茅台](symbol:600519.SH) 走势" />)
    await expect.poll(shown).toBe('看看 @贵州茅台 走势')
    expect(document.querySelectorAll('.k-mention-token')).toHaveLength(1)
    write('换成 [@白酒](topic:t1)')
    await expect.poll(shown).toBe('换成 #白酒')
    expect(document.querySelector('.k-mention-token')?.textContent).toBe('#白酒')
    write('')
    await expect.poll(shown).toMatch(/^\s*$/)
    expect(document.querySelector('.k-mention-token')).toBeNull()
    expect(document.querySelector('.k-mention-editor[data-empty]')).not.toBeNull()
  })

  test('在中间连续打字，光标不跳；提及还是那一块', async () => {
    await mount(<Host start="[@贵州茅台](symbol:600519.SH) 走势" />)
    await page.getByRole('textbox', { name: '提问' }).click()
    await userEvent.keyboard('{Control>}{End}{/Control}{ArrowLeft}{ArrowLeft}')
    await userEvent.keyboard('本周的')
    await expect.poll(() => draft).toBe('[@贵州茅台](symbol:600519.SH) 本周的走势')
    await userEvent.keyboard('{Control>}{Home}{/Control}{ArrowRight}')
    await userEvent.keyboard('abc')
    await expect.poll(() => draft).toBe('[@贵州茅台](symbol:600519.SH)abc 本周的走势')
  })

  test('字数按看得见的字算，触发字符也算，id 不算', async () => {
    await mount(<Host start="[@贵州茅台](symbol:600519.SH) [@白酒](topic:t1)" maxLength={9} />)
    const seen = shown().trimEnd()
    expect(seen).toBe('@贵州茅台 #白酒')
    expect(seen).toHaveLength(9)
    await expect.element(page.getByText('9/9')).toBeVisible()
  })

  test('禁用只淡一层，跟不开 mentions 时一样', async () => {
    const opacity = (node: HTMLElement | null) => {
      let total = 1
      for (let at = node; at; at = at.parentElement) total *= Number(getComputedStyle(at).opacity)
      return total
    }
    await mount(
      <div style={{ width: 400 }}>
        <AiPromptInput label="开" labels={labels} mentions={mentions} disabled />
        <AiPromptInput label="不开" labels={labels} disabled />
        <MentionInput label="单独" sources={sources} labels={mentions.labels} disabled />
      </div>,
    )
    const editors = document.querySelectorAll<HTMLElement>('.k-mention-editor')
    const plain = opacity(el('textarea[aria-label="不开"]'))
    expect(plain).toBeCloseTo(0.6, 5)
    expect(opacity(editors[0]!)).toBeCloseTo(plain, 5)
    expect(opacity(editors[1]!)).toBeCloseTo(0.45, 5)
  })
})

for (const theme of ['graphite', 'console'] as const) {
  const shot = async (name: string, node: React.ReactNode, act?: () => Promise<void>, height?: number) => {
    await mount(<div style={{ minWidth: 240, height }}>{node}</div>, theme)
    await act?.()
    await settle()
    await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-${name}`)
  }
  describe(theme, () => {
    test('search-field', () => shot('search-field', <SearchFieldUsage />))
    test('search-field-cases', () => shot('search-field-cases', <SearchFieldDemo />))
    test('time-picker', () => shot('time-picker', <TimePickerUsage />))
    test('time-picker-cases', () => shot('time-picker-cases', <TimePickerDemo />))
    test('time-picker-open', () =>
      shot(
        'time-picker-open',
        <TimePickerUsage />,
        () => page.getByRole('button', { name: 'Pick a time' }).click(),
        320,
      ))
    test('color-picker', () => shot('color-picker', <ColorPickerUsage />))
    test('color-picker-cases', () => shot('color-picker-cases', <ColorPickerDemo />))
    test('color-picker-open', () =>
      shot(
        'color-picker-open',
        <div style={{ width: 280 }}>
          <ColorPickerUsage />
        </div>,
        () => page.getByRole('button', { name: /MA20 line/ }).click(),
        400,
      ))
    test('mention-input', () => shot('mention-input', <MentionInputUsage />))
    test('mention-input-cases', () => shot('mention-input-cases', <MentionInputDemo />))
    test('mention-input-open', () =>
      shot(
        'mention-input-open',
        <div style={{ width: 460 }}>
          <MentionInputUsage />
        </div>,
        async () => {
          await page.getByRole('textbox', { name: 'Note' }).click()
          await userEvent.keyboard('@')
        },
        260,
      ))
    test('mention-input-open-long', () =>
      shot(
        'mention-input-open-long',
        <MentionInputDemo />,
        async () => {
          await page.getByRole('textbox', { name: '很长的备注' }).click()
          await userEvent.keyboard('{Control>}{End}{/Control}@')
        },
        620,
      ))
  })
}
