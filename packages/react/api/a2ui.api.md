# @katana-ui/react/a2ui 公开 API

由 scripts/api-report.mjs 生成，别手改。123 个导出。

```ts
const BASIC_LAYOUT_NAMES: readonly ["Row", "Column", "List", "Card", "Tabs", "Divider", "Text"]
const EXCLUDED_FUNCTIONS: readonly string[]
const KATANA_APIS: readonly ComponentApi[]
const KATANA_CATALOG_ID: "https://xartlab.github.io/KatanaUI/a2ui/katana/v1.json"
const KATANA_COMPONENTS: readonly ReactCatalogComponent[]
const KATANA_INSTRUCTIONS: string
const KatanaAiStatus: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaAiStatusApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaAlert: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaAlertApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaBadgeGroup: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaBadgeGroupApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaButton: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaButtonApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaChangeText: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaChangeTextApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaCheckbox: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaCheckboxApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaChipGroup: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaChipGroupApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaCodeBlock: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaCodeBlockApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaCombobox: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaComboboxApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaCommand: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaCommandApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaCompanyProfile: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaCompanyProfileApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaCompsTable: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaCompsTableApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaDateRangePicker: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaDateRangePickerApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaDateTimeInput: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaDateTimeInputApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaDecimalField: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaDecimalFieldApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaDecisionQueue: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaDecisionQueueApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaDocReader: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaDocReaderApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaDurationPicker: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaDurationPickerApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaEstimateBadge: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaEstimateBadgeApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaFlowGauges: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaFlowGaugesApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaGaugeBar: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaGaugeBarApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaHypothesisLedger: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaHypothesisLedgerApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaJsonViewer: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaJsonViewerApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaKeyStats: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaKeyStatsApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaKpiChart: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaKpiChartApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaLcd: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaLcdApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaLed: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaLedApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaMeter: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaMeterApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaMetricCard: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaMetricCardApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaMultiSelect: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaMultiSelectApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaNumberInput: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaNumberInputApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaPasswordInput: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaPasswordInputApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaPeerCards: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaPeerCardsApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaPerformanceStrip: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaPerformanceStripApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaPnlText: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaPnlTextApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaPriceTag: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaPriceTagApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaProgress: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaProgressApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaQuoteCard: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaQuoteCardApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaRangeBar: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaRangeBarApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaRatingGauge: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaRatingGaugeApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaRatingText: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaRatingTextApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaRegimeStrip: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaRegimeStripApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaRollingText: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaRollingTextApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaSeasonalChart: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaSeasonalChartApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaSelect: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaSelectApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaSlider: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaSliderApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaSparkTile: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaSparkTileApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaSparkline: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaSparklineApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaStatementTable: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaStatementTableApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaStatusIcon: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaStatusIconApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaSwitch: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaSwitchApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaSymbolMark: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaSymbolMarkApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaTextField: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaTextFieldApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaToast: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaToastApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaToastHostContext: import("react").Context<((toast: KatanaToastRequest) => void) | null>
type KatanaToastRequest = { title: string; description?: string; tone?: Severity; }
const KatanaToggleGroup: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaToggleGroupApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaValuationBand: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaValuationBandApi: { name; schema }  // 推断类型太长，只记顶层属性
const KatanaWebSearch: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>
const KatanaWebSearchApi: { name; schema }  // 推断类型太长，只记顶层属性
const katanaCatalog: Catalog<ReactCatalogComponent, import("@a2ui/web_core").FunctionImplementation>
```
