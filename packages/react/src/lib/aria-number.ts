// SPDX-License-Identifier: MIT
/**
 * 给 aria-valuenow / aria-valuemin / aria-valuemax 写的数（#506）。
 *
 * 为什么要有它：ARIA 规定这三个属性是十进制数，axe 照 `^[-+]?\d*\.?\d*$` 校验（axe-core 4.14 的 decimal 类型），
 * 不认指数。JS 把 number 写成属性时走 `String()`：浮点残差 2.78e-17、1e-7 这类小数会写成 `2.78e-17`、`1e-7`，
 * ≥ 1e21 的会写成 `1e+21`，NaN、Infinity 写成 `NaN`、`Infinity`，axe 都判 aria-valid-attr-value（critical）。
 * #498 的 CI 先在 Meter 上抓到（2bb1f28 当时取到小数点后 6 位）。
 *
 * 取舍：
 * - 非有限值（NaN、±Infinity）、null、undefined 返回 undefined，React 不渲染这个属性。
 *   没有可报的数就不报，比编一个 0 诚实；件要是 role=slider / meter 这类必须有 aria-valuenow 的，
 *   由件自己决定缺数时退成什么（参照 range-bar 缺数退成 img）。
 * - 小数最多 10 位：比 Meter 的 6 位多，因为 NumberInput、刻度尺会给币价用，8 位小数的价格（1 聪 = 1e-8）要原样报出来；
 *   再多两位留给步长累加。比这更小的（2.78e-17 一类浮点残差）写成 0。
 * - 有效数字最多 15 位：double 能保证的十进制精度是 15 位，多出来的是二进制换算的噪声（0.1 + 0.2 = 0.30000000000000004 报 0.3）。
 *   两条取较粗的一条（Intl 的 roundingPriority: 'lessPrecision'）。
 * - 大数照十进制全写（1e21 写成 1 后面 21 个 0），不写指数；-0 与舍成 0 的负数写成 0，不带负号。
 *
 * 返回值运行时是十进制字符串。类型写成 number 是因为 @types/react 的 aria-value* 只收 number；
 * 这个值只用来直接交给属性，不要拿去算。
 */

const FORMAT = new Intl.NumberFormat('en-US', {
  useGrouping: false,
  maximumFractionDigits: 10,
  maximumSignificantDigits: 15,
  roundingPriority: 'lessPrecision',
  signDisplay: 'negative',
})

/** 把数写成 ARIA 认得的十进制（不出指数、不出 NaN）；非有限值返回 undefined，属性不渲染。 */
export function ariaNumber(value: number | null | undefined): number | undefined {
  if (value == null || !Number.isFinite(value)) return undefined
  return FORMAT.format(value) as unknown as number
}

/** 命令式写法（拖动中直接改 DOM、不经 React）用这个：有数写十进制，没数移除属性。 */
export function setAriaNumber(
  element: Element,
  name: 'aria-valuenow' | 'aria-valuemin' | 'aria-valuemax',
  value: number | null | undefined,
): void {
  const text = ariaNumber(value)
  if (text === undefined) element.removeAttribute(name)
  else element.setAttribute(name, String(text))
}
