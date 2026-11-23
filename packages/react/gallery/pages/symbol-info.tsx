// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { Button, CompanyProfile, SymbolInfo } from '../../src/index'
import { Row } from './parts'

// #147：品种报价头与公司简介卡的演示。下面的品种、公司、价格与正文都是演示数据（在这个展示页里写的，不是行情、不是真公司），页上也写明了。

const SAMPLE = '示例数据，不是行情，也不是真公司'

// 「换价」在几档价之间轮换：价格闪涨跌色，区间条的三角按弹簧滑到新位置。
const TICKS = [
  { last: 11.8, change: 0.42, changePct: 3.69 },
  { last: 12.36, change: 0.98, changePct: 8.62 },
  { last: 10.94, change: -0.44, changePct: -3.87 },
] as const

export function SymbolInfoDemo() {
  const [tick, setTick] = useState(0)
  const quote = TICKS[tick % TICKS.length]!
  return (
    <>
      <Row name="涨 · 开市 · 日内与 52 周区间">
        <div className="gal-wide" data-gallery-symbol-info="live" style={{ maxWidth: 520 }}>
          <SymbolInfo
            symbol="AAA"
            name="示例甲科技"
            exchange="示例交易所"
            unit="CNY"
            {...quote}
            market={{ state: 'open', label: '交易中' }}
            ranges={[
              { id: 'day', title: '日内区间', low: 10.6, high: 12.5 },
              { id: 'year', title: '52 周区间', low: 7.32, high: 14.08 },
            ]}
          />
        </div>
        <Button size="sm" onClick={() => setTick((n) => n + 1)} data-gallery-symbol-info-tick>
          换价
        </Button>
      </Row>
      <Row name="跌 · 盘后">
        <div className="gal-wide" data-gallery-symbol-info="down" style={{ maxWidth: 520 }}>
          <SymbolInfo
            symbol="BBB"
            name="示例乙能源"
            exchange="示例交易所"
            last={10.2}
            unit="CNY"
            change={-1.8}
            changePct={-15}
            market={{ state: 'post', label: '盘后 · 16:00 收盘' }}
            ranges={[{ id: 'day', title: '日内区间', low: 10.05, high: 12.1 }]}
          />
        </div>
      </Row>
      <Row name="平 · 盘前 · 没有名称与区间">
        <div className="gal-wide" data-gallery-symbol-info="flat" style={{ maxWidth: 520 }}>
          <SymbolInfo symbol="CCC" last={10} change={0} changePct={0} market={{ state: 'pre', label: '盘前' }} />
        </div>
      </Row>
      <Row name="休市 · 窄（区间条折行）">
        <div data-gallery-symbol-info="narrow" style={{ width: 280 }}>
          <SymbolInfo
            symbol="DDD"
            name="示例丁消费品牌控股有限公司"
            exchange="示例交易所"
            last={23.45}
            unit="CNY"
            change={0.45}
            changePct={1.96}
            market={{ state: 'closed', label: '休市' }}
            ranges={[
              { id: 'day', title: '日内区间', low: 22.9, high: 23.6 },
              { id: 'year', title: '52 周区间', low: 18.2, high: 31.75 },
            ]}
          />
        </div>
      </Row>
      <p className="gal-note">
        {SAMPLE}。徽标没给图片就画字母圆标；市场状态的灯只是装饰，状态读旁边那行字；点「换价」看价格闪色、三角滑动。
      </p>
    </>
  )
}

const LONG =
  '示例甲科技是一家虚构的公司，只用来演示这张卡的版式。它设计、生产并销售示例产品，客户分布在几个示例地区；另有一块小规模的示例服务业务，按年订阅收费。' +
  '公司成立于 1998 年，总部设在示例城市，在三个示例地区设有工厂与研发中心。近几年它把收入的一成以上投在研发上，产品线从单一的示例设备扩展到配套的软件与服务。' +
  '这段文字故意写长，超过四行就折叠，末尾出「展开」按钮；展开后按钮变成「收起」。'

const FACTS = [
  { id: 'sector', label: '行业', value: '示例行业' },
  { id: 'industry', label: '细分行业', value: '示例细分行业' },
  { id: 'employees', label: '员工（财年）', value: '12,400' },
  { id: 'founded', label: '成立', value: '1998' },
  { id: 'hq', label: '总部', value: '示例城市' },
  { id: 'site', label: '网站', value: undefined },
]

const LABELS = { more: '展开', less: '收起', empty: '没有公司资料' }

export function CompanyProfileDemo() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Row name="长正文：折叠，可展开">
        <div className="gal-wide" data-gallery-company-profile="long" style={{ maxWidth: 520 }}>
          <CompanyProfile
            title="公司简介"
            facts={FACTS}
            description={LONG}
            labels={LABELS}
            expanded={open}
            onExpandedChange={setOpen}
          />
        </div>
        <output data-gallery-company-profile-state>正文：{open ? '已展开' : '已折叠'}</output>
      </Row>
      <Row name="短正文：放得下，不出按钮">
        <div className="gal-wide" data-gallery-company-profile="short" style={{ maxWidth: 520 }}>
          <CompanyProfile
            title="公司简介"
            facts={FACTS.slice(0, 2)}
            description="示例乙能源是一家虚构的公司，只用来演示短正文。"
            labels={LABELS}
          />
        </div>
      </Row>
      <Row name="两行就折叠（lines=2）">
        <div className="gal-wide" data-gallery-company-profile="lines" style={{ maxWidth: 520 }}>
          <CompanyProfile description={LONG} lines={2} labels={LABELS} />
        </div>
      </Row>
      <Row name="没有数据：空态">
        <div className="gal-wide" data-gallery-company-profile="empty" style={{ maxWidth: 520 }}>
          <CompanyProfile title="公司简介" labels={LABELS} />
        </div>
      </Row>
      <p className="gal-note">{SAMPLE}。折叠只是视觉裁切，全文一直在页面里，读屏照读全文。</p>
    </>
  )
}
