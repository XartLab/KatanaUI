// SPDX-License-Identifier: MIT
// #589 B 线回归测试（不加截图，仅做行为与几何断言）：
// - #556：RollingText 挂载后动态切换 animate（false <-> true）不触发 Hook 数量错误
// - #542：原生 <dialog>.showModal() 顶层内的 Select 与 DropdownMenu 可鼠标点选与键盘操作，且不误触发遮罩关闭
// - #565：Combobox 在 OpenFrame(240×236) 里末项 1d 完整可见不被截框裁切
// - RC-8：HeatTerrain 屏幕阅读器数据表包裹在 .sr-only 容器内，不撑出页面横向滚动条
// - RC-9：Sparkline 末点即为极值且同时开启 lastLabel 时，SVG 文字包围盒零重叠
import { useEffect, useRef, useState } from 'react'
import { describe, expect, test } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from '../src/primitives/context-menu.tsx'
import { Dialog, DialogBody, DialogContent, DialogHeader, DialogTitle } from '../src/primitives/dialog.tsx'
import { Popover, PopoverContent, PopoverTrigger } from '../src/primitives/popover.tsx'
import { RollingText } from '../src/katana/rolling-text.tsx'
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
} from '../src/patterns/combobox.tsx'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../src/primitives/dropdown-menu.tsx'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../src/primitives/select.tsx'
import { Sparkline } from '../src/quotes/sparkline.tsx'
import { HeatTerrainUsage } from '../gallery/usage/HeatTerrainUsage.tsx'
import { OpenFrame } from './open-frame.tsx'
import { mount } from './render.tsx'

const settle = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))

describe('#556 RollingText 动态切换 animate', () => {
  test('animate 从 false 切到 true 再切回 false 不报错且文字同步更新', async () => {
    function Harness() {
      const [animate, setAnimate] = useState(false)
      const [value, setValue] = useState(1)
      return (
        <div>
          <button
            type="button"
            onClick={() => {
              setAnimate((prev) => !prev)
              setValue((prev) => prev + 1)
            }}
          >
            切换动画
          </button>
          <div data-testid="rolling-wrap">
            <RollingText text={String(value)} value={value} animate={animate} />
          </div>
        </div>
      )
    }

    const frame = await mount(<Harness />)
    const toggle = page.getByRole('button', { name: '切换动画' })
    expect(frame.querySelector('[data-testid="rolling-wrap"]')?.textContent).toContain('1')
    await userEvent.click(toggle)
    await settle()
    expect(frame.querySelector('[data-testid="rolling-wrap"]')?.textContent).toContain('2')
    await userEvent.click(toggle)
    await settle()
    expect(frame.querySelector('[data-testid="rolling-wrap"]')?.textContent).toContain('3')
    await userEvent.click(toggle)
    await settle()
    expect(frame.querySelector('[data-testid="rolling-wrap"]')?.textContent).toContain('4')
  })
})

describe('#542 原生 <dialog>.showModal() 内的 Select 与 DropdownMenu', () => {
  test('没打开时不在触发钮旁边留多余节点，使用方的 :last-child 还指着触发钮', async () => {
    const frame = await mount(
      <>
        <footer>
          <DropdownMenu>
            <DropdownMenuTrigger>设置</DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>甲</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </footer>
        <section>
          <ContextMenu>
            <ContextMenuTrigger asChild>
              <button type="button">右键</button>
            </ContextMenuTrigger>
            <ContextMenuContent>
              <ContextMenuItem>乙</ContextMenuItem>
            </ContextMenuContent>
          </ContextMenu>
        </section>
      </>,
    )
    await settle()
    for (const box of ['footer', 'section']) {
      expect(frame.querySelector(`${box} > :last-child`)?.tagName, box).toBe('BUTTON')
    }
  })

  test('鼠标点选与键盘选择 Select 选项生效，且不触发 <dialog> 遮罩关闭', async () => {
    function DialogHarness() {
      const dialogRef = useRef<HTMLDialogElement>(null)
      const [value, setValue] = useState('a')
      const [closed, setClosed] = useState(0)
      useEffect(() => {
        const dialog = dialogRef.current
        if (dialog && !dialog.open) dialog.showModal()
        return () => {
          if (dialog?.open) dialog.close()
        }
      }, [])
      return (
        <dialog
          ref={dialogRef}
          data-testid="native-modal"
          style={{ width: 320, padding: 20 }}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setClosed((n) => n + 1)
              event.currentTarget.close()
            }
          }}
        >
          <Select value={value} onValueChange={setValue}>
            <SelectTrigger aria-label="数据集">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="a">日线行情</SelectItem>
              <SelectItem value="b">分钟行情</SelectItem>
              <SelectItem value="c">复权因子</SelectItem>
            </SelectContent>
          </Select>
          <output data-testid="selected-value">{value}</output>
          <output data-testid="dialog-closed">{closed}</output>
        </dialog>
      )
    }

    await mount(<DialogHarness />)
    await settle()
    const dialog = document.querySelector<HTMLDialogElement>('[data-testid="native-modal"]')!
    expect(dialog.open).toBe(true)

    await userEvent.click(page.getByRole('combobox', { name: '数据集' }))
    await settle()
    const content = document.querySelector('[data-slot="select-content"]')
    expect(content).not.toBeNull()
    expect(dialog.contains(content)).toBe(true)

    await userEvent.click(page.getByRole('option', { name: '分钟行情' }))
    await settle()
    expect(dialog.querySelector('[data-testid="selected-value"]')?.textContent).toBe('b')
    expect(dialog.open).toBe(true)
    expect(dialog.querySelector('[data-testid="dialog-closed"]')?.textContent).toBe('0')

    await userEvent.keyboard('{ArrowDown}')
    await settle()
    await userEvent.keyboard('{ArrowDown}{Enter}')
    await settle()
    expect(dialog.querySelector('[data-testid="selected-value"]')?.textContent).toBe('c')
    expect(dialog.open).toBe(true)
  })

  test('原生 <dialog>.showModal() 内的 DropdownMenu 也可正常点击且挂在 dialog 内', async () => {
    function MenuDialogHarness() {
      const dialogRef = useRef<HTMLDialogElement>(null)
      const [picked, setPicked] = useState('none')
      useEffect(() => {
        const dialog = dialogRef.current
        if (dialog && !dialog.open) dialog.showModal()
        return () => {
          if (dialog?.open) dialog.close()
        }
      }, [])
      return (
        <dialog
          ref={dialogRef}
          data-testid="menu-modal"
          style={{ width: 320, padding: 20 }}
          onClick={(event) => {
            if (event.target === event.currentTarget) event.currentTarget.close()
          }}
        >
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button type="button">更多操作</button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onSelect={() => setPicked('export')}>导出数据</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <output data-testid="menu-picked">{picked}</output>
        </dialog>
      )
    }

    await mount(<MenuDialogHarness />)
    await settle()
    const dialog = document.querySelector<HTMLDialogElement>('[data-testid="menu-modal"]')!
    expect(dialog.open).toBe(true)
    await userEvent.click(page.getByRole('button', { name: '更多操作' }))
    await settle()
    const menu = document.querySelector('[data-slot="dropdown-menu-content"]')
    expect(menu).not.toBeNull()
    expect(dialog.contains(menu)).toBe(true)
    await userEvent.click(page.getByRole('menuitem', { name: '导出数据' }))
    await settle()
    expect(dialog.querySelector('[data-testid="menu-picked"]')?.textContent).toBe('export')
    expect(dialog.open).toBe(true)
  })

  test('原生 <dialog>.showModal() 内的 ContextMenu 右键可点且挂在 dialog 内', async () => {
    function ContextDialogHarness() {
      const dialogRef = useRef<HTMLDialogElement>(null)
      const [picked, setPicked] = useState('none')
      useEffect(() => {
        const dialog = dialogRef.current
        if (dialog && !dialog.open) dialog.showModal()
        return () => {
          if (dialog?.open) dialog.close()
        }
      }, [])
      return (
        <dialog
          ref={dialogRef}
          data-testid="ctx-modal"
          style={{ width: 320, padding: 20 }}
          onClick={(event) => {
            if (event.target === event.currentTarget) event.currentTarget.close()
          }}
        >
          <ContextMenu>
            <ContextMenuTrigger asChild>
              <div data-testid="ctx-target" style={{ padding: 12 }}>
                右键目标区
              </div>
            </ContextMenuTrigger>
            <ContextMenuContent>
              <ContextMenuItem onSelect={() => setPicked('copy')}>复制数值</ContextMenuItem>
            </ContextMenuContent>
          </ContextMenu>
          <output data-testid="ctx-picked">{picked}</output>
        </dialog>
      )
    }

    await mount(<ContextDialogHarness />)
    await settle()
    const dialog = document.querySelector<HTMLDialogElement>('[data-testid="ctx-modal"]')!
    expect(dialog.open).toBe(true)
    const target = dialog.querySelector('[data-testid="ctx-target"]')!
    target.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 80, clientY: 80 }))
    await settle()
    const menu = document.querySelector('[data-slot="context-menu-content"]')
    expect(menu).not.toBeNull()
    expect(dialog.contains(menu)).toBe(true)
    await userEvent.click(page.getByRole('menuitem', { name: '复制数值' }))
    await settle()
    expect(dialog.querySelector('[data-testid="ctx-picked"]')?.textContent).toBe('copy')
    expect(dialog.open).toBe(true)
  })

  test('原生 <dialog>.showModal() 内的 Popover 可点击内部按钮且不误关 dialog', async () => {
    function PopoverDialogHarness() {
      const dialogRef = useRef<HTMLDialogElement>(null)
      const [hits, setHits] = useState(0)
      useEffect(() => {
        const dialog = dialogRef.current
        if (dialog && !dialog.open) dialog.showModal()
        return () => {
          if (dialog?.open) dialog.close()
        }
      }, [])
      return (
        <dialog
          ref={dialogRef}
          data-testid="pop-modal"
          style={{ width: 320, padding: 20 }}
          onClick={(event) => {
            if (event.target === event.currentTarget) event.currentTarget.close()
          }}
        >
          <Popover>
            <PopoverTrigger asChild>
              <button type="button">打开说明</button>
            </PopoverTrigger>
            <PopoverContent>
              <button type="button" onClick={() => setHits((n) => n + 1)}>
                弹层确认
              </button>
            </PopoverContent>
          </Popover>
          <output data-testid="pop-hits">{hits}</output>
        </dialog>
      )
    }

    await mount(<PopoverDialogHarness />)
    await settle()
    const dialog = document.querySelector<HTMLDialogElement>('[data-testid="pop-modal"]')!
    expect(dialog.open).toBe(true)
    await userEvent.click(page.getByRole('button', { name: '打开说明' }))
    await settle()
    await userEvent.click(page.getByRole('button', { name: '弹层确认' }))
    await settle()
    expect(dialog.querySelector('[data-testid="pop-hits"]')?.textContent).toBe('1')
    expect(dialog.open).toBe(true)
  })

  test('SelectContent 支持显式 container 覆盖挂载容器', async () => {
    function ExplicitContainerHarness() {
      const [host, setHost] = useState<HTMLDivElement | null>(null)
      return (
        <div>
          <div ref={setHost} data-testid="custom-portal-host" />
          <Select defaultValue="a" open>
            <SelectTrigger aria-label="显式容器下拉">
              <SelectValue />
            </SelectTrigger>
            <SelectContent container={host}>
              <SelectItem value="a">选项甲</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )
    }

    const frame = await mount(<ExplicitContainerHarness />)
    await settle()
    const host = frame.querySelector('[data-testid="custom-portal-host"]')!
    const content = document.querySelector('[data-slot="select-content"]')
    expect(content).not.toBeNull()
    expect(host.contains(content)).toBe(true)
  })
})

describe('#565 Combobox 截框末项 1d 不裁切', () => {
  test('OpenFrame(240×236) 内全部 4 个选项完整落在框内', async () => {
    const frame = await mount(
      <OpenFrame width={240} height={236}>
        <Combobox open>
          <ComboboxTrigger aria-label="Timeframe">
            <span>1h</span>
          </ComboboxTrigger>
          <ComboboxContent label="Search timeframes">
            <ComboboxInput placeholder="Search" />
            <ComboboxList>
              <ComboboxEmpty>No match</ComboboxEmpty>
              {['1m', '5m', '1h', '1d'].map((frameLabel) => (
                <ComboboxItem key={frameLabel} value={frameLabel} selected={frameLabel === '1h'} onSelect={() => {}}>
                  {frameLabel}
                </ComboboxItem>
              ))}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </OpenFrame>,
    )
    await settle()
    const box = frame.querySelector('.shot-open')!.getBoundingClientRect()
    const options = [...frame.querySelectorAll('[role="option"]')]
    expect(options.length).toBe(4)
    for (const option of options) {
      const rect = option.getBoundingClientRect()
      expect(rect.bottom).toBeLessThanOrEqual(box.bottom + 0.5)
    }
  })
})

describe('RC-8 HeatTerrain sr-only 表格不撑出横向溢出', () => {
  test('HeatTerrain 渲染后文档无横向溢出', async () => {
    const frame = await mount(
      <div style={{ paddingLeft: 40, width: 420, boxSizing: 'border-box' }}>
        <HeatTerrainUsage />
      </div>,
    )
    await settle()
    const table = frame.querySelector('.sr-only table') as HTMLTableElement | null
    expect(table).not.toBeNull()
    const srWrap = table!.parentElement as HTMLElement
    expect(srWrap!.getBoundingClientRect().width).toBeLessThanOrEqual(2)
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth)
  })
})

describe('RC-9 Sparkline 极值标签与末值标签不重叠', () => {
  test('末点为最高点且同时展示 extremeLabels 与 lastLabel 时无文字重叠', async () => {
    const frame = await mount(
      <div style={{ width: 280 }}>
        <Sparkline
          values={[4512, 4560, 4590, 4620, 4665.71]}
          width={260}
          height={56}
          showExtremes
          extremeLabels={['4,665.71', '4,512.00']}
          lastLabel="4,665.71"
          label="上证指数"
        />
      </div>,
    )
    await settle()
    const texts = [...frame.querySelectorAll('svg text')].map((el) => ({
      text: el.textContent?.trim() ?? '',
      rect: el.getBoundingClientRect(),
    }))
    expect(texts.length).toBeGreaterThanOrEqual(2)
    for (let i = 0; i < texts.length; i++) {
      for (let j = i + 1; j < texts.length; j++) {
        const a = texts[i]!.rect
        const b = texts[j]!.rect
        const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left)
        const oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
        expect(ox > 1 && oy > 1).toBe(false)
      }
    }
  })
})

describe('#627 KatanaUI Dialog 与 Popover 顶层内的 Select 与 DropdownMenu', () => {
  test('KatanaUI <Dialog>（overflow-hidden + translate）内的 Select 不被裁切偏移、升入顶层且不误关 Dialog', async () => {
    function KatanaDialogSelectHarness() {
      const [open, setOpen] = useState(true)
      const [value, setValue] = useState('a')
      return (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent style={{ width: 280, height: 130 }}>
            <DialogHeader>
              <DialogTitle>顶层设置</DialogTitle>
            </DialogHeader>
            <DialogBody>
              <Select value={value} onValueChange={setValue}>
                <SelectTrigger aria-label="周期">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="a">1 分钟</SelectItem>
                  <SelectItem value="b">5 分钟</SelectItem>
                  <SelectItem value="c">15 分钟</SelectItem>
                  <SelectItem value="d">1 小时</SelectItem>
                  <SelectItem value="e">日线</SelectItem>
                </SelectContent>
              </Select>
              <output data-testid="kd-selected">{value}</output>
              <output data-testid="kd-open">{String(open)}</output>
            </DialogBody>
          </DialogContent>
        </Dialog>
      )
    }

    await mount(<KatanaDialogSelectHarness />)
    await settle()
    const dialogEl = document.querySelector<HTMLElement>('[data-slot="dialog-content"]')!
    expect(dialogEl).not.toBeNull()
    const trigger = page.getByRole('combobox', { name: '周期' })
    const triggerEl = document.querySelector<HTMLElement>('[data-slot="select-trigger"]')!
    const triggerRect = triggerEl.getBoundingClientRect()

    await userEvent.click(trigger)
    await settle()

    const content = document.querySelector<HTMLElement>('[data-slot="select-content"]')
    expect(content).not.toBeNull()
    expect(dialogEl.contains(content)).toBe(true)
    const wrapper = content!.closest<HTMLElement>('[data-radix-popper-content-wrapper]')
    expect(wrapper?.matches(':popover-open')).toBe(true)

    const contentRect = content!.getBoundingClientRect()
    expect(Math.abs(contentRect.left - triggerRect.left)).toBeLessThan(24)

    await userEvent.click(page.getByRole('option', { name: '日线' }))
    await settle()
    expect(document.querySelector('[data-testid="kd-selected"]')?.textContent).toBe('e')
    expect(document.querySelector('[data-testid="kd-open"]')?.textContent).toBe('true')
  })

  test('KatanaUI <Dialog> 内的 DropdownMenu 升入顶层可点击且不误关 Dialog', async () => {
    function KatanaDialogMenuHarness() {
      const [open, setOpen] = useState(true)
      const [picked, setPicked] = useState('none')
      return (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent style={{ width: 280, height: 130 }}>
            <DialogHeader>
              <DialogTitle>模板</DialogTitle>
            </DialogHeader>
            <DialogBody>
              <DropdownMenu modal={false}>
                <DropdownMenuTrigger asChild>
                  <button type="button">从模板新建</button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuItem onSelect={() => setPicked('grid')}>多图网格</DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => setPicked('dom')}>盘口终端</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <output data-testid="kdm-picked">{picked}</output>
              <output data-testid="kdm-open">{String(open)}</output>
            </DialogBody>
          </DialogContent>
        </Dialog>
      )
    }

    await mount(<KatanaDialogMenuHarness />)
    await settle()
    const dialogEl = document.querySelector<HTMLElement>('[data-slot="dialog-content"]')!
    const triggerEl = document.querySelector<HTMLElement>('[data-slot="dropdown-menu-trigger"]')!
    const triggerRect = triggerEl.getBoundingClientRect()

    await userEvent.click(page.getByRole('button', { name: '从模板新建' }))
    await settle()

    const menu = document.querySelector<HTMLElement>('[data-slot="dropdown-menu-content"]')
    expect(menu).not.toBeNull()
    expect(dialogEl.contains(menu)).toBe(true)
    const wrapper = menu!.closest<HTMLElement>('[data-radix-popper-content-wrapper]')
    expect(wrapper?.matches(':popover-open')).toBe(true)
    expect(Math.abs(menu!.getBoundingClientRect().left - triggerRect.left)).toBeLessThan(24)

    await userEvent.click(page.getByRole('menuitem', { name: '盘口终端' }))
    await settle()
    expect(document.querySelector('[data-testid="kdm-picked"]')?.textContent).toBe('dom')
    expect(document.querySelector('[data-testid="kdm-open"]')?.textContent).toBe('true')
  })

  test('KatanaUI <Popover>（[popover] 顶层）内的 DropdownMenu 挂入 popover 并升入顶层，点击不误关外层 Popover', async () => {
    function PopoverMenuHarness() {
      const [popOpen, setPopOpen] = useState(false)
      const [picked, setPicked] = useState('none')
      return (
        <div>
          <Popover open={popOpen} onOpenChange={setPopOpen}>
            <PopoverTrigger asChild>
              <button type="button">打开面板设置</button>
            </PopoverTrigger>
            <PopoverContent style={{ width: 220, overflow: 'hidden' }}>
              <DropdownMenu modal={false}>
                <DropdownMenuTrigger asChild>
                  <button type="button">设置对象</button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuItem onSelect={() => setPicked('main')}>主图</DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => setPicked('ema')}>EMA 均线</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <output data-testid="pm-picked">{picked}</output>
            </PopoverContent>
          </Popover>
          <output data-testid="pm-open">{String(popOpen)}</output>
        </div>
      )
    }

    await mount(<PopoverMenuHarness />)
    await settle()
    await userEvent.click(page.getByRole('button', { name: '打开面板设置' }))
    await settle()

    const popoverEl = document.querySelector<HTMLElement>('[data-slot="popover-content"]')!
    expect(popoverEl).not.toBeNull()
    const triggerEl = document.querySelector<HTMLElement>('[data-slot="dropdown-menu-trigger"]')!
    const triggerRect = triggerEl.getBoundingClientRect()

    await userEvent.click(page.getByRole('button', { name: '设置对象' }))
    await settle()

    const menu = document.querySelector<HTMLElement>('[data-slot="dropdown-menu-content"]')
    expect(menu).not.toBeNull()
    expect(popoverEl.contains(menu)).toBe(true)
    const wrapper = menu!.closest<HTMLElement>('[data-radix-popper-content-wrapper]')
    expect(wrapper?.matches(':popover-open')).toBe(true)
    expect(Math.abs(menu!.getBoundingClientRect().left - triggerRect.left)).toBeLessThan(24)

    await userEvent.click(page.getByRole('menuitem', { name: 'EMA 均线' }))
    await settle()
    expect(document.querySelector('[data-testid="pm-picked"]')?.textContent).toBe('ema')
    expect(document.querySelector('[data-testid="pm-open"]')?.textContent).toBe('true')
  })
})
