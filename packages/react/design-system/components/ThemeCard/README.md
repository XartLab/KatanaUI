# ThemeCard

卡头是序号、题材名与两枚小胶囊（几只涨停、最高几板），一行催化（省略号截断，悬停看全文与来源），成员表（涨停时间、名称、连板徽标），卡脚「查看 n 只涨停」。ThemeCards 把多张卡横排；按涨停家数 / 时间 / 连板 / 涨幅排，由调用方排。可选中（卡头是按钮，选中的卡描边）、可带题材成交额条与成员分时迷你线（#277）。信息结构取自复盘吧的题材异动与寻龙看盘的最强题材卡，样子是 Graphite 的。

## Provide

`*` marks a required prop.

### ThemeCard

渲染一个 section；卡头、成员行与卡脚在给了回调时才是按钮。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `theme` * | `ThemeCardData` | — | The theme to show: name, counts, catalyst and members. |
| `index` | `number` | — | Position number shown before the name (written 01, 02…); omit for none. |
| `selected` | `boolean` | `false` | Whether this card is the picked one: outlined, and its head button reads as pressed. |
| `onSelect` | `(key: string) => void` | — | Called with the theme key when the card head is picked; with it the head (index and name) is a button. |
| `amountShare` | `number` | — | Length of the amount bar, 0 to 1: this card's amount over the largest in the row. |
| `onOpen` | `(key: string) => void` | — | Called by the footer button with the theme key; without it the footer is plain text. |
| `onSelectMember` | `(member: ThemeMember, theme: ThemeCardData) => void` | — | Called when a member row is picked; without it the rows are plain. |
| `memberMark` | `(member: ThemeMember) => ReactNode` | — | Decorative mark before a member's name, for example the company logo. |
| `labels` | `ThemeCardLabels` | `cnLabelsZh.themeCard` | Text pack; the Simplified Chinese default is used when omitted. |
| `className` | `string` | — | Extra class names. |

### ThemeCards

横排的容器：一行排不下就横向滚动，卡最窄 220px，有空就均分。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `themes` * | `readonly ThemeCardData[]` | — | The themes in display order; the caller sorts (by limit-up count, time, boards or change). |
| `selectedKey` | `string \| null` | — | Key of the picked theme; that card is outlined. |
| `onSelect` | `(key: string) => void` | — | Called with the theme key when a card head is picked; with it every card head is a button. |
| `onOpen` | `(key: string) => void` | — | Called by each card's footer button with the theme key. |
| `onSelectMember` | `(member: ThemeMember, theme: ThemeCardData) => void` | — | Called when a member row is picked. |
| `memberMark` | `(member: ThemeMember) => ReactNode` | — | Decorative mark before a member's name, for example the company logo. |
| `labels` | `ThemeCardLabels` | `cnLabelsZh.themeCard` | Text pack shared by the cards; the Simplified Chinese default is used when omitted. |
| `className` | `string` | — | Extra class names. |

### ThemeCardData

题材 key、name、members，可选 limitUpCount、highestBoard、catalyst、catalystReason、amount。firstBoardCount 和 brokenCount 单独传入，省略隐藏，null 写 —，零照写。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `key` * | `string` | — | Stable key of the theme. |
| `name` * | `string` | — | Theme name. |
| `limitUpCount` | `number \| null` | — | Number of limit-up stocks; counted from the members when omitted, null writes a dash. |
| `firstBoardCount` | `number \| null` | — | First-board count. |
| `brokenCount` | `number \| null` | — | Broken-board count, independent of the displayed members. |
| `highestBoard` | `number \| null` | — | Highest board; taken from the members when omitted, and nothing is drawn below two boards. |
| `catalyst` | `ThemeCatalyst \| null` | — | The catalyst line with its source; null or empty writes a dash. |
| `catalystReason` | `string` | — | Why the catalyst is unavailable (shown on hover). |
| `amount` | `number \| null` | — | Turnover value of the theme in CNY; draws an amount row with a bar when given, null writes a dash. |
| `members` * | `readonly ThemeMember[]` | — | Member stocks in display order. |

### ThemeMember

成员可带 spark、time（首封）、lastSeal（末封）、openCount、sealAmount（元）和 reason。悬停或聚焦成员读详情，Enter 仍触发原选择按钮。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `code` * | `string` | — | Unique stock code. |
| `name` * | `string` | — | Stock display name. |
| `time` | `string \| null` | — | First seal time in HH:mm or HH:mm:ss; pass null when unknown and the row shows a dash. |
| `lastSeal` | `string \| null` | — | Last seal time, if known. |
| `openCount` | `number \| null` | — | Number of breaks. |
| `sealAmount` | `number \| null` | — | Outstanding limit-up bid amount in yuan. |
| `reason` | `string \| null` | — | Full reason for the limit-up move. |
| `streak` | `number \| StreakValue \| null` | — | Board count or streak details. |
| `spark` | `readonly number[] \| null` | — | Intraday line of this member, oldest first; fewer than two points draws a dash. |

### amountBarPercent(amount, share)

纯函数：成交额条画多长（0 到 100）；没有成交额是 0，没给占比画满。

### themeCardFigures(theme)

纯函数：涨停家数（不给就数成员）与最高板（两板以下是 null，不画胶囊）。

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { ThemeCards } from '@katana-ui/react/cn'

export function ThemeCardUsage() {
  return (
    <ThemeCards
      themes={[
        {
          key: 'robot',
          name: 'Robotics',
          firstBoardCount: 1,
          brokenCount: 0,
          catalyst: { text: 'New humanoid model announced', source: 'Exchange notice' },
          members: [
            {
              code: '000001',
              name: 'Alpha',
              time: '10:14',
              streak: 1,
              lastSeal: '10:35',
              openCount: 1,
              sealAmount: 2e8,
              reason: 'New order',
            },
            { code: '000002', name: 'Beta', time: '10:34', streak: 2 },
          ],
        },
      ]}
      onOpen={(key) => console.log(key)}
    />
  )
}
```

## States

- 催化有内容：一行省略号；悬停或聚焦 300ms 出悬停卡（#434）：全文、来源与时刻（time）；读屏在原位就读到全文与来源。没有：写「—」，悬停写原因。
- 催化给了 source 与 href：催化行后面常驻来源名链接（新标签页打开，#452），Tab 与触屏直接点到，不靠悬停卡；悬停卡里的来源也是这个链接。只给 source：没有链接，来源名进读屏。
- 涨停家数取不到（null）：胶囊与卡脚写「—」，不写 0。
- 最高板不到两板：不画「n板」胶囊。
- 没有成员：写「暂无涨停成员」。
- 给了 onOpen：卡脚是按钮；给了 onSelectMember：成员行是按钮，可 Tab、Enter。
- 给了 onSelect：卡头（序号与题材名）是按钮，aria-pressed 跟 selected；选中的卡 data-selected，边换成粗一档的容器边、底色用可选件的选中色，120ms 过渡。再点选中的卡也回调，取消选中由调用方定。
- 给了 amount：卡头下一行「成交 x亿」加一根 2px 的条，条长 = 这张卡 ÷ 这一排里最大的（ThemeCards 算）；null 写「成交 —」，条是空的；不给不画这一行。
- 这张卡里有成员给了 spark：成员行多一列 44×16 的迷你线，线色跟头尾涨跌；没给或不到两个点的那一格写「—」。

## Don't

- 不要在包里排序：多张卡的次序由调用方给。
- 不要传色值或固定卡宽：卡宽跟容器走。

## Composition

```
ThemeCards
  ThemeCard
    卡头（序号 · 题材名 · 涨停数 · 最高板）
    成交额（字 · 条）
    催化
    成员行（时间 · 名称 · Sparkline · StreakBadge）
    卡脚
```

## Keyboard

- `Tab`：到卡头、成员行与卡脚按钮（给了回调时）
- `Enter / Space`：触发
