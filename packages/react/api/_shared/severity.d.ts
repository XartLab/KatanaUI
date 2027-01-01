// 自动生成（scripts/api-report.mjs）：公开接口快照，不手改。接口变了跑 pnpm api 更新，并在 CHANGELOG 写给用户看的说明。
/**
 * Status severity shared by alerts, progress bars, LEDs and meters.
 * 状态语气的唯一定义（G0，体检 §1：Led、StatusIcon、Alert、Progress、Meter 与 system-monitor / decision-queue / hypothesis-ledger 的手写映射各有一套）。
 * 现有件的 props 先不改（G1 / G3 / G6 改成 tone: Severity）；颜色走 characteristics 的 --k-status-*。
 */
/** Tone of a status: neutral (no judgement), ok, warn or danger. */
export type Severity = 'neutral' | 'ok' | 'warn' | 'danger';
/** Severity plus the two LED / meter-only states: off (unlit) and accent (lit in the accent color, e.g. pending). */
export type SeverityExt = Severity | 'off' | 'accent';
