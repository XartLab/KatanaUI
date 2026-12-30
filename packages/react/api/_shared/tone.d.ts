// 自动生成（scripts/api-report.mjs）：公开接口快照，不手改。接口变了跑 pnpm api 更新，并在 CHANGELOG 写给用户看的说明。
/**
 * Price-change direction shared by quote, change and calendar components.
 * 涨跌三态的唯一定义（G0，体检 §1：quant/format 的 Tone、katana 的 QuoteTone、event-calendar 的 EconomicTone 取值相同，合一放这里）。
 * 颜色走 characteristics 的 --k-tone-*（跟着主题与 data-updown 换红绿）；方向怎么从数里取由各自的函数定（toneOf 先舍入，quoteTone 不舍入）。
 */
/** Direction of a change: up, down or flat (zero, missing or not finite). */
export type Tone = 'up' | 'down' | 'flat';
