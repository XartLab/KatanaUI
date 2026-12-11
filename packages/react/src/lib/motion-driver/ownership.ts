// SPDX-License-Identifier: MIT
// 属性归属（#409）：同一元素的同一属性，同一时间只能由一家引擎推。两家同时写 transform 时谁后写谁赢、每帧互相覆盖，
// 画面抖且轨迹测试对不上，所以开发模式下第二家来认领就直接抛错，说清是哪个元素、哪个属性、谁占着。
// transform 的各分量（x、y、translateX、scale、rotate…）归成一个 transform：浏览器里它们是同一条 CSS 属性。

export type EngineName = 'anime' | 'gsap' | 'motion' | 'lottie' | 'css'

const TRANSFORM_PARTS = new Set([
  'x',
  'y',
  'z',
  'translate',
  'translateX',
  'translateY',
  'translateZ',
  'scale',
  'scaleX',
  'scaleY',
  'scaleZ',
  'rotate',
  'rotateX',
  'rotateY',
  'rotateZ',
  'rotation',
  'skew',
  'skewX',
  'skewY',
  'perspective',
  'xPercent',
  'yPercent',
  'transform',
])

/** 归一化属性名：transform 的分量都归到 transform，其余转成 CSS 的连字符写法。纯函数。 */
export const ownedProperty = (name: string) =>
  TRANSFORM_PARTS.has(name) ? 'transform' : name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)

type Hold = { engine: EngineName; count: number }

export class OwnershipError extends Error {
  override name = 'OwnershipError'
}

export type OwnershipRegistry = {
  claim: (target: object, properties: readonly string[], engine: EngineName) => () => void
  holder: (target: object, property: string) => EngineName | undefined
}

const describe = (target: object) => {
  if (typeof Element !== 'undefined' && target instanceof Element) {
    const slot = target.closest('[data-slot]')?.getAttribute('data-slot')
    return `<${target.tagName.toLowerCase()}>${slot ? `（在 ${slot} 里）` : ''}`
  }
  return '目标对象'
}

/** 一份归属表。claim 返回释放函数；同一家可重复认领（计数），另一家认领占着的属性抛 OwnershipError。 */
export function createOwnership(): OwnershipRegistry {
  const holds = new WeakMap<object, Map<string, Hold>>()
  return {
    claim(target, properties, engine) {
      const map = holds.get(target) ?? new Map<string, Hold>()
      const names = [...new Set(properties.map(ownedProperty))]
      for (const name of names) {
        const hold = map.get(name)
        if (hold && hold.engine !== engine)
          throw new OwnershipError(
            `动效驱动层：${describe(target)} 的 ${name} 正由 ${hold.engine} 驱动，${engine} 不能同时驱动它（同一属性同一时间只归一家引擎，见文档站「基础 · 时长与动效 · 动效驱动层」）`,
          )
      }
      for (const name of names) {
        const hold = map.get(name)
        if (hold) hold.count += 1
        else map.set(name, { engine, count: 1 })
      }
      holds.set(target, map)
      let released = false
      return () => {
        if (released) return
        released = true
        for (const name of names) {
          const hold = map.get(name)
          if (!hold) continue
          hold.count -= 1
          if (hold.count <= 0) map.delete(name)
        }
      }
    },
    holder: (target, property) => holds.get(target)?.get(ownedProperty(property))?.engine,
  }
}

const shared = createOwnership()
let checking: boolean = import.meta.env?.DEV === true

/** 开关运行时检查（默认：开发构建开、生产构建关）。 */
export const setOwnershipChecks = (on: boolean) => {
  checking = on
}

/** 认领属性；检查关着时什么都不做。 */
export function claim(target: object, properties: readonly string[], engine: EngineName): () => void {
  return checking ? shared.claim(target, properties, engine) : () => {}
}

/** 某个属性现在归谁（检查关着时总是 undefined）。 */
export const holderOf = (target: object, property: string) => shared.holder(target, property)
