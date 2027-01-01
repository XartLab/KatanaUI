// SPDX-License-Identifier: MIT
/** 行为类布尔：管状态与交互，不管长相。要加新的就加在这里，PR 里说明为什么是行为。default/allow/auto/enable/disable/is 开头的整类算行为（受控配对、开关能力、状态）；show/hide 开头的算外观。 */
export const BEHAVIOR = new Set([
  'disabled',
  'open',
  'loading',
  'required',
  'checked',
  'readOnly',
  'asChild',
  'pending',
  'modal',
  'selected',
  'active',
  'invalid',
  'busy',
  'paused',
  'playing',
  'hidden',
  'expanded',
  'live',
  'multiple',
  'pressed',
  'forceMount',
  'loop',
  'once',
  'closeOnScroll',
  'pauseOnHover',
  'collapsible',
  'collapsed',
  'interactive',
  'clearable',
  'searchable',
  'sortable',
  'resizable',
  'draggable',
  'dismissible',
  'editable',
  'virtualize',
  'focusable',
  'selectable',
  'keepOpen',
  'avoidCollisions',
  'hideWhenDetached',
  'sortRemovable',
  'collapseWhenDone',
])
export function isAppearanceBool(prop) {
  const parts = prop.type
    .split('|')
    .map((s) => s.trim())
    .filter((s) => s !== 'undefined' && s !== 'null')
  if (!parts.length || !parts.every((s) => ['boolean', 'true', 'false'].includes(s))) return false
  return !BEHAVIOR.has(prop.name) && !/^(default|allow|auto|enable|disable|is)[A-Z]/.test(prop.name)
}

export default {
  id: 'bool',
  why: '外观开关应用枚举',
  manual: '改变调用方的属性类型需要迁移方案',
  domain: 'components',
  find: ({ props }) => props.filter(isAppearanceBool).map((p) => ({ value: p.name })),
  bad: [{ name: 'bare', type: 'boolean' }],
  good: [{ name: 'disabled', type: 'boolean' }],
}
