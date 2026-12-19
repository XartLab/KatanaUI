// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1190,
  id: 'rendering-settings',
  group: 'forms',
  cardHeight: 560,
  title: 'RenderingSettings 渲染设置',
  summary:
    '应用「设置 → 渲染」那一页：字体（界面、汉字、数据字、代码四个角色，各从字体目录 FONT_CATALOG 里挑：系统、开源、本机已装三类）、文字平滑（灰度 / 系统）、像素对齐、字重补偿（-60..+60，相当于终端的 font-thicken）、字号缩放（取整到整像素）、斜线零、中英对齐（font-size-adjust）。每项一行：名称、一句说明、控件。值写在根节点上（theme/rendering.css 读），件是受控的，调用方存值，启动时用 applyRendering 写回。字样表与本机字体检测见总览里的 rendering 页。',
  exports: [
    'RenderingSettings',
    'applyRendering',
    'readRendering',
    'DEFAULT_RENDERING',
    'RENDERING_LABELS_ZH',
    'FONT_CATALOG',
    'DEFAULT_FONTS',
    'fontVariables',
    'fontsFor',
  ],
  props: [
    {
      part: 'RenderingSettings',
      rows: [
        {
          name: 'value',
          type: 'RenderingSettingsValue',
          desc: '{ smoothing, pixelSnap, weightAdjust, textScale, slashedZero, cjkAdjust, fonts }；fonts 是按角色（ui、cjk、num、mono）选的字体 id，见 FONT_CATALOG。默认值是 DEFAULT_RENDERING。',
        },
        {
          name: 'onValueChange',
          type: '(next: RenderingSettingsValue) => void',
          desc: '改了任一项或按了恢复默认，给整份新值；一般在这里 applyRendering(next) 并存盘。旧名 onChange 留一个版本（@deprecated）。',
        },
        { name: 'labels', type: 'RenderingSettingsLabels', desc: '全部文字，默认 RENDERING_LABELS_ZH。' },
      ],
    },
  ],
  states: ['默认值：灰度、像素对齐开、字重 0、字号 100%、斜线零关、中英对齐关', '改任一项立刻生效（写在根节点上）'],
  donts: ['不要在件里存值：存盘交给调用方', '不要只在某个面板上改这些属性：渲染设置是整个应用一份'],
  composition:
    'RenderingSettings\n  行 × 6（名称、说明、Switch、ToggleGroup 或 Slider）\n  字体小节\n    行 × 4（界面、汉字、数据字、代码：Select）\n  恢复默认（Button）',
  keys: [
    ['Tab', '按行的次序走过每个控件，最后是恢复默认'],
    ['Space', '开关（像素对齐、斜线零、中英对齐）翻转'],
    ['Tab', '平滑方式（分段切换）按钮之间走；Enter 或 Space 按下'],
    ['← → / ↑ ↓', '字重、字号滑块走一格（字重 10，字号 5%）；Home / End 到两头'],
    ['Enter / Space', '打开字体下拉；下拉里 ↑ ↓ 选、Enter 确定、Esc 收起'],
  ],
  guidance: {
    aliases: ['Appearance settings', 'Font settings', '字体设置', '渲染设置'],
    use: ['应用「设置 → 渲染」页，整个应用一份。', '用户要自己挑字体、平滑、字重补偿。'],
    avoid: ['只切主题颜色用 ThemeSelector。', '某个面板自己的字号不要另开，用全局字号缩放。'],
    a11y: [
      '每项一行：名称、说明、控件，控件读屏名取该项名称。',
      '各字体角色的下拉读屏名取角色标题。',
      '像素对齐、斜线零、中英对齐是 Switch（role=switch，aria-checked 跟值，读屏名取该项名称），点一下立即生效，没有保存钮；文字平滑是互斥的两项，用分段（ToggleGroup）。',
      '用的是 Select、Slider、Switch、ToggleGroup 等原件，读屏行为随各原件。',
    ],
  },
} satisfies DocPage
