// SPDX-License-Identifier: MIT
// MotionPreference 的演示：三档开关（full 默认 / reduce / system）与按下手感（下沉 2px、顶边高光消失）。在下面按住按钮、开弹层、切页签看差别。
import { useState } from 'react'
import {
  Button,
  ChipGroup,
  MotionPreference,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Tabs,
  TabsList,
  TabsTrigger,
  ToggleGroup,
  ToggleGroupItem,
  useMotionReduced,
  type MotionPreferenceValue,
} from '../../src/index'
import { MotionPreferenceUsage } from '../usage/MotionPreferenceUsage.tsx'

function Readout() {
  return <p className="gal-note">useMotionReduced() = {String(useMotionReduced())}</p>
}

export function MotionPreferenceDemo() {
  const [value, setValue] = useState<MotionPreferenceValue>('full')
  const [chips, setChips] = useState<string[]>(['a'])
  return (
    <div className="gal-stack">
      <MotionPreferenceUsage />
      <p className="gal-note">
        切换三档后按住下面的件：full 下沉 2px；reduce 不沉、只有顶边高光消失，弹层只淡入；system
        跟本机的「减少动态效果」设置。
      </p>
      <ToggleGroup
        aria-label="减少动态效果"
        value={value}
        onValueChange={(next: string) => next && setValue(next as MotionPreferenceValue)}
      >
        <ToggleGroupItem value="full">full（默认）</ToggleGroupItem>
        <ToggleGroupItem value="reduce">reduce</ToggleGroupItem>
        <ToggleGroupItem value="system">system</ToggleGroupItem>
      </ToggleGroup>
      <MotionPreference value={value}>
        <div className="gal-stack" data-testid="motion-preference-demo">
          <Readout />
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <Button>默认</Button>
            <Button variant="primary">主按钮</Button>
            <Button variant="ghost">ghost</Button>
            <Popover>
              <PopoverTrigger asChild>
                <Button>开弹层</Button>
              </PopoverTrigger>
              <PopoverContent>弹层从触发处升起；减少时只淡入。</PopoverContent>
            </Popover>
          </div>
          <ChipGroup
            label="示例芯片"
            items={[
              { value: 'a', label: '自选' },
              { value: 'b', label: '持仓' },
            ]}
            value={chips}
            onValueChange={setChips}
          />
          <Tabs defaultValue="1">
            <TabsList aria-label="示例页签">
              <TabsTrigger value="1">日线</TabsTrigger>
              <TabsTrigger value="2">周线</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </MotionPreference>
    </div>
  )
}
