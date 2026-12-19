// SPDX-License-Identifier: MIT
// 拆解悬停卡的放法（KatanaUI #484）：贴着锚点（贡献条的那一段或整根条）放，避开视窗四边。纯函数，有单测。
// 规则全用 lib/overlay-room 的那一套（#382）：视窗四边各留 OVERLAY_EDGE（16px）、离锚点 OVERLAY_OFFSET（8px）；
// 吸顶 / 吸底的固定栏（data-overlay-inset）占去的高度也扣掉（insets，件里用 useOverlayInsets 量）；先按偏好的一侧（默认下方）放，放不下翻到对面或侧面（pickPlacement），最后把矩形平移回可用范围里。
import {
  availableRoom,
  collisionPaddingOf,
  NO_INSETS,
  OVERLAY_OFFSET,
  pickPlacement,
  placedBox,
  type Box,
  type OverlayInsets,
  type Side,
} from '../lib/overlay-room.ts'

export type BreakdownCardPlacement = {
  /** Viewport x of the card's left edge (for `position: fixed`). */
  left: number
  /** Viewport y of the card's top edge. */
  top: number
  /** Which side of the anchor the card ended up on. */
  side: Side
}

/**
 * Where to put a fixed card of `size` next to `anchor` (a viewport rect, e.g. `segment.getBoundingClientRect()`) so it stays
 * 16 px inside the viewport (and clear of sticky bars given as `insets`): tries `side` first (default below), flips when there is
 * no room, then slides back inside.
 */
export function placeBreakdownCard(
  anchor: Box,
  size: { width: number; height: number },
  viewport: { width: number; height: number },
  side: Side = 'bottom',
  insets: OverlayInsets = NO_INSETS,
): BreakdownCardPlacement {
  const room = availableRoom(viewport, collisionPaddingOf(insets))
  const picked = pickPlacement({ trigger: anchor, size, room, side, offset: OVERLAY_OFFSET })
  const box = placedBox(anchor, size, picked, OVERLAY_OFFSET)
  // 平移回范围里；范围比卡还窄时贴左上（卡的头一行总看得见）。
  const left = Math.max(room.left, Math.min(box.left, room.right - size.width))
  const top = Math.max(room.top, Math.min(box.top, room.bottom - size.height))
  return { left: Math.round(left), top: Math.round(top), side: picked.side }
}
