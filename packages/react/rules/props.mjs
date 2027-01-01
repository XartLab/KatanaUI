// SPDX-License-Identifier: MIT
export const MAX_PROPS = 8

export default {
  id: 'props',
  why: '顶层属性超过八项',
  manual: '分组会改变调用接口',
  domain: 'components',
  find: ({ props }) =>
    props.length > MAX_PROPS ? [{ n: props.length, value: props.map((p) => p.name).join(', ') }] : [],
  bad: Array.from('abcdefghi', (name) => ({ name, type: 'string' })),
  good: [],
}
