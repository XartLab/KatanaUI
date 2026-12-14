// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 270,
  id: 'symbol-mark',
  group: 'quotes',
  cardHeight: 370,
  title: 'SymbolMark 品种徽标',
  summary:
    '品种名前的小圆标（学 TradingView 列表里企业 / 币种标志）：有图显示圆形裁切的图片，加载失败退回字母；没有图就是字母圆标，底 bg-400、字 ink-200，不按代码随机上色。尺寸两档：sm 18（行高 28 的一行，默认）、md 28（卡片）；热力图格子这类要别的直径的仍可传数。字号跟直径走（28 以上 16，其余 12），在 css 里按 data-size 取字号 token，不内联。',
  exports: ['SymbolMark', 'symbolMarkLetters'],
  props: [
    {
      part: 'SymbolMark',
      note: '图片从哪来由调用方给：直接给 src，或在外面包 LogoProvider（@katana-ui/logos，#94）配来源；件里不带任何企业或币种的标志（商标）。读屏名用 name，没有就用 symbol。旧名 code 照认一个版本（@deprecated）。',
      rows: [
        { name: 'symbol', type: 'string', desc: '品种代码；字母圆标取其中的拉丁字母前 2 个（旧名 code）。' },
        { name: 'name', type: 'string', desc: '名称：读屏名；代码里没有字母（600519、00700）时取名称首字。' },
        {
          name: 'src',
          type: 'string',
          desc: '图片地址；加载失败画字母。不给时问外层的 LogoProvider（@katana-ui/logos/react），没有 Provider 或都失败画字母。',
        },
        { name: 'venue', type: 'string', desc: '场所（XSHG、XNAS、BINANCE）：代码里没带场所时交给 LogoProvider。' },
        {
          name: 'assetClass',
          type: "'crypto' | 'stock' | 'fund' | 'index' | 'forex' | 'future' | 'unknown'",
          desc: '类别：交给 LogoProvider；币标只配 crypto（BTCUSDT、BTC-PERP 这类写法会自动认出）。',
        },
        {
          name: 'size',
          type: "'sm' | 'md' | number",
          default: "'sm'",
          desc: 'sm 18px（列表行）、md 28px（卡片）；数是自定直径（像素）。',
        },
      ],
    },
    {
      part: 'symbolMarkLetters',
      note: '字母圆标上写什么的纯函数。',
      rows: [
        {
          name: '(code, name?)',
          type: 'string',
          desc: '代码里的拉丁字母前 2 个（大写）；没有就取名称首字，再没有取代码首字符。',
        },
      ],
    },
  ],
  states: [
    '字母圆标：底 surface-overlay（bg-400）、字 content-body（ink-200），中性，不按代码上色。',
    '有图：圆形裁切、铺满；图加载失败退回字母，换了 src 会重新尝试。',
    '代码里没有拉丁字母（600519、00700）：取名称首字，再没有取代码首字符。',
    'sm（18）字号 12，md（28）及以上字号 16；data-size 标出档位。',
    '包在 LogoProvider 里、没给 src：按来源顺序逐个试候选（加载失败记进失败缓存、换下一个），全失败退回字母；载入中先画字母。',
  ],
  donts: [
    '不要按代码随机上色：颜色留给数据。',
    '不要在件里内置真实公司或币种的标志。',
    '不要拿它当按钮：它是 role=img 的徽标，可点的是它所在的行或卡。',
  ],
  composition:
    'LogoProvider（可选，@katana-ui/logos/react）\n  SymbolMark\n    span[role=img][aria-label][data-size]\n      img（src 或 Provider 的候选，没失败）| span 字母',
  keys: [],
  guidance: {
    aliases: ['Avatar', 'Logo chip', 'Ticker icon', 'Symbol icon'],
    use: [
      '自选、行情行里品种名前的小圆标。',
      '没有图时用代码字母占位。',
      '真图在应用根上包一次 LogoProvider：加密币 web3icons()，股票 selfHosted({ baseUrl })，件里不传 src。',
      '代码不带场所时传 venue（601318 + XSHG），币标只配 assetClass crypto。',
    ],
    avoid: [
      '用户头像用 Avatar 类件，这里不是。',
      '要按数据着色时不要用它的底色。',
      '不要把企业徽标放进本仓库或包里：应用自托管或用徽标服务，key 由应用给。',
    ],
    a11y: [
      'role=img，读屏名取 name，没有就取 symbol。',
      '退回字母时字母对读屏隐藏，不会重复读。',
      '图是 alt=""，读屏名始终在外层，换图、退回字母读法不变。',
    ],
  },
} satisfies DocPage
