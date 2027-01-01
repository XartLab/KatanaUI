// SPDX-License-Identifier: MIT
import { exempt } from '../scripts/rule-find.mjs'
export default {
  id: 'press',
  why: '按钮需要按下反馈',
  manual: '需要选择按压反馈类型',
  find({ text }) {
    if (/\bk-press/.test(text)) return []
    const lines = text.split('\n')
    return lines.flatMap((line, i) =>
      !exempt(lines, i, 'motion') && /<button\b/.test(line) ? [{ line: i + 1, value: '<button' }] : [],
    )
  },
  bad: '<button/>',
  good: '<button className="k-press"/>',
}
