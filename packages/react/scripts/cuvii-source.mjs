// SPDX-License-Identifier: MIT
// 仅对原站 COPY 的原文件保留原色与时间线（#580）。改动或新增文件仍按库内规则检查。
import { createHash } from 'node:crypto'

const hashes = new Map([
  ['blinky.tsx', '00b2b52888759cb9d2ecec0db9d6f6733c5402268eb7955118e705a83570cbb2'],
  ['blippity-on.tsx', 'b32111fff31b939ff6dbcad6565e5189b9518fd40b5ed5e5e6d170bd0f096eb1'],
  ['build-on.tsx', '03a8111d5b5ace86d38830c7c3264fe8cbc205d59776f76913e94f92cbdb456d'],
  ['chroma-wipe.tsx', '5d4b43f4f2af7fe88a96e4df085e71d5ec1138c7b23a944e361d82ae01fd129d'],
  ['color-flash.tsx', '10a69ac4e43edd9c713ad0ee9ecf18ced655235686f6616d1a899bd8f702f5c8'],
  ['crash-n-blink.tsx', '7ab751c96fb4950ba50c9db8d4975768e1146eb1e66a36d08249cd0890acbb6a'],
  ['glitch.tsx', 'ec79f8e892a8743aa98e9b03eb32e0380d71275c80caa15ce4467028e148b3d3'],
  ['portal.tsx', '18ef0f035f23fea134844d712ab05ce7656e384a103871fc891ce022854b0b9e'],
  ['scale-n-blink.tsx', '2990f6500e4da9cab70849adfa306dabee4a388de1ca3a266e8bf7ac8b8273b2'],
  ['scanner.tsx', 'f28af2c9e4b4508073f31da85d1e34d5483d76649b0b214781721441997057bd'],
  ['shuffle.tsx', 'd34fcb0acc5668ffb8b410189ab71de945cdb3652edd5ed0cbc6ecf8bdde6764'],
  ['slice-in.tsx', '1ffa92131833249842a4776f6a870126fb4ef6769cfe01438021b06c0340a104'],
  ['slide-n-blink.tsx', 'd5f7d99b7f3c8ec03a1aaa3874dcbca016e727ed3b8100293b66d60cc5ce9de6'],
  ['stroke-n-fade.tsx', '0895c3b2a6cce94b5cf203eeab5787531357f14e4d2c2b4db452403194537684'],
  ['stroke-n-fill.tsx', 'ed44d9ab107de751cf44771fe052952a0a179bff2444a2238d7767d45c5b46ee'],
  ['total-recall.tsx', '3217e20379a628a616d13b5f4677dc28082040ec9069745118d461dbc38db506'],
  ['trail.tsx', '1a859d7d9bfeef6ebfe4963fe4a6036201cc79c7659bb93f1e6be9890c903189'],
  ['voltron.tsx', '0ba564139cfb4b53804aaab8afdd873c7dff9b3614519032c39c1b9ba1177f4e'],
])

export function isCuviiSource(file, text) {
  const dir = 'src/motion/effect/cuvii/'
  if (!file.startsWith(dir)) return false
  const expected = hashes.get(file.slice(dir.length))
  if (!expected) return false
  if (createHash('sha256').update(text).digest('hex') !== expected) throw new Error(file + ' 与 Cuvii 原版源码不一致')
  return true
}
