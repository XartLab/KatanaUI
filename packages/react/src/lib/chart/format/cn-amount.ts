// SPDX-License-Identifier: MIT
// 中国市场的金额写法（#110 起在 cn/format.ts，#158 挪到这层）：纯函数，不带 React、不带 DOM、不带文案语言以外的东西。
// 中文的万 / 亿只有这一套（用户 2026-11-23 定，#158）：cnAmount 列、compact 列与 CompactValue 在 zh 下都走它；cn/format.ts 照旧再导出。

/** 跟 `formatQuantity` 的 SizeFormat 同一套接口：abbreviate 为 false 就不缩成万 / 亿；digits 盖掉默认小数位。 */
export type CnAmountSize = { abbreviate?: boolean; digits?: number; signed?: boolean }

/** 万、亿、万亿的单位字（由调用方换，比如繁体）；默认「万」「亿」「万亿」。这几个字是中国市场的计数单位，不算文案。wanyi 不给就是「万亿」（旧调用方只传 wan 与 yi 照常用）。 */
export type CnAmountUnits = { wan: string; yi: string; wanyi?: string }

const DEFAULT_UNITS: CnAmountUnits = { wan: '万', yi: '亿', wanyi: '万亿' }
const WAN = 1e4
const YI = 1e8
const WAN_YI = 1e12

const withCommas = (text: string) => {
  const [int, frac] = text.split('.')
  const grouped = int!.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return frac === undefined ? grouped : `${grouped}.${frac}`
}

/** 去掉小数末尾多余的 0（1.50 → 1.5，2.00 → 2）。 */
const trimZeros = (text: string) => (text.includes('.') ? text.replace(/\.?0+$/, '') : text)

/**
 * 金额写成万 / 亿 / 万亿：≥1 万亿写「x.xx万亿」（两位小数，跟亿档一致，#260），≥1 亿写「x.xx亿」（两位小数），≥1 万写「x万」（不到 100 万保留一位小数，去掉多余的 0；100 万以上取整），否则原样（千分位）。
 * 取不到（null、NaN）写「—」，不写 0。负数带 -，`signed` 给正数带 +；舍入成 0 的写「0」不带号（不写 -0.00，定了 digits 的写那么多位）。进位后到了下一档的写下一档（9999.6 万 → 1.00 亿；9999.999 亿 → 1.00 万亿）。
 * 万亿档的界线是 1e12：9.99e11 仍写「9,990.00亿」。
 */
export function formatCnAmount(
  value: number | null | undefined,
  { abbreviate = true, digits, signed = false }: CnAmountSize = {},
  units: CnAmountUnits = DEFAULT_UNITS,
): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—'
  const body = amountBody(Math.abs(value), abbreviate, digits, units)
  // 舍入成 0 的（浮点累加出的 −2.78e-17、−0.004）写「0」、不带号：不能是「-0.00」「+0.00」，也跟整数 0 写法一样；
  // 调用方定了 digits 的照它的位数写（0.00）。
  if (!/[1-9]/.test(body)) return digits === undefined ? '0' : body
  return `${value < 0 ? '-' : signed && value > 0 ? '+' : ''}${body}`
}

/** 不带号的绝对值写法（formatCnAmount 的主体）。 */
function amountBody(size: number, abbreviate: boolean, digits: number | undefined, units: CnAmountUnits): string {
  if (!abbreviate || size < WAN) {
    const places = digits ?? (Number.isInteger(size) ? 0 : 2)
    return withCommas(size.toFixed(places))
  }
  const wan = size / WAN
  const places = digits ?? (wan < 100 ? 1 : 0)
  // 万的写法进位后到了 10000 万，就是 1 亿。
  if (size >= YI || Number(wan.toFixed(places)) >= 1e4) {
    const yiPlaces = digits ?? 2
    // 亿的写法进位后到了 10000 亿，就是 1 万亿。
    if (size >= WAN_YI || Number((size / YI).toFixed(yiPlaces)) >= 1e4) {
      return `${withCommas((size / WAN_YI).toFixed(yiPlaces))}${units.wanyi ?? '万亿'}`
    }
    return `${withCommas((size / YI).toFixed(yiPlaces))}${units.yi}`
  }
  const text = withCommas(wan.toFixed(places))
  return `${digits === undefined ? trimZeros(text) : text}${units.wan}`
}
