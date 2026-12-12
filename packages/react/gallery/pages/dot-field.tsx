// SPDX-License-Identifier: MIT
// DotField 点阵场的演示：预设一排、图案目录（布局与点形可换）、进度与电平、站牌文字。数据与文字都是演示用的。
import { useState } from 'react'
import {
  DOT_FIELD_PRESET_NAMES,
  DOT_LAYOUTS,
  DOT_PATTERN_NAMES,
  DOT_SHAPES,
  DotField,
  Input,
  Slider,
  ToggleGroup,
  ToggleGroupItem,
  type DotLayout,
  type DotShape,
} from '../../src/index'
import { Cell, Row } from './parts'

const PRESET_LABEL: Record<string, string> = {
  loading: '加载',
  idle: '待命',
  connecting: '连交易所',
  syncing: '同步',
  thinking: 'Agent 在想',
  streaming: '行情在流',
  typing: '在输入',
  live: '实时心跳',
  progress: '进度',
  'progress-ring': '进度环',
  done: '完成',
  error: '出错',
  departures: '站牌',
  life: '生命游戏',
}

export function DotFieldDemo() {
  const [layout, setLayout] = useState<DotLayout>('circle')
  const [shape, setShape] = useState<DotShape>('square')
  const [value, setValue] = useState(0.62)
  const [level, setLevel] = useState(0.7)
  const [text, setText] = useState('BTC-USDT 97,420.5 +2.31%')
  return (
    <>
      <Row name="预设">
        {DOT_FIELD_PRESET_NAMES.map((preset) => (
          <Cell key={preset} name={`${PRESET_LABEL[preset] ?? preset} · ${preset}`}>
            <DotField
              preset={preset}
              value={preset.startsWith('progress') ? value : undefined}
              text={preset === 'departures' ? 'SYNC 14:32' : undefined}
              label={PRESET_LABEL[preset] ?? preset}
            />
          </Cell>
        ))}
      </Row>
      <Row name="布局">
        <ToggleGroup
          size="sm"
          value={layout}
          onValueChange={(next) => next && setLayout(next as DotLayout)}
          aria-label="布局"
        >
          {DOT_LAYOUTS.map((item) => (
            <ToggleGroupItem key={item} value={item}>
              {item}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </Row>
      <Row name="点形">
        <ToggleGroup
          size="sm"
          value={shape}
          onValueChange={(next) => next && setShape(next as DotShape)}
          aria-label="点形"
        >
          {DOT_SHAPES.map((item) => (
            <ToggleGroupItem key={item} value={item}>
              {item}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </Row>
      <Row name="图案目录">
        {DOT_PATTERN_NAMES.map((pattern) => (
          <Cell key={pattern} name={pattern}>
            <DotField
              pattern={pattern}
              layout={layout}
              shape={shape}
              cols={layout === 'bar' || layout === 'capsule' ? 18 : 11}
              rows={layout === 'bar' || layout === 'capsule' ? 7 : 11}
              text={pattern === 'text' ? 'K' : undefined}
              label={`图案：${pattern}`}
            />
          </Cell>
        ))}
      </Row>
      <Row name="进度与电平">
        <DotField preset="progress" value={value} label="回补历史数据" />
        <DotField preset="progress-ring" value={value} label="回补历史数据" />
        <DotField preset="streaming" level={level} render="size" label="电平" />
        <div className="gal-orb-level">
          <span>进度 {Math.round(value * 100)}%</span>
          <Slider
            value={[value]}
            min={0}
            max={1}
            step={0.01}
            onValueChange={(next) => setValue(next[0] ?? 0)}
            thumbLabels={['进度']}
          />
          <span>电平</span>
          <Slider
            value={[level]}
            min={0}
            max={1}
            step={0.05}
            onValueChange={(next) => setLevel(next[0] ?? 0)}
            thumbLabels={['电平']}
          />
        </div>
      </Row>
      <Row name="站牌文字">
        <DotField preset="departures" text={text} cols={48} label={text} />
        <Input
          value={text}
          onChange={(event) => setText(event.target.value)}
          aria-label="站牌文字"
          style={{ width: 240 }}
        />
      </Row>
      <p className="gal-note">
        一个引擎：25 个图案 × 7 种布局 × 8 种点形，常用搭配收成 14
        个预设。全页共用一个动画循环，不在视口里的不画；减少动态时每个图案停在最能读出意思的一帧，进度照常跟着变。
      </p>
    </>
  )
}
