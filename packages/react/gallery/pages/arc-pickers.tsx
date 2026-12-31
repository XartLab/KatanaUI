// SPDX-License-Identifier: MIT
import { useId, useState } from 'react'
import {
  AiPromptInput,
  ColorPicker,
  MentionInput,
  mentionsToText,
  SearchField,
  TimePicker,
  type ColorPickerLabels,
  type MentionSource,
  type MentionValue,
} from '../../src/index.ts'
import { Row } from './parts.tsx'

// 品种名与代码是公开事实，策略名是编的。

const NAMES = ['贵州茅台 600519', '宁德时代 300750', '比亚迪 002594', '招商银行 600036', '中芯国际 688981']

export function SearchFieldDemo() {
  const [query, setQuery] = useState('6')
  const [submitted, setSubmitted] = useState('')
  const [listQuery, setListQuery] = useState('')
  const [picked, setPicked] = useState('')
  const listId = useId()
  const hits = NAMES.filter((name) => name.includes(query.trim()))
  const listHits = NAMES.filter((name) => name.includes(listQuery.trim()))
  return (
    <>
      <Row name="独立框 · 带清除、计数与回车提交">
        <div style={{ width: 260 }}>
          <SearchField
            label="搜索自选"
            value={query}
            onValueChange={setQuery}
            onSubmit={setSubmitted}
            labels={{ clear: '清空搜索' }}
            trailing={query ? <span className="k-text-caption tabular-nums">{hits.length} 条</span> : null}
          />
        </div>
        <output data-testid="search-field-hits">{hits.join('、') || '没有匹配'}</output>
        {submitted ? <output data-testid="search-field-submitted">已提交：{submitted}</output> : null}
      </Row>
      <Row name="列表首行（ghost）· 上下键进入列表">
        <div
          style={{ width: 260 }}
          className="overflow-hidden rounded-[var(--radius-overlay)] border border-(color:--k-separable-primary-borderColor) bg-(--k-container-primary-background)"
        >
          <SearchField
            variant="ghost"
            label="筛选列表品种"
            value={listQuery}
            onValueChange={setListQuery}
            aria-controls={listId}
            labels={{ clear: '清空列表搜索' }}
          />
          <ul id={listId} aria-label="匹配品种" className="m-0 list-none p-1">
            {listHits.map((name) => (
              <li key={name}>
                <button
                  type="button"
                  onClick={() => setPicked(name)}
                  className="k-press-flat k-text-data flex h-7 w-full cursor-pointer items-center rounded-[var(--radius-inner)] border-0 bg-transparent px-2 text-left text-(color:--k-content-primary-foreground) hover:bg-(--k-actionable-subtle-background-hover)"
                >
                  {name}
                </button>
              </li>
            ))}
            {listHits.length === 0 ? (
              <li className="k-text-caption px-2 py-1.5 text-(color:--k-content-secondary-foreground)">没有匹配</li>
            ) : null}
          </ul>
        </div>
        {picked ? <output data-testid="search-field-picked">已选：{picked}</output> : null}
      </Row>
      <Row name="三种高度（sm 26 · md 30 · lg 36）">
        <div style={{ width: 160 }}>
          <SearchField label="小号搜索" size="sm" labels={{ clear: '清空小号' }} />
        </div>
        <div style={{ width: 160 }}>
          <SearchField label="中号搜索" size="md" labels={{ clear: '清空中号' }} />
        </div>
        <div style={{ width: 160 }}>
          <SearchField label="大号搜索" size="lg" labels={{ clear: '清空大号' }} />
        </div>
      </Row>
      <Row name="不带清除 · 禁用">
        <div style={{ width: 180 }}>
          <SearchField label="搜索指标" size="sm" />
        </div>
        <div style={{ width: 180 }}>
          <SearchField label="搜索指标（禁用）" defaultValue="MACD" disabled labels={{ clear: '清空' }} />
        </div>
        <div style={{ width: 180 }}>
          <SearchField
            variant="ghost"
            label="列表首行（禁用）"
            defaultValue="沪深300"
            disabled
            labels={{ clear: '清空' }}
          />
        </div>
      </Row>
      <Row name="最坏情况：窄格里的长词">
        <div style={{ width: 120 }}>
          <SearchField
            label="窄格搜索"
            defaultValue="*ST 某某某某科技股份有限公司 0.00000001"
            labels={{ clear: '清空窄格' }}
            trailing={<span className="k-text-caption tabular-nums">9999+</span>}
          />
        </div>
      </Row>
    </>
  )
}

const TIME_LABELS = { pick: '选时刻', list: '可选时刻' }

export function TimePickerDemo() {
  const [time, setTime] = useState('09:31')
  return (
    <>
      <Row name="条件单触发时刻（09:30 – 15:00，每 5 分钟）">
        <TimePicker
          label="触发时刻"
          value={time}
          onValueChange={setTime}
          range={{ min: '09:30', max: '15:00', step: 5 }}
          labels={TIME_LABELS}
          locale="zh-CN"
        />
        <output data-testid="time-picker-value">{time || '没填完'}</output>
      </Row>
      <Row name="夜盘跨零点（21:00 – 02:30）">
        <TimePicker
          label="夜盘时刻"
          defaultValue="00:00"
          range={{ min: '21:00', max: '02:30', step: 30 }}
          labels={{ pick: '选夜盘时刻', list: '夜盘可选时刻' }}
          locale="zh-CN"
        />
      </Row>
      <Row name="最坏情况：范围外、没填、每分钟一格、禁用">
        <TimePicker
          label="范围外"
          defaultValue="16:20"
          range={{ min: '09:30', max: '15:00' }}
          labels={{ pick: '选范围外的时刻', list: '范围外可选时刻' }}
          locale="zh-CN"
        />
        <TimePicker
          label="空"
          size="sm"
          range={{ step: 1 }}
          labels={{ pick: '选空的时刻', list: '每分钟' }}
          locale="zh-CN"
        />
        <TimePicker
          label="禁用"
          defaultValue="14:55"
          disabled
          labels={{ pick: '选禁用的时刻', list: '禁用可选时刻' }}
          locale="zh-CN"
        />
      </Row>
    </>
  )
}

const COLOR_LABELS: ColorPickerLabels = {
  area: '饱和度与明度',
  areaValue: (saturation, brightness) => `饱和度 ${saturation}%，明度 ${brightness}%`,
  hue: '色相',
  alpha: '不透明度',
  input: '颜色值',
  format: (name) => `写法 ${name}，点一下换一种`,
  eyeDropper: '从屏幕上取色',
  swatches: '存下的颜色',
  save: '存下当前颜色',
  contrast: { caption: '与图表底色', AAA: '很清楚', AA: '清楚', large: '只够粗线', fail: '看不清' },
}

export function ColorPickerDemo() {
  const [ma, setMa] = useState('#eebd30')
  const [saved, setSaved] = useState(['#eebd30', '#5fae8c', '#f2607c', '#6ea8fe'])
  return (
    <>
      <Row name="均线颜色：可存色、看对比度">
        <ColorPicker
          label="MA20"
          value={ma}
          onValueChange={setMa}
          background="#101010"
          swatches={saved}
          onSwatchesChange={setSaved}
          labels={COLOR_LABELS}
        />
        <svg width="120" height="30" aria-hidden="true">
          <polyline points="0,24 24,18 48,21 72,9 96,12 120,4" fill="none" stroke={ma} strokeWidth="2" />
        </svg>
        <output data-testid="color-picker-value">{ma}</output>
      </Row>
      <Row name="固定预设 · 只画色块 · 禁用">
        <ColorPicker
          label="成交量"
          defaultValue="#5fae8c80"
          swatches={['#5fae8c', '#f2607c']}
          labels={{ ...COLOR_LABELS, contrast: undefined }}
        />
        <ColorPicker label="布林带" defaultValue="oklch(70% 0.1 250)" labels={COLOR_LABELS}>
          {null}
        </ColorPicker>
        <ColorPicker label="停用的线" defaultValue="#888888" disabled labels={COLOR_LABELS} />
      </Row>
      <Row name="最坏情况：读不懂的值、全透明、与底色同色">
        <ColorPicker label="读不懂" value="not-a-color" labels={COLOR_LABELS} />
        <ColorPicker label="全透明" defaultValue="#ffffff00" background="#101010" labels={COLOR_LABELS} />
        <ColorPicker label="同底色" defaultValue="#101010" background="#101010" labels={COLOR_LABELS} />
      </Row>
    </>
  )
}

const SYMBOLS: MentionSource = {
  type: 'symbol',
  label: '品种',
  items: [
    { id: '600519.SH', label: '贵州茅台', description: '600519.SH', keywords: ['gzmt'] },
    { id: '300750.SZ', label: '宁德时代', description: '300750.SZ', keywords: ['ndsd'] },
    { id: '002594.SZ', label: '比亚迪', description: '002594.SZ', keywords: ['byd'] },
    { id: 'BTCUSDT', label: 'BTCUSDT', description: 'Binance 永续' },
  ],
}
const STRATEGIES: MentionSource = {
  type: 'strategy',
  label: '策略',
  items: [
    { id: 'momentum-20', label: '二十日动量', description: 'momentum-20' },
    { id: 'pair-bank', label: '银行股配对', description: 'pair-bank' },
  ],
}
const LONG_SOURCES: MentionSource[] = [
  {
    type: 'symbol',
    label: '品种',
    items: [
      {
        id: 'x1',
        label: '*ST 某某某某某某新能源汽车零部件科技股份有限公司',
        description: '000000000000000000.SZ',
      },
      { id: 'x2', label: 'A', description: 'A' },
      { id: '1000SHIBUSDT', label: '1000SHIBUSDT', description: '0.00000842 USDT' },
    ],
  },
]
const MENTION_LABELS = {
  count: (count: number) => `${count} 个匹配，上下键选，回车插入`,
  loading: '正在查找',
  empty: '没有匹配的品种或策略',
}
const START: MentionValue = [
  '对比 ',
  { type: 'symbol', value: '600519.SH', label: '贵州茅台' },
  ' 与 ',
  { type: 'strategy', value: 'momentum-20', label: '二十日动量' },
  ' 上周的表现',
]
const LONG_VALUE: MentionValue = Array.from({ length: 14 }, (_, i) => [
  `第 ${i + 1} 行 `,
  { type: 'symbol', value: 'x1', label: '*ST 某某某某某某新能源汽车零部件科技股份有限公司' },
  '\n',
]).flat()

export function MentionInputDemo() {
  const [value, setValue] = useState<MentionValue>(START)
  const [sent, setSent] = useState('')
  return (
    <>
      <Row name="@ 品种与策略">
        <div style={{ width: 420 }}>
          <MentionInput
            label="备注"
            placeholder="写点什么，@ 引用品种或策略"
            value={value}
            onValueChange={setValue}
            sources={[SYMBOLS, STRATEGIES]}
            labels={MENTION_LABELS}
          />
        </div>
        <output data-testid="mention-input-text">{mentionsToText(value)}</output>
      </Row>
      <Row name="放进 AiPromptInput">
        <div style={{ width: 420 }}>
          <AiPromptInput
            label="向交易助手提问"
            placeholder="问点什么，@ 引用品种或策略"
            labels={{ send: '发送', stop: '停止' }}
            mentions={{ sources: [SYMBOLS, STRATEGIES], labels: MENTION_LABELS }}
            onSubmit={setSent}
          />
        </div>
        <output data-testid="mention-prompt-sent">{sent || '未发送'}</output>
      </Row>
      <Row name="最坏情况：超长名字、超过 8 行、禁用">
        <div style={{ width: 280 }}>
          <MentionInput label="很长的备注" defaultValue={LONG_VALUE} sources={LONG_SOURCES} labels={MENTION_LABELS} />
        </div>
        <div style={{ width: 280 }}>
          <MentionInput
            label="禁用的备注"
            defaultValue={START}
            disabled
            sources={[SYMBOLS, STRATEGIES]}
            labels={MENTION_LABELS}
          />
        </div>
      </Row>
    </>
  )
}
