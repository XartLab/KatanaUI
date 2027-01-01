// SPDX-License-Identifier: MIT
// RC-2 密度令牌回归（#589）：接上 --k-size-base / --k-size-row 的基础件，
// 在默认 medium 密度下高度与改前完全相等（Δ = 0px），且 high < medium < low 严格单调。
import { afterEach, describe, expect, test } from 'vite-plus/test'
import {
  Combobox,
  ComboboxContent,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Input,
  InputGroup,
  InputGroupAddon,
  Menubar,
  MenubarMenu,
  MenubarTrigger,
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuTrigger,
  NavigationMenuList,
  Pagination,
  SearchField,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Slider,
  Tabs,
  TabsList,
  TabsTrigger,
  ToggleGroup,
  ToggleGroupItem,
} from '../src/index.ts'
import { mount } from './render.tsx'

const DENSITIES = ['high', 'medium', 'low'] as const
type Density = (typeof DENSITIES)[number]

const waitFrame = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())))

async function setDensity(density: Density) {
  document.documentElement.dataset.density = density
  await waitFrame()
}

function heightOf(selector: string): number {
  const el = document.querySelector<HTMLElement>(selector)
  if (!el) throw new Error(`未找到元素：${selector}`)
  return el.offsetHeight
}

afterEach(() => {
  delete document.documentElement.dataset.density
  delete document.documentElement.dataset.theme
})

describe('RC-2 密度令牌：medium 零偏差且 high < medium < low', () => {
  test('核心表单、导航与分段基础件随 data-density 缩放且 medium 保持原像素高度', async () => {
    await mount(
      <div className="flex w-[420px] flex-col gap-3 p-4">
        <Input data-testid="inp-md" placeholder="默认输入" />
        <Input data-testid="inp-sm" size="sm" placeholder="紧凑输入" />
        <Input data-testid="inp-cap" caption="代码" unit="股" defaultValue="600519" />
        <Input data-testid="inp-float" floatingLabel="委托价" />
        <InputGroup data-testid="inp-grp">
          <InputGroupAddon>¥</InputGroupAddon>
          <Input placeholder="金额" />
        </InputGroup>
        <SearchField data-testid="sf-md" label="搜索" />
        <SearchField data-testid="sf-sm" size="sm" label="小搜索" />
        <SearchField data-testid="sf-lg" size="lg" label="大搜索" />
        <Select defaultValue="a">
          <SelectTrigger data-testid="sel-trig">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="a">选项甲</SelectItem>
          </SelectContent>
        </Select>
        <Menubar data-testid="mb">
          <MenubarMenu>
            <MenubarTrigger data-testid="mb-trig">文件</MenubarTrigger>
          </MenubarMenu>
        </Menubar>
        <NavigationMenu>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger data-testid="nav-trig">总览</NavigationMenuTrigger>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
        <Tabs defaultValue="t1">
          <TabsList data-testid="tabs-def">
            <TabsTrigger data-testid="tab-trig" value="t1">
              持仓
            </TabsTrigger>
            <TabsTrigger value="t2">委托</TabsTrigger>
          </TabsList>
        </Tabs>
        <Tabs defaultValue="l1">
          <TabsList data-testid="tabs-line" variant="line">
            <TabsTrigger value="l1">成交</TabsTrigger>
          </TabsList>
        </Tabs>
        <ToggleGroup size="sm" value="d" onValueChange={() => {}}>
          <ToggleGroupItem data-testid="tg-sm" value="d">
            日线
          </ToggleGroupItem>
          <ToggleGroupItem value="w">周线</ToggleGroupItem>
        </ToggleGroup>
        <Slider data-testid="slider" value={[50]} max={100} />
        <Pagination
          page={5}
          totalPages={10}
          onPageChange={() => {}}
          labels={{ nav: '分页', previous: '上一页', next: '下一页', page: (n) => `第 ${n} 页` }}
        />
      </div>,
    )

    const cases: Array<{ name: string; selector: string; expected: Record<Density, number> }> = [
      { name: 'Input md', selector: '[data-testid="inp-md"]', expected: { high: 26, medium: 30, low: 36 } },
      { name: 'Input caption box', selector: '[data-slot="input-box"]', expected: { high: 26, medium: 30, low: 36 } },
      { name: 'InputGroup', selector: '[data-testid="inp-grp"]', expected: { high: 26, medium: 30, low: 36 } },
      {
        name: 'SearchField md',
        selector: '[data-slot="input-group"][data-size="md"]',
        expected: { high: 26, medium: 30, low: 36 },
      },
      { name: 'SelectTrigger', selector: '[data-testid="sel-trig"]', expected: { high: 26, medium: 30, low: 36 } },
      { name: 'Menubar', selector: '[data-testid="mb"]', expected: { high: 26, medium: 30, low: 36 } },
      { name: 'MenubarTrigger', selector: '[data-testid="mb-trig"]', expected: { high: 20, medium: 24, low: 30 } },
      {
        name: 'NavigationMenuTrigger',
        selector: '[data-testid="nav-trig"]',
        expected: { high: 26, medium: 30, low: 36 },
      },
      { name: 'TabsTrigger', selector: '[data-testid="tab-trig"]', expected: { high: 24, medium: 28, low: 36 } },
      { name: 'TabsList default', selector: '[data-testid="tabs-def"]', expected: { high: 28, medium: 32, low: 40 } },
      { name: 'TabsList line', selector: '[data-testid="tabs-line"]', expected: { high: 28, medium: 32, low: 40 } },
      { name: 'ToggleGroupItem sm', selector: '[data-testid="tg-sm"]', expected: { high: 24, medium: 28, low: 36 } },
      { name: 'Slider', selector: '[data-testid="slider"]', expected: { high: 24, medium: 28, low: 36 } },
      {
        name: 'PaginationEllipsis',
        selector: '[data-slot="pagination"] li[aria-hidden="true"]',
        expected: { high: 24, medium: 28, low: 36 },
      },
      // B 类显式档位不受 InputGroup/Input md 改动影响
      { name: 'Input sm (untouched)', selector: '[data-testid="inp-sm"]', expected: { high: 26, medium: 26, low: 26 } },
      {
        name: 'SearchField sm (untouched)',
        selector: '[data-slot="input-group"][data-size="sm"]',
        expected: { high: 26, medium: 26, low: 26 },
      },
      {
        name: 'SearchField lg (untouched)',
        selector: '[data-slot="input-group"][data-size="lg"]',
        expected: { high: 36, medium: 36, low: 36 },
      },
    ]

    for (const d of DENSITIES) {
      await setDensity(d)
      for (const c of cases) {
        expect(heightOf(c.selector), `${c.name} @ ${d}`).toBe(c.expected[d])
      }
      // 浮动标签在三档密度下都应垂直居中于输入框内
      const floatInput = document.querySelector<HTMLElement>('[data-testid="inp-float"]')!
      const floatLabel = document.querySelector<HTMLElement>('[data-slot="input-float"] label')!
      const ir = floatInput.getBoundingClientRect()
      const lr = floatLabel.getBoundingClientRect()
      const inputCenter = ir.top + ir.height / 2
      const labelCenter = lr.top + lr.height / 2
      expect(Math.abs(labelCenter - inputCenter), `Input floatingLabel center @ ${d}`).toBeLessThanOrEqual(1.5)
    }
  })

  test('菜单项在默认主题与 Console 主题下都随密度缩放且 medium 保持原像素高度', async () => {
    await mount(
      <DropdownMenu open>
        <DropdownMenuTrigger>打开菜单</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem data-testid="menu-item">编辑条件</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    )

    // 默认主题（Graphite）：原 32px -> 28 / 32 / 38
    delete document.documentElement.dataset.theme
    for (const [d, exp] of [
      ['high', 28],
      ['medium', 32],
      ['low', 38],
    ] as const) {
      await setDensity(d)
      expect(heightOf('[data-testid="menu-item"]'), `MenuItem default theme @ ${d}`).toBe(exp)
    }

    // Console 主题：原 30px -> 26 / 30 / 36
    document.documentElement.dataset.theme = 'console'
    for (const [d, exp] of [
      ['high', 26],
      ['medium', 30],
      ['low', 36],
    ] as const) {
      await setDensity(d)
      expect(heightOf('[data-testid="menu-item"]'), `MenuItem console theme @ ${d}`).toBe(exp)
    }
  })

  test('ComboboxItem 带说明行在 Console 主题下最小高随 --k-size-base 走', async () => {
    document.documentElement.dataset.theme = 'console'
    await mount(
      <Combobox open onOpenChange={() => {}}>
        <ComboboxTrigger data-testid="cb-trig">选择标的</ComboboxTrigger>
        <ComboboxContent label="选择标的">
          <ComboboxList>
            <ComboboxItem data-testid="cb-item" value="a" description="副标题说明">
              主选项
            </ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    )
    for (const [d, exp] of [
      ['high', '26px'],
      ['medium', '30px'],
      ['low', '36px'],
    ] as const) {
      await setDensity(d)
      expect(heightOf('[data-testid="cb-trig"]'), `ComboboxTrigger @ ${d}`).toBe(Number.parseInt(exp, 10))
      const el = document.querySelector<HTMLElement>('[data-testid="cb-item"]')!
      expect(getComputedStyle(el).minHeight, `ComboboxItem minHeight @ ${d}`).toBe(exp)
    }
  })
})
