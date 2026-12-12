// SPDX-License-Identifier: MIT
// Vite 的 ?url 导入：给出打包后的文件地址（dotLottie 的 wasm 用，#409）。
declare module '*.wasm?url' {
  const url: string
  export default url
}
