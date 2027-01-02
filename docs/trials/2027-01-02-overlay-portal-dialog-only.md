# OverlayPortal 仅检测 `<dialog>` 而不做顶层提升与延迟 `[popover]` 复查

- **想解决什么**：让 `<Dialog>` / `<Popover>` 内的 `Select` 与 `DropdownMenu` 直接开箱可用，删掉产品端过渡层 `DialogOverlay.tsx` 与 `DialogMenuContent.tsx`。
- **试了什么**：先沿用仅 `node.closest('dialog')` 的 `OverlayPortal`，以及仅在子级 `anchorRef` 回调里查 `[popover]` 而不把 `[data-radix-popper-content-wrapper]` 升进 `popover="manual"` 的做法。
- **前后实测**：`b3-hardening.browser.test.tsx` 3 条新增顶层用例全败（3/3 failed）：`DialogContent` 的 `overflow-hidden` + `-translate-x-1/2 -translate-y-1/2` 裁切/偏移浮层；UI SDK `Popover` 在父级 `useLayoutEffect` 才写 `popover` 属性，晚于子级 `anchorRef` 导致未命中容器。
- **留还是弃**：弃；改用 `useOverlayHost`（`anchorRef` + `useEffect` 复查 `dialog, [popover]`）+ `promoteTopLayer`（`popover="manual"`）+ 顶层内默认 `hideWhenDetached={false}` 后 13/13 全绿。
- **下次别再**：别只拿裸 `<dialog>.showModal()` 当顶层测试，也别假设父级 `[popover]` 属性在子级 `ref` 回调时已写入 DOM。
