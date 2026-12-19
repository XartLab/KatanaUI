// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1250,
  id: 'whiteboard',
  group: 'blocks',
  cardHeight: 640,
  title: 'Whiteboard 白板',
  summary:
    '研究面板的传导链与 KATANAview #319「白板推演」共用的一块画布（#51）：节点有便签、分组框、指标 / 序列（标题 + 当前值 + 小折线，用 Sparkline）、卡片（插槽，调用方画）、假说（状态与证据计数）；边有普通、带验证状态（与 TransmissionChain 同一套线型 + 图标 + 色）、反馈边（点线 + 回环图标）。拖拽、从连接点拖出连线、框选、Delete 删除、撤销重做、复制粘贴、拖动时对齐吸附（左 / 中 / 右、上 / 中 / 下差 6px 以内贴上并画辅助线）、自动布局（dagre，TB / LR，只排顶层节点，反馈边不参与定层）、适应窗口、小地图开关、右键菜单、键盘可达。选中一个节点，沿边能到的下游节点与边加亮、其余淡到 35%；getDownstream(edges, id) 给同一份名单，「改一个指标只重算下游」由调用方按名单算。受控：nodes / edges 进、onChange 回整份新文档，纯 JSON，存哪由调用方管。底座 @xyflow/react（React Flow 13，MIT），布局 @dagrejs/dagre 3.1.3（MIT）；不用 tldraw（许可证不是开源许可，生产要密钥）。自动布局、自定义节点与边、右键菜单、节点工具条照 React Flow 官网的免费示例（MIT）；它的撤销重做、复制粘贴、辅助线是 Pro 示例（xyflow Pro License），没用，这几项是自己写的。页上的数值、折线与证据条数是演示数据。',
  exports: [
    'Whiteboard',
    'getDownstream',
    'layoutWhiteboard',
    'snapToGuides',
    'copySelection',
    'pasteClip',
    'removeItems',
  ],
  props: [
    {
      part: 'Whiteboard',
      note: '受控件：文档由调用方存；选中、量到的尺寸、撤销历史是件内的界面状态，不进文档。高度由外层给。包里没有语言，文字都由 labels 传。',
      rows: [
        {
          name: 'nodes',
          type: 'WhiteboardNode[]',
          desc: '{ id, type: note | group | metric | card | hypothesis, position: { x, y }, width?, height?, parentId?, data }。data：note { text }；group { title }（要给 width、height）；metric { title, value（写好的字）, unit?, series?: number[] }；card { title, slot? }；hypothesis { title, status, support?, oppose? }。',
        },
        {
          name: 'edges',
          type: 'WhiteboardEdge[]',
          desc: '{ id, source, target, status?: untested | supported | contradicted | partial, feedback?, label? }。不给 status 是普通边；指向不存在节点的边、自环与重复 id 被丢掉。',
        },
        {
          name: 'onChange',
          type: '(doc: WhiteboardDoc) => void',
          desc: '每次改动回整份新文档 { nodes, edges, layout }；拖动中逐帧回，松手记一步撤销历史。',
        },
        { name: 'labels', type: 'WhiteboardLabels', desc: '工具条、菜单、状态名、计数与小折线读屏名的全部文字。' },
        {
          name: 'renderCard',
          type: '(node: WhiteboardCardNode) => ReactNode',
          desc: '卡片节点的插槽里画什么（按 data.slot 分）。',
        },
        { name: 'onSelectionChange', type: '(nodeIds: string[]) => void', desc: '选中的节点变了。' },
        {
          name: 'layout',
          type: "'TB' | 'LR'",
          desc: '连接点朝向（文档的 layout 字段，受控）：缺省 TB；点自动布局时 onChange 回的文档带新的 layout，存下来，打开时按它还原。',
        },
        { name: 'defaultMinimap', type: 'boolean', desc: '小地图起始开着没有，默认关。' },
      ],
    },
  ],
  states: [
    '选中一个节点：它的下游节点亮边加选中底色、下游边加粗，其余淡到 35%；选中多个时不标下游。',
    '拖动：离别的节点的边或中线 6px 以内贴上，画一条辅助线；松手记一步历史。',
    '键盘焦点：节点四角画橙色角括号（橙色只给这里）；选中是中性的亮边。',
    '分组框选中：四角与四边出改大小的把手，组内节点跟着框拖。',
  ],
  donts: [
    '不要在件里算指标：改了一个指标，用 getDownstream 拿到下游名单，在调用方重算再传回来。',
    '不要用橙色或蓝色画节点与边的状态：状态用涨色、跌色、琥珀、灰加图标与文字。',
    '不要把演示数据当研究结论。',
  ],
  composition:
    'Whiteboard\n  ReactFlow（@xyflow/react）：点阵背景、节点 × 5 种（带连接点与选中时的节点工具条）、边（路径 + 状态标签）、辅助线、小地图\n  Toolbar：撤销、重做 | 自动布局 TB、LR | 适应窗口、小地图\n  ContextMenu：节点（复制一份、复制、选中下游、删除）/ 边（删除）/ 空白（加便签、粘贴、布局、适应）',
  keys: [
    ['Tab', '在工具条、节点、边间移动'],
    ['方向键', '挪动选中的节点'],
    ['Delete / Backspace', '删除选中的节点与边'],
    ['Ctrl+Z / Ctrl+Shift+Z（Ctrl+Y）', '撤销 / 重做'],
    ['Ctrl+C / Ctrl+V / Ctrl+D', '复制 / 粘贴 / 复制一份'],
    ['菜单键 / Shift+F10', '在聚焦的节点或边上开右键菜单'],
    ['滚轮 / 拖动空白', '缩放 / 平移'],
  ],
  guidance: {
    aliases: ['Canvas', 'Node editor', 'Flow editor', 'Mind map', 'Dependency graph'],
    use: [
      '推演：把指标、假说、便签摆在一块画布上连起来，选一个节点看它的下游。',
      '指标依赖图：改一个指标只重算下游，名单用 getDownstream 取，计算在调用方。',
      '底座是 React Flow（@xyflow/react，MIT）；它自带的 style.css 不引，只引 base.css，颜色变量 --xy-* 全在 .k-wb 上改成 --k-* 与语义 token。',
      '边的状态色与线型同 TransmissionChain：支持 --pnl-up 实线、反对 --pnl-down 实线、部分琥珀点划线 9 3 2 3、未检验灰虚线 5 4；反馈边点线 2 4，标签带回环图标。',
      '节点：圆角 6px、1px 边、内距 8px 10px、宽 140–260px；便签是虚线边；分组框是虚线框、圆角 8px、左上角 11px 粗体标题。',
      '橙色只给键盘焦点的四角括号（10px 长、2px 粗，外扩 4px，--k-focused-outlineColor）；选中是 --k-content-primary-foreground 的亮边。',
      '对齐吸附阈值 6px（画布坐标），辅助线 1px --k-content-secondary-foreground；粘贴每次错开 32px。',
      '撤销历史最多 100 步，存整份文档快照；拖动与改大小松手才记一步。',
      '连接点朝向存在文档的 layout 字段（TB 缺省 / LR）：点自动布局时随 onChange 回来，调用方存下并作为 layout 传回，打开时按它还原（2026-11-18 定）。',
    ],
    avoid: [
      '只读的传导链（带证据详情），用 transmission-chain。',
      '只画资金或量的流向，用 flow-sankey。',
      '自由手绘：这次不做（Excalidraw 留作以后）。',
    ],
    a11y: [
      '外层是 role=group，读屏名取自 labels.board；工具条是 role=toolbar（← → 在按钮间移动）。',
      '节点与边都能 Tab 到；节点的读屏名是标题或便签的字，方向键挪动选中的节点（React Flow 自带）。',
      '右键菜单也能用菜单键或 Shift+F10 在聚焦的节点上打开。',
      '状态用颜色加图标与文字，不只靠颜色；下游高亮另有加粗的边。',
    ],
  },
} satisfies DocPage
