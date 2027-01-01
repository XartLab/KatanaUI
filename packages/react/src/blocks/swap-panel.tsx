// SPDX-License-Identifier: MIT
// 改自 SmoothUI swap-panel（https://github.com/educlopez/smoothui ，MIT，© 2024 Eduardo Calvo）：上面「付出」、下面「收到」两栏，中间一个翻转钮；
// 收到的数额报价中带扫光、数字换了会往上滚，报价有效期画成倒计时圆环。我们的版本不写死文案（全部走 labels），颜色与尺寸走 token，按钮用我们的 Button。
import { ArrowLeftRight, ChevronDown } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { clockWallNow } from '../lib/motion-driver/timers.ts'
import { snappy } from '../lib/motion.ts'
import { Button } from '../primitives/button.tsx'
import { FieldError } from '../primitives/field.tsx'
import { inputVariants } from '../primitives/input.tsx'

/** 一边的资产（币种、品种）：symbol 是代码，name 给读屏与提示，balance 是可用余额。 */
export type SwapAsset = {
  symbol: string
  name?: string
  icon?: ReactNode
  balance?: number
}

export type SwapQuote = {
  /** Amount received for the current input. */
  output: number
  /** Price of one unit of the pay asset in the receive asset. */
  rate: number
  /** Fee, in the receive asset. */
  fee?: number
  /** Price impact as a fraction (0.0123 is 1.23%). */
  priceImpact?: number
  /** Epoch milliseconds at which the quote lapses; draws the countdown ring. */
  expiresAt?: number
}

export type SwapStatus = 'idle' | 'quoting' | 'ready' | 'submitting' | 'error'

/** 面板里所有可见文字与读屏名，由调用方传（语言、术语随产品）。带 {symbol} 的是模板。 */
export type SwapPanelLabels = {
  pay: string
  receive: string
  /** Prefix of the balance line, for example "Balance". */
  balance: string
  max: string
  /** Accessible name of the flip button. */
  flip: string
  /** Accessible name of an asset chip, with {side} (pay or receive) and {symbol}. */
  chooseAsset: string
  rate: string
  fee: string
  impact: string
  slippage: string
  /** Submit button text; also kept while submitting, with a spinner beside it. */
  submit: string
  /** @deprecated No longer shown: while submitting the button keeps its text and shows a spinner (Button pending). */
  submitting?: string
  /** Submit button text after an error. */
  retry: string
  /** Accessible name of the countdown ring. */
  expires: string
}

const RING = { size: 20, radius: 8, stroke: 2 } as const
const CIRCUMFERENCE = 2 * Math.PI * RING.radius
// 报价扫光：一道淡亮带从左扫到右，一轮 1.4 秒（原件 SHIMMER_DURATION），线性匀速。
const SHIMMER_SECONDS = 1.4

/** 数字滚动：值变了，旧的往上滚走、新的从下面滚上来（原件 RollingFigure，弹簧换成 snappy）。 */
function RollingFigure({ value }: { value: string }) {
  return (
    <span className="relative inline-flex overflow-hidden">
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={value}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={snappy}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

/**
 * 报价倒计时圆环：从满走到空，走完正好是 expiresAt。用 Web Animations 一次性排好整段线性的描边动画（不用定时器逐格刷新），
 * expiresAt 变了（拿到新报价）就从头再排。
 */
function CountdownRing({ expiresAt, label }: { expiresAt: number; label: string }) {
  const arc = useRef<SVGCircleElement>(null)
  useEffect(() => {
    const total = expiresAt - clockWallNow()
    const animation = arc.current?.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: CIRCUMFERENCE }], {
      duration: Math.max(total, 0),
      easing: 'linear',
      fill: 'forwards',
    })
    return () => animation?.cancel()
  }, [expiresAt])
  const c = RING.size / 2
  return (
    <svg
      data-slot="swap-countdown"
      role="img"
      aria-label={label}
      className="shrink-0"
      width={RING.size}
      height={RING.size}
      viewBox={`0 0 ${RING.size} ${RING.size}`}
    >
      <circle
        cx={c}
        cy={c}
        r={RING.radius}
        fill="none"
        stroke="var(--k-editable-bold-borderColor)"
        strokeWidth={RING.stroke}
      />
      <circle
        ref={arc}
        cx={c}
        cy={c}
        r={RING.radius}
        fill="none"
        stroke="var(--k-content-primary-foreground)"
        strokeWidth={RING.stroke}
        strokeLinecap="round"
        strokeDasharray={CIRCUMFERENCE}
        style={{ rotate: '-90deg', transformOrigin: '50% 50%' }}
      />
    </svg>
  )
}

function AssetChip({
  asset,
  side,
  labels,
  onSelect,
}: {
  asset: SwapAsset
  side: 'pay' | 'receive'
  labels: SwapPanelLabels
  onSelect?: () => void
}) {
  return (
    <Button size="sm" className="shrink-0 rounded-full" onClick={onSelect} title={asset.name}>
      {asset.icon ?? (
        <span
          aria-hidden="true"
          className="grid size-4 place-items-center rounded-full bg-(color:--k-selectable-bold-background) text-[10px] font-semibold text-(color:--k-content-primary-foreground)"
        >
          {asset.symbol.charAt(0)}
        </span>
      )}
      <RollingFigure value={asset.symbol} />
      <ChevronDown aria-hidden="true" className="text-(color:--k-content-secondary-foreground)" />
      <span className="sr-only">
        {' '}
        {labels.chooseAsset
          .replace('{side}', side === 'pay' ? labels.pay : labels.receive)
          .replace('{symbol}', asset.symbol)}
      </span>
    </Button>
  )
}

/**
 * 兑换面板：付出一栏（输入、余额、Max）、收到一栏（报价算出的数额）、中间翻转钮、报价明细与提交钮。
 * 状态由调用方管：amount、quote、status 都受控；quoting 时收到栏扫光、提交钮禁用（还没有报价可交）；
 * submitting 时提交钮走 Button 的 pending（字与宽度不变、满 300ms 出转圈、不变灰、吞掉再按，#352）。
 * 提交与重试两段字叠在同一个 grid-area，不显示的那段 visibility: hidden，换字时按钮宽度不变；错误在按钮下方撑开，不把按钮推离光标。
 * 数字格式用 locale（默认浏览器语言）；文案全部走 labels。
 */
export function SwapPanel({
  amount,
  onAmountChange,
  from,
  to,
  quote,
  slippage,
  status,
  error,
  labels,
  locale,
  onFlip,
  onSelectAsset,
  onSubmit,
  className,
}: {
  /** The pay amount as typed (text, so "1." and "" are possible). */
  amount: string
  /** Called with the new text on every edit of the pay amount. */
  onAmountChange: (value: string) => void
  /** The asset paid. */
  from: SwapAsset
  /** The asset received. */
  to: SwapAsset
  /** Current quote; leave out before the first one arrives. */
  quote?: SwapQuote
  /** Maximum slippage as a fraction. */
  slippage?: number
  /** Drives the shimmer on the receive row and the submit button. */
  status: SwapStatus
  /** Error text shown under the quote (role=alert). */
  error?: string
  /** All visible text and accessible names. */
  labels: SwapPanelLabels
  /** BCP 47 tag for number formatting, defaults to the browser language. */
  locale?: string
  /** Called when the flip button is clicked; swap `from` and `to` yourself. */
  onFlip: () => void
  /** Called when an asset chip is clicked, to open your asset picker. */
  onSelectAsset?: (side: 'pay' | 'receive') => void
  /** Called when the submit button is clicked. */
  onSubmit: () => void
  /** Extra class name on the panel. */
  className?: string
}) {
  const [flipped, setFlipped] = useState(false)
  const inputId = useId()
  const receiveId = useId()
  const decimal = new Intl.NumberFormat(locale, { maximumFractionDigits: 6 })
  const precise = new Intl.NumberFormat(locale, { maximumSignificantDigits: 10 })
  const amountText = (value: number) => (Math.abs(value) < 0.000001 ? precise : decimal).format(value)
  const percent = new Intl.NumberFormat(locale, { maximumFractionDigits: 2, style: 'percent' })
  // 重试的字从出错一直留到重新提交结束（submitting 里也不换回去），免得字在转圈时跳。
  const [retrying, setRetrying] = useState(false)
  if (status === 'error' && !retrying) setRetrying(true)
  else if (status !== 'error' && status !== 'submitting' && retrying) setRetrying(false)

  return (
    <div
      data-slot="swap-panel"
      data-status={status}
      className={cn('flex w-full max-w-sm flex-col gap-3 k-mat-card p-3', className)}
    >
      <div className="flex flex-col gap-2">
        <div>
          <label
            htmlFor={inputId}
            className="k-text-caption mb-1 block px-1 text-(color:--k-content-secondary-foreground)"
          >
            {labels.pay}
          </label>
          <div className="flex items-center justify-between gap-2 rounded-[var(--radius-control)] border border-(color:--k-actionable-borderColor) bg-(color:--k-container-tertiary-background) px-2 py-2">
            <input
              id={inputId}
              data-slot="swap-amount"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0"
              value={amount}
              onChange={(event) => onAmountChange(event.target.value)}
              className={cn(inputVariants(), 'h-8 border-0 bg-transparent px-0 text-[20px] font-semibold')}
            />
            <AssetChip asset={from} side="pay" labels={labels} onSelect={() => onSelectAsset?.('pay')} />
          </div>
          {typeof from.balance === 'number' ? (
            <div className="k-text-caption mt-1 flex items-center gap-2 px-1 text-(color:--k-content-secondary-foreground)">
              <span>
                {labels.balance} {amountText(from.balance)}
              </span>
              <Button
                variant="link"
                size="sm"
                className="h-auto p-0"
                onClick={() => onAmountChange(String(from.balance))}
              >
                {labels.max}
              </Button>
            </div>
          ) : null}
        </div>

        <div className="flex justify-center">
          <Button
            size="icon"
            variant="default"
            className="z-10 -my-3 rounded-full bg-(color:--k-surface-raised-background)"
            aria-label={labels.flip}
            onClick={() => {
              setFlipped((v) => !v)
              onFlip()
            }}
          >
            {/* 转的是图标不是按钮：按钮是圆的，转它什么也看不出。 */}
            <motion.span animate={{ rotate: flipped ? 180 : 0 }} transition={snappy} className="flex">
              <ArrowLeftRight aria-hidden="true" />
            </motion.span>
          </Button>
        </div>

        <div>
          <span id={receiveId} className="k-text-caption mb-1 block px-1 text-(color:--k-content-secondary-foreground)">
            {labels.receive}
          </span>
          <div className="relative flex items-center justify-between gap-2 overflow-hidden rounded-[var(--radius-control)] border border-(color:--k-actionable-borderColor) bg-(color:--k-container-tertiary-background) px-2 py-2">
            {status === 'quoting' ? (
              <div
                aria-hidden="true"
                data-slot="swap-shimmer"
                className="pointer-events-none absolute inset-0 overflow-hidden"
              >
                <motion.div
                  className="h-full w-1/3 bg-[linear-gradient(90deg,transparent,var(--alpha-white-8),transparent)]"
                  initial={{ x: '-100%' }}
                  animate={{ x: '320%' }}
                  transition={{ duration: SHIMMER_SECONDS, ease: 'linear', repeat: Infinity }}
                />
              </div>
            ) : null}
            <div
              aria-labelledby={receiveId}
              aria-live="polite"
              data-slot="swap-output"
              className="k-text-body relative flex min-h-8 flex-1 items-center text-[20px] font-semibold tabular-nums text-(color:--k-content-primary-foreground)"
            >
              <RollingFigure value={amountText(quote?.output ?? 0)} />
            </div>
            <AssetChip asset={to} side="receive" labels={labels} onSelect={() => onSelectAsset?.('receive')} />
          </div>
        </div>
      </div>

      {quote ? (
        <div
          data-slot="swap-quote"
          className="k-text-caption flex flex-wrap items-center gap-x-3 gap-y-1 px-1 text-(color:--k-content-secondary-foreground) tabular-nums"
        >
          {quote.expiresAt ? <CountdownRing expiresAt={quote.expiresAt} label={labels.expires} /> : null}
          <span>
            {labels.rate} 1 {from.symbol} = {precise.format(quote.rate)} {to.symbol}
          </span>
          {typeof quote.fee === 'number' ? (
            <span>
              {labels.fee} {amountText(quote.fee)} {to.symbol}
            </span>
          ) : null}
          {typeof quote.priceImpact === 'number' ? (
            <span>
              {labels.impact} {percent.format(quote.priceImpact)}
            </span>
          ) : null}
          {typeof slippage === 'number' ? (
            <span>
              {labels.slippage} {percent.format(slippage)}
            </span>
          ) : null}
        </div>
      ) : null}

      <Button
        variant="primary"
        className="w-full"
        data-slot="swap-submit"
        disabled={status === 'quoting'}
        pending={status === 'submitting'}
        onClick={onSubmit}
      >
        <span className="grid [grid-template-areas:'label']">
          <span className={cn('[grid-area:label]', retrying && 'invisible')}>{labels.submit}</span>
          <span className={cn('[grid-area:label]', !retrying && 'invisible')}>{labels.retry}</span>
        </span>
      </Button>
      {/* 错误在按钮下方撑开（FieldError expand）；--k-reveal-gap 抵掉面板的 gap-3（12px）。 */}
      <FieldError data-slot="swap-error" className="px-1 [--k-reveal-gap:12px]">
        {error}
      </FieldError>
    </div>
  )
}
