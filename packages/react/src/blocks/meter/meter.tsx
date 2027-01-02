// SPDX-License-Identifier: MIT
// Meter 实现已下沉至 patterns/meter-view.tsx（L2），消除 quant -> blocks 禁边；此处保留转出与历史出处注释。
// 限额用法（KatanaUI #149，补回 KATANAview #1917 里 BulletMeter 的软限与硬限）：warnAt 预警线、hardAt 硬限。线的画法照 RiskBoard 卡
// 越硬限转红照 LossLimits 卡（同目录，≥ 100% red）；状态按「达到」算、没给 max 时满刻度取已用与两条线里最大的，照 KATANAview #1925 里原 BulletMeter 的定法。
// 功能参照 Arc Budget variance（uiarc.dev，2026-11-14 读，见 KATANAview #1917），实现原创。
export {
  Meter,
  meterLimitMax,
  meterLimitState,
  meterShare,
  type MeterDisplay,
  type MeterLimitState,
  type MeterProps,
  type MeterTone,
} from '../../patterns/meter-view.tsx'
