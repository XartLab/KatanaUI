// SPDX-License-Identifier: MIT
// 风场草地（#470）：一片定向草丝被底风与一对反向旋转的旋翼涡吹弯；旋翼对走横向 8 字，掠过河道时水面起同心波。
// 数学在 lib/wind-model.ts（画面是时间的纯函数，16 秒一个周期）：风场每帧在 CPU 按 6px 网格算好，传成 RG16F 纹理；
// 着色器在梢处双线性取风、按 bendOf 同一个式子弯草（一根草一个实例画三角带），所以草再多 CPU 也只算格点。
// 屏外、标签页隐藏、paused 时停；减少动态效果画 t = 0（或 still.time）的一帧；没有 WebGL2 时只留 children。
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '../../lib/cn.ts'
import { useMotionReduced } from '../../lib/motion-preference.tsx'
import { useMotionFrames } from '../../lib/use-motion-frames.ts'
import {
  layoutStrands,
  RIPPLE_DECAY,
  RIPPLE_SPEED,
  RIPPLE_WAVELENGTH,
  BEND_REFERENCE,
  MAX_BEND,
  rotorsOf,
  STRAND_FACING,
  STRAND_SPREAD,
  WIND_ROTOR,
  WIND_STREAM,
  WIND_CELL_PX,
  WIND_PERIOD_S,
  windGridSize,
  writeWindGrid,
  flightAt,
  wetness,
  type Flight,
  type Strand,
  type Vortex,
  type WindScene,
} from '../../lib/wind-model.ts'
import { MAX_DPR, resolveCssColors, toUnit, useOnScreen, type Rgb } from '../shared.ts'

export interface WindFrame {
  time: number
  width: number
  height: number
  flight: Flight
  /** Distance between the two rotor hubs, px. */
  rotorSpan: number
  vortices: readonly Vortex[]
}

export interface WindFieldProps {
  /** Foreground content, painted above the field. */
  children?: ReactNode
  /** Extra classes for the positioned wrapper. */
  className?: string
  /**
   * Colours as CSS colours or custom property names: strand root, strand tip, water.
   * Defaults to the chart grid line colour, the tertiary foreground and the sunken surface.
   * An optional fourth colour paints the flower heads (see `flowers`).
   */
  colors?: readonly [string, string, string] | readonly [string, string, string, string]
  /**
   * The scene: `density` strands per 100 px² (total capped at 100,000), `length` strand length in px before the
   * depth taper, `seed` layout seed (same seed and size plant the same strands), `speed` time multiplier
   * (1 runs one full loop every 16 seconds), `wind` ambient wind speed in px/s blowing left to right with
   * travelling gusts.
   */
  scene?: { density?: number; length?: number; seed?: number; speed?: number; wind?: number }
  /**
   * What's drawn over the strands: `flowers` share of strands (0–1) that carry a flower head in the fourth
   * colour, `rotors` the counter-rotating rotor pair sweeping a figure eight, `stream` a winding stream cut
   * through the field (the rotors raise ripples on it).
   */
  features?: { flowers?: number; rotors?: boolean; stream?: boolean }
  /** Called after every drawn frame with the flight and rotor state, to sync an overlay such as the aircraft. */
  onFrame?: (frame: WindFrame) => void
  /** Freezes the wind on the current frame. */
  paused?: boolean
  /** Draw the frame at this time (seconds) instead of running: for docs and screenshots. */
  still?: { time: number }
}

const DEFAULT_COLORS = [
  '--k-chart-grid-borderColor',
  '--k-content-tertiary-foreground',
  '--k-surface-sunken-background',
] as const
const FALLBACK: Rgb[] = [
  [90, 90, 90],
  [170, 170, 170],
  [28, 28, 28],
  [220, 200, 120],
]
/** 旋翼参数（px、px/s）：间距、环量、核半径、下洗外流。 */
/** 草丝根部宽（CSS px），梢收到 25%。 */
const STRAND_WIDTH = 1.4
const SEGMENTS = 5
const MAX_VORTICES = 2
const MS_PER_SECOND = 1000
/** 每块画布上一次建 GL 资源的代号：卸载后若没有被同一块画布重新用上，才丢上下文。 */
const generations = new WeakMap<HTMLCanvasElement, number>()
const glsl = (value: number) => value.toFixed(3)

const GRASS_VS = `#version 300 es
in vec2 a_seg;
in vec2 a_root;
in vec2 a_rest;
in float a_shade;
uniform vec2 u_size;
uniform float u_width;
uniform vec3 u_base;
uniform vec3 u_tip;
uniform vec3 u_flower;
uniform float u_flowers;
uniform sampler2D u_wind;
uniform vec2 u_grid;
out vec3 v_color;
void main() {
  // 与 lib/wind-model.ts 的 bendOf、strandPoint 同一个式子；风在梢处取。
  vec2 tip = a_root + a_rest;
  vec2 wind = texture(u_wind, (tip / ${glsl(WIND_CELL_PX)} + 0.5) / u_grid).xy;
  float speed = length(wind);
  float len = length(a_rest);
  vec2 bend = speed > 0.0 ? wind / speed * len * ${glsl(MAX_BEND)} * tanh(speed / ${glsl(BEND_REFERENCE)}) : vec2(0.0);
  float s = a_seg.x;
  vec2 p = a_root + a_rest * s + bend * s * s;
  vec2 tangent = a_rest + 2.0 * bend * s;
  vec2 n = normalize(vec2(-tangent.y, tangent.x) + 1e-6);
  bool flower = a_shade > 1.0 - u_flowers && s > 0.7;
  p += n * a_seg.y * u_width * 0.5 * (flower ? 2.6 : 1.0 - 0.75 * s);
  vec2 clip = p / u_size * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  v_color = flower ? u_flower : mix(u_base, u_tip, s) * (0.72 + 0.28 * a_shade);
}`

const GRASS_FS = `#version 300 es
precision mediump float;
in vec3 v_color;
out vec4 o;
void main() { o = vec4(v_color, 1.0); }`

const WATER_VS = `#version 300 es
in vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }`

// 与 lib/wind-model.ts 的 streamCenter、rippleHeight 同一个式子。
const WATER_FS = `#version 300 es
precision highp float;
uniform vec2 u_size;
uniform float u_dpr;
uniform float u_time;
uniform vec4 u_stream;
uniform vec2 u_centers[${MAX_VORTICES}];
uniform float u_wet[${MAX_VORTICES}];
uniform int u_count;
uniform vec3 u_water;
uniform vec3 u_light;
out vec4 o;
const float TAU = 6.28318530718;
void main() {
  vec2 p = vec2(gl_FragCoord.x, u_size.y * u_dpr - gl_FragCoord.y) / u_dpr;
  float center = u_stream.x + u_stream.z * sin(TAU * p.x / u_stream.w);
  float d = abs(p.y - center);
  if (d > u_stream.y) discard;
  float h = 0.0;
  for (int i = 0; i < ${MAX_VORTICES}; i++) {
    if (i >= u_count) break;
    float r = length(p - u_centers[i]);
    h += u_wet[i] * sin(TAU * ((r - ${glsl(RIPPLE_SPEED)} * u_time) / ${glsl(RIPPLE_WAVELENGTH)})) * exp(-r / ${glsl(RIPPLE_DECAY)});
  }
  float bank = smoothstep(u_stream.y, u_stream.y - 3.0, d);
  vec3 color = mix(u_water, u_light, clamp(0.08 + 0.32 * h, 0.0, 1.0) * bank);
  o = vec4(color * bank, bank);
}`

function compile(gl: WebGL2RenderingContext, vertex: string, fragment: string) {
  const program = gl.createProgram()
  const shaders = [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const
  for (const [type, source] of shaders) {
    const shader = gl.createShader(type)
    if (!shader) {
      gl.deleteProgram(program)
      return null
    }
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    const ok = gl.getShaderParameter(shader, gl.COMPILE_STATUS) as boolean
    if (ok) gl.attachShader(program, shader)
    gl.deleteShader(shader)
    if (!ok) {
      gl.deleteProgram(program)
      return null
    }
  }
  gl.linkProgram(program)
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program
  gl.deleteProgram(program)
  return null
}

export const WindField = ({
  children,
  className,
  colors = DEFAULT_COLORS,
  features,
  onFrame,
  paused = false,
  scene,
  still,
}: WindFieldProps) => {
  const { flowers = 0.04, rotors = true, stream = true } = features ?? {}
  const { density = 3, length = 12, seed = 1, speed = 1, wind = 26 } = scene ?? {}
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reduced = useMotionReduced()
  const [supported, setSupported] = useState(true)
  // 上下文丢过的画布（隐藏后又挂回来）换一块新的，不当成不支持 WebGL2。
  const [canvasKey, setCanvasKey] = useState(0)
  const onScreen = useOnScreen(hostRef, supported)
  const stillTime = still?.time
  const timeRef = useRef(stillTime ?? 0)
  const settings = useRef({ rotors, stream, wind, flowers, onFrame })
  useLayoutEffect(() => {
    settings.current = { rotors, stream, wind, flowers, onFrame }
  })
  const drawRef = useRef<() => void>(() => {})
  const running = supported && onScreen && !paused && !reduced && stillTime === undefined && speed > 0
  const colorKey = colors.join('|')

  useEffect(() => {
    const host = hostRef.current
    const canvas = canvasRef.current
    if (!(host && canvas)) return
    const mine = (generations.get(canvas) ?? 0) + 1
    generations.set(canvas, mine)
    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: true,
      depth: false,
      premultipliedAlpha: true,
      // 截图与像素测试要能读回画面。
      preserveDrawingBuffer: true,
      stencil: false,
    })
    if (gl?.isContextLost()) {
      setCanvasKey((key) => key + 1)
      return
    }
    const grass = gl && compile(gl, GRASS_VS, GRASS_FS)
    const water = gl && compile(gl, WATER_VS, WATER_FS)
    if (!(gl && grass && water)) {
      if (gl) {
        if (grass) gl.deleteProgram(grass)
        if (water) gl.deleteProgram(water)
        gl.getExtension('WEBGL_lose_context')?.loseContext()
      }
      setSupported(false)
      return
    }
    const palette = colorKey.split('|')
    let unit = resolveCssColors(palette, host, FALLBACK).map(toUnit)

    // 草：每个顶点 (s, 侧)，一根草一条三角带；实例属性是根、静止向量、明暗、弯折。
    const grassVao = gl.createVertexArray()
    gl.bindVertexArray(grassVao)
    const segData = new Float32Array((SEGMENTS + 1) * 4)
    for (let k = 0; k <= SEGMENTS; k += 1) segData.set([k / SEGMENTS, -1, k / SEGMENTS, 1], k * 4)
    const segBuffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, segBuffer)
    gl.bufferData(gl.ARRAY_BUFFER, segData, gl.STATIC_DRAW)
    const attrib = (name: string, size: number, stride: number, offset: number, divisor: number) => {
      const location = gl.getAttribLocation(grass, name)
      gl.enableVertexAttribArray(location)
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, stride, offset)
      gl.vertexAttribDivisor(location, divisor)
    }
    attrib('a_seg', 2, 0, 0, 0)
    const staticBuffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, staticBuffer)
    attrib('a_root', 2, 20, 0, 1)
    attrib('a_rest', 2, 20, 8, 1)
    attrib('a_shade', 1, 20, 16, 1)
    const windTexture = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, windTexture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)

    const waterVao = gl.createVertexArray()
    gl.bindVertexArray(waterVao)
    const quad = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, quad)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const posLocation = gl.getAttribLocation(water, 'a_pos')
    gl.enableVertexAttribArray(posLocation)
    gl.vertexAttribPointer(posLocation, 2, gl.FLOAT, false, 0, 0)
    gl.bindVertexArray(null)

    const u = (program: WebGLProgram, name: string) => gl.getUniformLocation(program, name)
    const grassU = {
      size: u(grass, 'u_size'),
      width: u(grass, 'u_width'),
      base: u(grass, 'u_base'),
      tip: u(grass, 'u_tip'),
      flower: u(grass, 'u_flower'),
      flowers: u(grass, 'u_flowers'),
      wind: u(grass, 'u_wind'),
      grid: u(grass, 'u_grid'),
    }
    const waterU = {
      size: u(water, 'u_size'),
      dpr: u(water, 'u_dpr'),
      time: u(water, 'u_time'),
      stream: u(water, 'u_stream'),
      centers: u(water, 'u_centers'),
      count: u(water, 'u_count'),
      wet: u(water, 'u_wet'),
      water: u(water, 'u_water'),
      light: u(water, 'u_light'),
    }

    let strands: Strand[] = []
    let windGrid = new Float32Array(0)
    let grid = { columns: 1, rows: 1 }
    let width = 0
    let height = 0
    let dpr = 1

    const draw = () => {
      if (!strands.length && !settings.current.stream) return
      const t = timeRef.current
      const flight = flightAt(width, height, t)
      const scene: WindScene = {
        width,
        height,
        base: [settings.current.wind, 0],
        vortices: settings.current.rotors ? rotorsOf(flight, WIND_ROTOR) : [],
        stream: settings.current.stream ? WIND_STREAM : null,
      }
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      if (scene.stream) {
        gl.useProgram(water)
        gl.bindVertexArray(waterVao)
        gl.uniform2f(waterU.size, width, height)
        gl.uniform1f(waterU.dpr, dpr)
        gl.uniform1f(waterU.time, t)
        gl.uniform4f(
          waterU.stream,
          scene.stream.y * height,
          scene.stream.halfWidth,
          scene.stream.amplitude,
          scene.stream.wavelength,
        )
        const centers = new Float32Array(MAX_VORTICES * 2)
        scene.vortices.forEach((vortex, i) => centers.set(vortex.center, i * 2))
        gl.uniform2fv(waterU.centers, centers)
        gl.uniform1i(waterU.count, scene.vortices.length)
        gl.uniform1fv(
          waterU.wet,
          Float32Array.from({ length: MAX_VORTICES }, (_, i) =>
            scene.vortices[i] ? wetness(scene.vortices[i], scene.stream, height) : 0,
          ),
        )
        gl.uniform3fv(waterU.water, unit[2]!)
        gl.uniform3fv(waterU.light, unit[1]!)
        gl.enable(gl.BLEND)
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
      }
      if (strands.length) {
        writeWindGrid(scene, t, windGrid)
        gl.useProgram(grass)
        gl.bindVertexArray(grassVao)
        gl.activeTexture(gl.TEXTURE0)
        gl.bindTexture(gl.TEXTURE_2D, windTexture)
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, grid.columns, grid.rows, gl.RG, gl.FLOAT, windGrid)
        gl.uniform1i(grassU.wind, 0)
        gl.uniform2f(grassU.grid, grid.columns, grid.rows)
        gl.uniform2f(grassU.size, width, height)
        gl.uniform1f(grassU.width, STRAND_WIDTH)
        gl.uniform3fv(grassU.base, unit[0]!)
        gl.uniform3fv(grassU.tip, unit[1]!)
        gl.uniform3fv(grassU.flower, unit[3] ?? unit[1]!)
        gl.uniform1f(grassU.flowers, unit[3] ? Math.min(1, Math.max(0, settings.current.flowers)) : 0)
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (SEGMENTS + 1) * 2, strands.length)
      }
      gl.bindVertexArray(null)
      settings.current.onFrame?.({
        time: t,
        width,
        height,
        flight,
        rotorSpan: WIND_ROTOR.span,
        vortices: scene.vortices,
      })
    }
    drawRef.current = draw

    const plant = () => {
      strands = layoutStrands(width, height, settings.current.stream ? WIND_STREAM : null, {
        seed,
        density: Math.max(0.05, density),
        length: Math.max(2, length),
        facing: STRAND_FACING,
        spread: STRAND_SPREAD,
      })
      const data = new Float32Array(strands.length * 5)
      strands.forEach((strand, i) =>
        data.set([strand.root[0], strand.root[1], strand.rest[0], strand.rest[1], strand.shade], i * 5),
      )
      gl.bindBuffer(gl.ARRAY_BUFFER, staticBuffer)
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
      grid = windGridSize(width, height)
      windGrid = new Float32Array(grid.columns * grid.rows * 2)
      gl.bindTexture(gl.TEXTURE_2D, windTexture)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, grid.columns, grid.rows, 0, gl.RG, gl.FLOAT, windGrid)
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
      width = Math.max(1, rect.width)
      height = Math.max(1, rect.height)
      canvas.width = Math.max(1, Math.round(width * dpr))
      canvas.height = Math.max(1, Math.round(height * dpr))
      plant()
      draw()
    }
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    const themeObserver = new MutationObserver(() => {
      unit = resolveCssColors(palette, host, FALLBACK).map(toUnit)
      draw()
    })
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] })
    resize()
    return () => {
      observer.disconnect()
      themeObserver.disconnect()
      drawRef.current = () => {}
      gl.deleteProgram(grass)
      gl.deleteProgram(water)
      for (const buffer of [segBuffer, staticBuffer, quad]) gl.deleteBuffer(buffer)
      gl.deleteTexture(windTexture)
      gl.deleteVertexArray(grassVao)
      gl.deleteVertexArray(waterVao)
      // 卸载时丢掉上下文，免得一页多个件碰到浏览器的上限；同一块画布马上又用（StrictMode 重挂、换种子）就不丢。
      setTimeout(() => {
        if (generations.get(canvas) === mine) gl.getExtension('WEBGL_lose_context')?.loseContext()
      })
    }
  }, [seed, density, length, stream, colorKey, canvasKey])

  useEffect(() => {
    if (stillTime !== undefined) timeRef.current = stillTime
    else if (reduced) timeRef.current = 0
    drawRef.current()
  }, [stillTime, reduced, rotors, wind, flowers])

  useMotionFrames(running, (_, dt) => {
    timeRef.current = (timeRef.current + (dt / MS_PER_SECOND) * speed) % WIND_PERIOD_S
    drawRef.current()
  })

  return (
    <div className={cn('relative isolate overflow-hidden', className)} data-slot="wind-field" ref={hostRef}>
      {supported ? (
        <canvas
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
          key={canvasKey}
          ref={canvasRef}
        />
      ) : null}
      <div className="relative z-10">{children}</div>
    </div>
  )
}
