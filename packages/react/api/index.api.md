# @katana-ui/react 公开 API

由 scripts/api-report.mjs 生成，别手改。1079 个导出。

```ts
const ARCADE_SPRITES: Record<string, number[][]>
function Accordion(AccordionProps) => import("react").JSX.Element
function AccordionContent(Omit<ComponentProps<typeof AccordionPanel>, 'children'> & { children?: ReactNode; }) => import("react").JSX.Element
function AccordionItem(ComponentProps<typeof AccordionEntry>) => import("react").JSX.Element
function AccordionTrigger(Omit<ComponentProps<typeof AccordionButton>, 'children'> & { children?: ReactNode; }) => import("react").JSX.Element
function AgentAvatar(AgentAvatarProps) => import("react").JSX.Element
type AgentAvatarProps = { seed: string; label: string; size?: number; animated?: boolean; className?: string; }
function AgentLanes(AgentLanesProps) => import("react").JSX.Element
type AgentLanesLabels = { status: Record<LaneTaskStatus, string>; tag: Record<'needs' | 'busy' | 'idle', string>; attention: (count: number) => string; approve: string; reject: string; open: string; tools: string; handoff: (agent: string) => string; }
type AgentLanesProps = { agents: readonly LaneAgent[]; tasks: readonly LaneTask[]; now: number; span?: number; onApprove?: (task: LaneTask) => void; onReject?: (task: LaneTask) => void; onOpen?: (task: LaneTask) => void; title: ReactNode; formatTime: (time: number) => string; labels: AgentLanesLabels; className?: string; }
function AgentRecap(AgentRecapProps) => import("react").JSX.Element
type AgentRecapLabels = { lanes: Record<RecapKind, string>; empty: Record<RecapKind, string>; tag: Record<RecapKind, string>; action: Record<'needs' | 'failed', string>; review: string; undo: string; redo: string; working?: string; acted: string; undone: string; more: (count: number) => string; named: (verb: string, title: string) => string; announce: (verb: string, title: string) => string; }
type AgentRecapProps = { events: readonly RecapEvent[]; since: number; until: number; onAction?: (event: RecapEvent, action: RecapAction) => unknown; onUndo?: (event: RecapEvent) => unknown; onRedo?: (event: RecapEvent) => unknown; limit?: number; title: ReactNode; formatTime: (time: number) => string; labels: AgentRecapLabels; className?: string; }
function AiApproval(AiApprovalProps) => import("react").JSX.Element
type AiApprovalFact = { label: string; value: ReactNode; tone?: 'up' | 'down'; }
type AiApprovalOption = { id: string; label: string; detail?: string; destructive?: boolean; primary?: boolean; hold?: { hint: string; confirmedLabel?: string; }; }
type AiApprovalProps = { question: string; options: readonly AiApprovalOption[]; facts?: readonly AiApprovalFact[]; children?: ReactNode; onDecide?: (option: AiApprovalOption) => void; resolvedId?: string; className?: string; }
function AiArtifact(AiArtifactProps) => import("react").JSX.Element
type AiArtifactLabels = { preview: string; code: string; views: string; copy?: string; copied?: string; }
type AiArtifactPane = 'preview' | 'code'
type AiArtifactProps = { title: string; labels: AiArtifactLabels; preview?: ReactNode; code?: ReactNode; defaultPane?: AiArtifactPane; copyText?: string; className?: string; }
function AiBranch(AiBranchProps) => import("react").JSX.Element
function AiBranchMessages(AiBranchMessagesProps) => import("react").JSX.Element
type AiBranchMessagesProps = { children: ReactNode; }
function AiBranchNext(StepProps) => import("react").JSX.Element
function AiBranchPage(AiBranchPageProps) => import("react").JSX.Element
type AiBranchPageProps = { format: (position: number, total: number) => string; className?: string; }
function AiBranchPrevious(StepProps) => import("react").JSX.Element
type AiBranchProps = HTMLAttributes<HTMLDivElement> & { defaultBranch?: number; onBranchChange?: (index: number) => void; }
function AiBranchSelector(AiBranchSelectorProps) => import("react").JSX.Element | null
type AiBranchSelectorProps = HTMLAttributes<HTMLDivElement> & { from: 'user' | 'assistant'; }
type AiContextBreakdownItem = { label: string; tokens: number; }
function AiContextMeter(AiContextMeterProps) => import("react").JSX.Element
type AiContextMeterProps = { used: number; limit: number; label: string; breakdown?: readonly AiContextBreakdownItem[]; warningAt?: number; dangerAt?: number; className?: string; }
function AiConversation(AiConversationProps) => import("react").JSX.Element
type AiConversationProps = { children: ReactNode; label: string; jumpLabel: string; contentKey?: string | number; className?: string; }
function AiDiff(AiDiffProps) => import("react").JSX.Element
type AiDiffLabels = { accept: string; reject: string; accepted: string; rejected: string; added: string; removed: string; context: string; }
type AiDiffLine = { content: string; kind: AiDiffLineKind; number?: number; }
type AiDiffLineKind = 'added' | 'removed' | 'context'
type AiDiffProps = { lines: readonly AiDiffLine[]; labels: AiDiffLabels; title?: string; onAccept?: () => void; onReject?: () => void; className?: string; }
function AiMessage(AiMessageProps) => import("react").JSX.Element
type AiMessageAuthor = 'user' | 'assistant'
type AiMessageLabels = { copy?: string; copied?: string; retry?: string; good?: string; bad?: string; }
type AiMessageProps = { children: ReactNode; from?: AiMessageAuthor; bubble?: boolean; avatar?: ReactNode; timestamp?: string; copyText?: string; onRetry?: () => void; onVote?: (vote: 'up' | 'down') => void; labels?: AiMessageLabels; className?: string; }
type AiPromptAttachment = { id: string; name: string; size?: number; }
function AiPromptInput(AiPromptInputProps) => import("react").JSX.Element
type AiPromptInputLabels = { send: string; stop: string; attach?: string; removeAttachment?: (name: string) => string; }
type AiPromptInputProps = { label: string; labels: AiPromptInputLabels; placeholder?: string; state?: AiState; onSubmit?: (value: string) => void; onStop?: () => void; value?: string; onValueChange?: (value: string) => void; attachments?: readonly AiPromptAttachment[]; onAttach?: () => void; onRemoveAttachment?: (id: string) => void; maxLength?: number; disabled?: boolean; children?: ReactNode; className?: string; }
function AiReasoning(AiReasoningProps) => import("react").JSX.Element
type AiReasoningLabels = { thinking: string; reasoning: string; thought: (seconds: number) => string; }
type AiReasoningProps = { children: ReactNode; labels: AiReasoningLabels; isStreaming?: boolean; collapseWhenDone?: boolean; defaultOpen?: boolean; duration?: number; className?: string; }
function AiResponse(AiResponseProps) => import("react").JSX.Element
type AiResponseCitation = { index: number; source: WebSource; }
type AiResponseProps = { text: string; citations?: readonly AiResponseCitation[]; isStreaming?: boolean; locale?: string; className?: string; }
type AiState = OrbState
function AiStatus(AiStatusProps) => import("react").JSX.Element
type AiStatusProps = { status?: AiStatusValue; state?: AiStatusState; label: string; detail?: string; elapsed?: number; className?: string; }
type AiStatusState = AiStatusValue
type AiStatusValue = 'thinking' | 'searching' | 'writing' | 'done' | 'error'
type AiSuggestion = { id: string; label: string; }
function AiSuggestions(AiSuggestionsProps) => import("react").JSX.Element
type AiSuggestionsProps = { suggestions: readonly AiSuggestion[]; onSelect?: (suggestion: AiSuggestion) => void; label?: string; className?: string; }
type AiTask = { id: string; label: string; status: AiTaskStatus; note?: string; children?: readonly AiTask[]; }
function AiTaskList(AiTaskListProps) => import("react").JSX.Element
type AiTaskListProps = { tasks: readonly AiTask[]; label: string; statusLabels: Readonly<Record<AiTaskStatus, string>>; className?: string; }
type AiTaskStatus = 'pending' | 'running' | 'done' | 'failed'
function AiToolCall(AiToolCallProps) => import("react").JSX.Element
type AiToolCallLabels = { status: Readonly<Record<AiToolCallStatus, string>>; args: string; result: string; }
type AiToolCallProps = { name: string; labels: AiToolCallLabels; status?: AiToolCallStatus; args?: ReactNode; result?: ReactNode; summary?: string; defaultOpen?: boolean; className?: string; }
type AiToolCallStatus = 'pending' | 'running' | 'success' | 'error'
function Alert(ComponentProps<'div'> & { tone?: Severity | 'default' | null; }) => import("react").JSX.Element
function AlertDescription(ComponentProps<'div'>) => import("react").JSX.Element
function AlertDialog(ComponentProps<typeof AlertDialogPrimitive.Root>) => import("react").JSX.Element
function AlertDialogAction(Omit<ComponentProps<typeof Button>, 'variant'> & { variant?: 'primary' | 'danger' | 'default'; }) => import("react").JSX.Element
function AlertDialogBody(ComponentProps<'div'>) => import("react").JSX.Element
function AlertDialogCancel(ComponentProps<typeof Button>) => import("react").JSX.Element
function AlertDialogContent(ComponentProps<typeof AlertDialogPrimitive.Content> & { size?: 'default' | 'sm'; overlayClassName?: string; }) => import("react").JSX.Element
function AlertDialogDescription(ComponentProps<typeof AlertDialogPrimitive.Description>) => import("react").JSX.Element
function AlertDialogFooter(ComponentProps<'div'>) => import("react").JSX.Element
function AlertDialogHeader(ComponentProps<'div'>) => import("react").JSX.Element
function AlertDialogOverlay(ComponentProps<typeof AlertDialogPrimitive.Overlay>) => import("react").JSX.Element
function AlertDialogPortal(ComponentProps<typeof AlertDialogPrimitive.Portal>) => import("react").JSX.Element
function AlertDialogTitle(ComponentProps<typeof AlertDialogPrimitive.Title>) => import("react").JSX.Element
function AlertDialogTrigger(ComponentProps<typeof AlertDialogPrimitive.Trigger>) => import("react").JSX.Element
function AlertTitle(ComponentProps<'div'>) => import("react").JSX.Element
function AnimatedAvatarGroup(AnimatedAvatarGroupProps) => import("react").JSX.Element
type AnimatedAvatarGroupItem = { code: string; name: string; src?: string; }
type AnimatedAvatarGroupProps = { items: readonly AnimatedAvatarGroupItem[]; label: string; maxVisible?: number; size?: number; overlap?: number; expandOnHover?: boolean; className?: string; }
function AnimatedFileUpload(AnimatedFileUploadProps) => import("react").JSX.Element
type AnimatedFileUploadProps = { onFilesSelected: (files: File[]) => void; labels: FileUploadLabels; accept?: string; multiple?: boolean; maxSize?: number; disabled?: boolean; className?: string; }
function AnimatedList(AnimatedListProps) => import("react").JSX.Element
type AnimatedListItem = { id: string; content: ReactNode; label?: string; }
type AnimatedListProps = { items: readonly AnimatedListItem[]; label: string; maxVisible?: number; enterFrom?: 'top' | 'bottom'; recede?: boolean; stagger?: number; highlightNew?: boolean; pauseOnHover?: boolean; pendingLabel?: (count: number) => string; onItemClick?: (id: string) => void; className?: string; }
function AnimatedStepper(AnimatedStepperProps) => import("react").JSX.Element
type AnimatedStepperLabels = { steps: string; step: (index: number, label: string) => string; completed: string; current: string; }
type AnimatedStepperProps = { steps: readonly AnimatedStepperStep[]; labels: AnimatedStepperLabels; currentStep?: number; defaultStep?: number; onStepChange?: (step: number) => void; allowClickNavigation?: boolean; orientation?: 'horizontal' | 'vertical'; className?: string; }
type AnimatedStepperStep = { label: string; description?: string; icon?: ReactNode; content?: ReactNode; }
function AnimatedTags(AnimatedTagsProps) => import("react").JSX.Element
type AnimatedTagsLabels = { selected: string; available: string; empty: string; remove: (tag: string) => string; add: (tag: string) => string; }
type AnimatedTagsProps = { tags: readonly string[]; selected?: readonly string[]; defaultSelected?: readonly string[]; onChange?: (selected: string[]) => void; labels: AnimatedTagsLabels; className?: string; }
function ApertureBlurTransition(ApertureBlurTransitionProps) => import("react").JSX.Element
type ApertureBlurTransitionProps = Omit<ShaderTransitionStageProps, 'spec' | 'variantIndex'>
const ArcadePixel: (ArcadePixelProps) => import("react").JSX.Element
type ArcadePixelAnimate = 'none' | 'type' | 'wipe' | 'blink' | 'marquee'
interface ArcadePixelProps { animate?: ArcadePixelAnimate; className?: string; columns?: number; crt?: boolean; gap?: number; glow?: boolean | number; loop?: boolean; palette?: string[]; pixelSize?: number; scanlines?: boolean; speed?: number; sprite?: number[][]; text?: string; label?: string; }
type AsciiColorMode = 'mono' | 'source'
const AsciiRender: (AsciiRenderProps) => import("react").JSX.Element
interface AsciiRenderProps { alt: string; charset?: string; className?: string; color?: AsciiColorMode; columns?: number; fontSize?: number; fps?: number; invert?: boolean; paused?: boolean; source: AsciiRenderSource; }
interface AsciiRenderSource { src: string; type: 'image' | 'video'; }
const AuroraCurtain: (AuroraCurtainProps) => import("react").JSX.Element
interface AuroraCurtainProps { bands?: number; blur?: number; children?: ReactNode; className?: string; colors?: string[]; direction?: AuroraDirection; intensity?: number; noise?: number | boolean; paused?: boolean; speed?: number; }
type AuroraDirection = 'up' | 'down'
function Avatar(AvatarProps) => import("react").JSX.Element
function AvatarGroup(AvatarGroupProps) => import("react").JSX.Element
type AvatarGroupProps = { children: ReactNode; label: string; max?: number; size?: AvatarSize; overflowLabel?: (count: number) => string; className?: string; }
type AvatarProps = Omit<ComponentProps<typeof AvatarRoot>, 'children'> & { src?: string; alt: string; fallback: ReactNode; size?: AvatarSize; status?: AvatarStatusValue; statusLabel?: string; }
type AvatarSize = 'sm' | 'md' | 'lg'
type AvatarStatusValue = 'online' | 'away' | 'busy' | 'offline'
function AwaySummary(AwaySummaryProps) => import("react").JSX.Element
type AwaySummaryLabels = { heading: (since: number, now: number) => string; counts: (counts: Record<RecapKind, number>) => string; mark: Record<RecapKind, string>; action: Record<RecapKind, string>; working?: string; named: (verb: string, title: string) => string; more: (count: number) => string; less: string; gotIt: string; divider: (since: number, now: number) => string; }
type AwaySummaryProps = { since: number; now: number; items: readonly RecapEvent[]; onAction?: (item: RecapEvent) => unknown; onDismiss?: () => void; collapsed?: boolean; defaultCollapsed?: boolean; onCollapsedChange?: (collapsed: boolean) => void; limit?: number; labels: AwaySummaryLabels; className?: string; }
function BadgeGroup({ items: readonly BadgeItem[]; }) => import("react").JSX.Element | null
type BadgeItem = { id: string; label: string; text: string; tone?: Severity; }
const BorderBeam: (BorderBeamProps) => import("react").JSX.Element
interface BorderBeamProps { active?: boolean; beams?: number; borderWidth?: number; children?: ReactNode; className?: string; colorFrom?: string; colorTo?: string; delay?: number; duration?: number; pauseOnHover?: boolean; radius?: BorderBeamRadius; reverse?: boolean; size?: number; }
type BorderBeamRadius = number | 'squircle'
function Breadcrumb(BreadcrumbProps) => import("react").JSX.Element
type BreadcrumbItem = { label: ReactNode; href?: string; }
type BreadcrumbProps = { items: readonly BreadcrumbItem[]; label: string; separator?: ReactNode; className?: string; }
function Button(ComponentProps<'button'> & Omit<VariantProps<typeof buttonVariants>, 'size'> & { size?: ButtonSize | 'default' | null; asChild?: boolean; effect?: ButtonEffect; magnetStrength?: number; magnetRadius?: number; pending?: boolean; spinIcon?: boolean; }) => import("react").JSX.Element
type ButtonSize = 'sm' | 'md' | 'icon'
function Calendar(CalendarProps) => import("react").JSX.Element
type CalendarLabels = { previousMonth: string; nextMonth: string; }
type CalendarProps = { value?: string; defaultValue?: string; onValueChange?: (day: string) => void; min?: string; max?: string; unavailable?: (day: string) => boolean; defaultFocusedValue?: string; weekStart?: WeekStart; locale: string; label: string; labels: CalendarLabels; disabled?: boolean; className?: string; }
function Card(ComponentProps<'div'> & VariantProps<typeof cardVariants> & { asChild?: boolean; }) => import("react").JSX.Element
function CardAction(ComponentProps<'div'>) => import("react").JSX.Element
function CardContent(ComponentProps<'div'>) => import("react").JSX.Element
function CardDescription(ComponentProps<'div'>) => import("react").JSX.Element
function CardFooter(ComponentProps<'div'>) => import("react").JSX.Element
function CardHeader(ComponentProps<'div'>) => import("react").JSX.Element
function CardTitle(ComponentProps<'div'>) => import("react").JSX.Element
function Checkbox(ComponentProps<typeof CheckboxRoot> & { indicator?: 'square' | 'check'; }) => import("react").JSX.Element
function CheckboxGroup(Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange'> & { value?: readonly string[]; defaultValue?: readonly string[]; onValueChange?: (value: string[]) => void; allValues?: readonly string[]; disabled?: boolean; }) => import("react").JSX.Element
function CheckboxGroupItem({ value?: string; parent?: boolean; disabled?: boolean; children: ReactNode; className?: string; indicator?: ComponentProps<typeof Checkbox>['indicator']; }) => import("react").JSX.Element
function ChipGroup(ChipGroupProps) => import("react").JSX.Element
type ChipGroupLabels = { clear?: string; }
type ChipGroupProps = { items: readonly ChipItem[]; value: readonly string[]; onValueChange: (value: string[]) => void; label: string; selection?: 'multiple' | 'single'; labels?: ChipGroupLabels; clearLabel?: string; className?: string; }
type ChipItem = { value: string; label: string; count?: number; disabled?: boolean; }
function ChromaBlurTransition(ChromaBlurTransitionProps) => import("react").JSX.Element
type ChromaBlurTransitionProps = Omit<ShaderTransitionStageProps, 'spec' | 'variantIndex'>
function Cluster(ClusterProps) => import("react").JSX.Element
type ClusterProps = HTMLAttributes<HTMLElement> & { gap?: SpaceStep; align?: 'start' | 'center' | 'end' | 'baseline' | 'stretch'; justify?: 'start' | 'center' | 'end' | 'between'; as?: LayoutTag; }
function CodeBlock(CodeBlockProps) => import("react").JSX.Element
type CodeBlockLabels = { copy: string; copied: string; }
type CodeBlockProps = { code: string; language?: string; accent?: string; filename?: string; showHeader?: boolean; showLineNumbers?: boolean; showCopyButton?: boolean; highlightLines?: readonly number[]; labels?: CodeBlockLabels; copyLabel?: string; copiedLabel?: string; className?: string; }
function CodeChip({ children: ReactNode; className?: string; }) => import("react").JSX.Element
function CodeName({ children: ReactNode; className?: string; }) => import("react").JSX.Element
function Collapsible(Omit<ComponentProps<typeof CollapsibleRoot>, 'slot'> & { as?: ElementType; slot?: string; }) => import("react").JSX.Element
function CollapsibleContent(Omit<ComponentProps<typeof CollapsiblePanel>, 'children'> & { children?: ReactNode; bare?: boolean; as?: ElementType; }) => import("react").JSX.Element
function CollapsibleTrigger(Omit<ComponentProps<typeof CollapsibleButton>, 'children' | 'slot'> & { children?: ReactNode; bare?: boolean; slot?: string; }) => import("react").JSX.Element
function Combobox(ComponentProps<typeof Popover>) => import("react").JSX.Element
function ComboboxContent(ComponentProps<typeof PopoverContent> & { label: string; commandProps?: ComponentProps<typeof Command>; }) => import("react").JSX.Element
const ComboboxEmpty: (ComponentProps<typeof CommandPrimitive.Empty>) => import("react").JSX.Element
const ComboboxGroup: (ComponentProps<typeof CommandPrimitive.Group>) => import("react").JSX.Element
const ComboboxInput: (ComponentProps<typeof CommandPrimitive.Input>) => import("react").JSX.Element
function ComboboxItem(Omit<ComponentProps<typeof CommandItem>, 'prefix'> & { selected?: boolean; prefix?: ReactNode; description?: ReactNode; }) => import("react").JSX.Element
const ComboboxList: (ComponentProps<typeof CommandPrimitive.List>) => import("react").JSX.Element
function ComboboxTrigger(ComponentProps<typeof PopoverTrigger>) => import("react").JSX.Element
function Command(ComponentProps<typeof CommandPrimitive>) => import("react").JSX.Element
function CommandDialog(ComponentProps<typeof Dialog> & { title: string; description: string; className?: string; commandProps?: ComponentProps<typeof CommandPrimitive>; }) => import("react").JSX.Element
function CommandEmpty(ComponentProps<typeof CommandPrimitive.Empty>) => import("react").JSX.Element
function CommandGroup(ComponentProps<typeof CommandPrimitive.Group>) => import("react").JSX.Element
function CommandInput(ComponentProps<typeof CommandPrimitive.Input>) => import("react").JSX.Element
function CommandItem(ComponentProps<typeof CommandPrimitive.Item>) => import("react").JSX.Element
function CommandList(ComponentProps<typeof CommandPrimitive.List>) => import("react").JSX.Element
function CommandPalette(CommandPaletteProps) => import("react").JSX.Element
type CommandPaletteLabels = { title: string; description: string; placeholder: string; empty: string; recent: string; ungrouped?: string; steps?: Partial<CommandStepsLabels>; }
type CommandPaletteProps = { open: boolean; onOpenChange: (open: boolean) => void; commands: readonly PaletteCommand[]; labels: CommandPaletteLabels; recent?: readonly string[]; onRecentChange?: (next: string[]) => void; recentKey?: string; recentLimit?: number; onRun?: (commandId: string, selections: StepSelections) => void; }
function CommandSeparator(ComponentProps<'div'> & { alwaysRender?: boolean; }) => import("react").JSX.Element | null
function CommandShortcut(ComponentProps<'span'>) => import("react").JSX.Element
type CommandStepsLabels = { steps: (count: number) => string; selected: (count: number) => string; stepOf: (step: number, total: number, heading?: string) => string; back: string; next: string; run: string; selectAll: string; }
function CompactValue(CompactFormat & { value: number | null | undefined; unit?: string; className?: string; }) => import("react").JSX.Element | "—"
function CompareBar(CompareBarProps) => import("react").JSX.Element
type CompareBarProps = { a: CompareBarSide; b: CompareBarSide; label: string; className?: string; }
type CompareBarSide = { label: string; value: number; text: string; }
function ContextMenu(ComponentProps<typeof ContextMenuPrimitive.Root>) => import("react").JSX.Element
function ContextMenuCheckboxItem(ComponentProps<typeof ContextMenuPrimitive.CheckboxItem> & { bare?: boolean; }) => import("react").JSX.Element
function ContextMenuContent(ComponentProps<typeof ContextMenuPrimitive.Content>) => import("react").JSX.Element
function ContextMenuGroup(ComponentProps<typeof ContextMenuPrimitive.Group>) => import("react").JSX.Element
function ContextMenuItem(ComponentProps<typeof ContextMenuPrimitive.Item> & { variant?: 'default' | 'danger'; bare?: boolean; }) => import("react").JSX.Element
function ContextMenuLabel(ComponentProps<typeof ContextMenuPrimitive.Label>) => import("react").JSX.Element
function ContextMenuPortal(ComponentProps<typeof ContextMenuPrimitive.Portal>) => import("react").JSX.Element
function ContextMenuRadioGroup(ComponentProps<typeof ContextMenuPrimitive.RadioGroup>) => import("react").JSX.Element
function ContextMenuRadioItem(ComponentProps<typeof ContextMenuPrimitive.RadioItem>) => import("react").JSX.Element
function ContextMenuSeparator(ComponentProps<typeof ContextMenuPrimitive.Separator>) => import("react").JSX.Element
function ContextMenuShortcut(ComponentProps<'kbd'>) => import("react").JSX.Element
function ContextMenuSub(ComponentProps<typeof ContextMenuPrimitive.Sub>) => import("react").JSX.Element
function ContextMenuSubContent(ComponentProps<typeof ContextMenuPrimitive.SubContent>) => import("react").JSX.Element
function ContextMenuSubTrigger(ComponentProps<typeof ContextMenuPrimitive.SubTrigger>) => import("react").JSX.Element
function ContextMenuTrigger(ComponentProps<typeof ContextMenuPrimitive.Trigger>) => import("react").JSX.Element
type CopyFailReason = 'unsupported' | 'denied' | 'render'
type CopyImageOptions = { filename?: string; background?: string; scale?: number; noDownload?: boolean; embedFonts?: boolean; }
type CopyResult = { status: 'copied'; kind: 'image' | 'text'; } | { status: 'downloaded'; kind: 'image'; reason: Exclude<CopyFailReason, 'render'>; filename: string; } | { status: 'failed'; kind: 'image' | 'text'; reason: CopyFailReason; }
function CopyToast(CopyToastProps) => import("react").JSX.Element | null
type CopyToastItem = { id: number; result: CopyResult; phase: ToastPhase; }
type CopyToastLabels = { region: string; copiedImage: string; copiedText: string; downloaded: string; failed: string; unsupported: string; denied: string; render: string; close: string; }
type CopyToastProps = { toast: CopyToastItem | null; labels: CopyToastLabels; onDismiss?: () => void; onPause?: () => void; onResume?: () => void; position?: ToastPosition; viewport?: boolean; }
function CountBadge(CountBadgeProps) => import("react").JSX.Element
type CountBadgePosition = 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left'
type CountBadgeProps = { children?: ReactNode; variant?: 'dot' | 'count' | 'status'; count?: number; max?: number; showZero?: boolean; status?: CountBadgeStatus; ping?: boolean; position?: CountBadgePosition; label: string; className?: string; }
type CountBadgeStatus = 'online' | 'offline' | 'busy' | 'away'
const CursorImageTrail: (CursorImageTrailProps) => import("react").JSX.Element
interface CursorImageTrailProps { children: ReactNode; className?: string; distance?: number; imageSize?: number; images: CursorTrailImage[]; lifetime?: number; poolSize?: number; rotate?: number; velocityScale?: number; }
interface CursorTrailImage { alt: string; src: string; }
const DEFAULT_FONTS: FontChoice
const DEFAULT_RENDERING: RenderingSettingsValue
const DEFAULT_SNAP_POINTS: readonly number[]
const DITHER_CHART_VARIANTS: readonly ["line", "bar", "stacked", "donut", "gauge", "funnel", "heatmap"]
const DOT_FIELD_PRESETS: { loading; idle; connecting; syncing; thinking; streaming; typing; live; progress; progress-ring; done; error; departures; life }  // 推断类型太长，只记顶层属性
const DOT_FIELD_PRESET_NAMES: ("live" | "loading" | "typing" | "life" | "progress" | "idle" | "connecting" | "syncing" | "thinking" | "streaming" | "progress-ring" | "done" | "error" | "departures")[]
const DOT_LAYOUTS: readonly DotLayout[]
const DOT_PATTERNS: { pulse; breathe; ripple; spinner; orbit; radar; scan; wave; spiral; helix; snake; bounce; typing; equalizer; rain; sparkle; plasma; metaballs; heartbeat; life; fill; progress; check; cross; text }  // 推断类型太长，只记顶层属性
const DOT_PATTERN_NAMES: ("text" | "spinner" | "pulse" | "breathe" | "ripple" | "orbit" | "radar" | "scan" | "wave" | "spiral" | "helix" | "snake" | "bounce" | "typing" | "equalizer" | "rain" | "sparkle" | "plasma" | "metaballs" | "heartbeat" | "life" | "fill" | "progress" | "check" | "cross")[]
const DOT_PITCH: 6
const DOT_SHAPES: readonly DotShape[]
const DOT_SIZE: 4
const DOT_TONE_COLOR: Readonly<Record<DotTone, string>>
type DateRange = { start: string; end: string; }
type DateRangeLabels = { start: string; end: string; pickRange: string; calendar: string; previousMonth: string; nextMonth: string; presets: string; preset: Readonly<Record<RangePreset, string>>; custom: string; }
function DateRangePicker(DateRangePickerProps) => import("react").JSX.Element
type DateRangePickerProps = { value: DateRange | null; onValueChange?: (range: DateRange) => void; onValue?: (range: DateRange) => void; today: string; weekStart?: WeekStart; min?: string; max?: string; labels: DateRangeLabels; locale: string; className?: string; }
function DateTimeInput(DateTimeInputProps) => import("react").JSX.Element
type DateTimeInputProps = { label: string; date: string; onDate: (value: string) => void; time?: string; onTime?: (value: string) => void; seconds?: boolean; min?: string; max?: string; size?: 'sm' | 'md'; autoFocus?: boolean; className?: string; labels: DateTimeLabels; locale: string; }
type DateTimeLabels = { date: (label: string) => string; pickDate: (label: string) => string; calendar: (label: string) => string; time: (label: string) => string; previousMonth: string; nextMonth: string; }
type Decision = { id: string; question: string; context?: string; agent: string; model?: string; risk?: 'high' | 'medium' | 'low'; options: readonly DecisionOption[]; }
type DecisionChoice = { option: DecisionOption; } | { other: string; }
type DecisionEffect = string | { text: string; note: string; source?: string; }
type DecisionOption = { id: string; label: string; effects?: readonly DecisionEffect[]; pick?: boolean; }
function DecisionTree(DecisionTreeProps) => import("react").JSX.Element
type DecisionTreeLabels = { agentPick: string; risk: Record<'high' | 'medium', string>; other: string; otherField: string; send: string; position: (index: number, count: number) => string; previous: string; next: string; chose: (question: string, choice: string) => string; sent: (question: string) => string; empty: string; }
type DecisionTreeProps = { decisions: readonly Decision[]; onChoose?: (decision: Decision, choice: DecisionChoice) => unknown; allowOther?: boolean; title: ReactNode; labels: DecisionTreeLabels; className?: string; }
function DeleteButton(DeleteButtonProps) => import("react").JSX.Element
type DeleteButtonLabels = { confirm: string; cancel: string; done?: string; kept?: string; }
type DeleteButtonProps = { label: string; labels?: DeleteButtonLabels; confirmLabel?: string; cancelLabel?: string; doneLabel?: string; keptLabel?: string; onConfirm?: () => void; onCancel?: () => void; disabled?: boolean; className?: string; }
function Dialog(ComponentProps<typeof DialogPrimitive.Root>) => import("react").JSX.Element
function DialogBody(ComponentProps<'div'>) => import("react").JSX.Element
function DialogClose(ComponentProps<typeof DialogPrimitive.Close>) => import("react").JSX.Element
function DialogContent(ComponentProps<typeof DialogPrimitive.Content> & { closeLabel?: string; bare?: boolean; overlayClassName?: string; }) => import("react").JSX.Element
function DialogDescription(ComponentProps<typeof DialogPrimitive.Description> & { bare?: boolean; }) => import("react").JSX.Element
function DialogFooter(ComponentProps<'div'>) => import("react").JSX.Element
function DialogHeader(ComponentProps<'div'>) => import("react").JSX.Element
function DialogOverlay(ComponentProps<typeof DialogPrimitive.Overlay>) => import("react").JSX.Element
function DialogPortal(ComponentProps<typeof DialogPrimitive.Portal>) => import("react").JSX.Element
function DialogTitle(ComponentProps<typeof DialogPrimitive.Title> & { bare?: boolean; }) => import("react").JSX.Element
function DialogTrigger(ComponentProps<typeof DialogPrimitive.Trigger>) => import("react").JSX.Element
type DitherAlgorithm = 'bayer' | 'atkinson' | 'floyd-steinberg' | 'threshold'
function DitherChart(DitherChartProps) => import("react").JSX.Element
type DitherChartMatrixOrder = 2 | 4 | 8
type DitherChartPoint = { value: number; }
type DitherChartProps = { data: readonly DitherChartSeries[]; description: string; variant?: DitherChartVariant; width?: number; height?: number; pixelSize?: number; matrix?: DitherChartMatrixOrder; palette?: readonly string[]; animate?: boolean; className?: string; }
type DitherChartSeries = { color?: string; points: readonly DitherChartPoint[]; }
type DitherChartVariant = (typeof DITHER_CHART_VARIANTS)[number]
const DitherImage: (DitherImageProps) => import("react").JSX.Element
interface DitherImageProps { algorithm?: DitherAlgorithm; alt: string; className?: string; height?: number; levels?: number; palette?: string[]; pixelSize?: number; progressive?: boolean; src: string; width?: number; }
function Dock(DockProps) => import("react").JSX.Element
type DockItem = { id: string; label: string; icon: ReactNode; active?: boolean; onSelect?: () => void; }
type DockProps = { items: readonly DockItem[]; label: string; baseSize?: number; gap?: number; magnification?: number; distance?: number; orientation?: 'horizontal' | 'vertical'; className?: string; }
type DotCell = { ix: number; iy: number; x: number; y: number; u: number; v: number; nx: number; ny: number; r: number; a: number; k: number; }
function DotField(DotFieldProps) => import("react").JSX.Element
type DotFieldConfig = { pattern: DotPattern; layout: DotLayout; shape: DotShape; cols: number; rows: number; tone: DotTone; speed: number; }
type DotFieldPreset = keyof typeof DOT_FIELD_PRESETS
type DotFieldProps = { preset?: DotFieldPreset; pattern?: DotPattern; layout?: DotLayout; shape?: DotShape; cols?: number; rows?: number; pitch?: number; size?: number; value?: number; level?: number; text?: string; speed?: number; tone?: DotTone; color?: string; ghost?: number; render?: 'alpha' | 'size'; seed?: number; paused?: boolean; label: string; className?: string; }
type DotLattice = { cells: readonly DotCell[]; cols: number; rows: number; width: number; height: number; layout: DotLayout; }
type DotLayout = 'square' | 'rounded' | 'circle' | 'ring' | 'capsule' | 'bar' | 'hex'
function DotMatrix({ id: string; color?: string; }) => import("react").JSX.Element
type DotPattern = keyof typeof DOT_PATTERNS
type DotShape = 'square' | 'round' | 'diamond' | 'plus' | 'cross' | 'ring' | 'tick' | 'dash'
type DotTone = 'neutral' | 'accent' | 'info' | 'ok' | 'warn' | 'danger'
const DrawingCursor: (DrawingCursorProps) => import("react").JSX.Element
type DrawingCursorHandle = { clear: () => void; toDataURL: (type?: string, quality?: number) => string; }
type DrawingCursorProps = { blend?: GlobalCompositeOperation; children?: ReactNode; className?: string; clearOnLeave?: boolean; color?: string; decay?: number; lineWidth?: number; paused?: boolean; ref?: Ref<DrawingCursorHandle>; smoothing?: number; taper?: boolean; }
function DropdownMenu(ComponentProps<typeof DropdownMenuPrimitive.Root>) => import("react").JSX.Element
function DropdownMenuCheckboxItem(ComponentProps<typeof DropdownMenuPrimitive.CheckboxItem> & { bare?: boolean; }) => import("react").JSX.Element
function DropdownMenuContent(ComponentProps<typeof DropdownMenuPrimitive.Content> & { morph?: boolean; }) => import("react").JSX.Element
function DropdownMenuGroup(ComponentProps<typeof DropdownMenuPrimitive.Group>) => import("react").JSX.Element
function DropdownMenuItem(ComponentProps<typeof DropdownMenuPrimitive.Item> & { variant?: 'default' | 'danger'; bare?: boolean; }) => import("react").JSX.Element
function DropdownMenuLabel(ComponentProps<typeof DropdownMenuPrimitive.Label>) => import("react").JSX.Element
function DropdownMenuPortal(ComponentProps<typeof DropdownMenuPrimitive.Portal>) => import("react").JSX.Element
function DropdownMenuRadioGroup(ComponentProps<typeof DropdownMenuPrimitive.RadioGroup>) => import("react").JSX.Element
function DropdownMenuRadioItem(ComponentProps<typeof DropdownMenuPrimitive.RadioItem>) => import("react").JSX.Element
function DropdownMenuSeparator(ComponentProps<typeof DropdownMenuPrimitive.Separator>) => import("react").JSX.Element
function DropdownMenuShortcut(ComponentProps<'kbd'>) => import("react").JSX.Element
function DropdownMenuSub(ComponentProps<typeof DropdownMenuPrimitive.Sub>) => import("react").JSX.Element
function DropdownMenuSubContent(ComponentProps<typeof DropdownMenuPrimitive.SubContent>) => import("react").JSX.Element
function DropdownMenuSubTrigger(ComponentProps<typeof DropdownMenuPrimitive.SubTrigger>) => import("react").JSX.Element
function DropdownMenuTrigger(ComponentProps<typeof DropdownMenuPrimitive.Trigger>) => import("react").JSX.Element
function DurationPicker(DurationPickerProps) => import("react").JSX.Element
type DurationPickerLabels = { hours: string; minutes: string; edit: string; save: string; hoursInput: string; minutesInput: string; }
type DurationPickerProps = { value?: DurationValue; defaultValue?: DurationValue; onValueChange?: (value: DurationValue) => void; onChange?: (value: DurationValue) => void; onConfirm?: (value: DurationValue) => void; onEditingChange?: (editing: boolean) => void; defaultEditing?: boolean; maxHours?: number; maxMinutes?: number; labels: DurationPickerLabels; disabled?: boolean; className?: string; }
type DurationValue = { hours: number; minutes: number; }
function DynamicIsland(DynamicIslandProps) => import("react").JSX.Element
type DynamicIslandProps = { view: string; children: ReactNode; label: string; bounce?: number; className?: string; }
const EmbossSurface: (EmbossSurfaceProps) => import("react").JSX.Element
interface EmbossSurfaceProps { as?: ElementType; children: ReactNode; className?: string; color?: string; depth?: number; interactive?: boolean; lightAngle?: number; softness?: number; variant?: EmbossSurfaceVariant; }
type EmbossSurfaceVariant = 'emboss' | 'deboss' | 'plaster' | 'metal-stamp'
type Emphasis = 'hero' | 'standard' | 'compact'
function EmphasisProvider(EmphasisProviderProps) => import("react").JSX.Element
type EmphasisProviderProps = { value: Emphasis; children?: ReactNode; }
type ExpandableCard = { id: string; title: string; face?: ReactNode; detail: ReactNode; }
function ExpandableCards(ExpandableCardsProps) => import("react").JSX.Element
type ExpandableCardsProps = { cards: readonly ExpandableCard[]; label: string; selected?: string | null; onSelect?: (id: string | null) => void; collapsedWidth?: number; expandedWidth?: number; height?: number; className?: string; }
function ExpandableNavbar(ExpandableNavbarProps) => import("react").JSX.Element
type ExpandableNavbarItem = { id: string; label: string; panel: ReactNode; }
type ExpandableNavbarProps = { items: readonly ExpandableNavbarItem[]; label: string; openId?: string | null; onOpenChange?: (id: string | null) => void; openOnHover?: boolean; closeDelay?: number; width?: number | string; className?: string; }
function ExposureSlider(ExposureSliderProps) => import("react").JSX.Element
type ExposureSliderProps = { label: string; min?: number; max?: number; step?: number; value?: number; defaultValue?: number; onValueChange?: (value: number) => void; format?: (value: number) => string; tone?: 'accent' | 'pnl'; showIndicator?: boolean; className?: string; }
const FONT_CATALOG: readonly FontOption[]
const FRESHNESS_STATES: readonly FreshnessState[]
function FanOutGrid(FanOutGridProps) => import("react").JSX.Element
type FanOutGridLabels = { status: Record<FanTaskStatus, string>; grid: string; progress: (finished: number, total: number) => string; live: (percent: number) => string; eta: (text: string | null) => string; cost: (text: string) => string; worker: string; took: string; attempts: string; result: string; error: string; filter: string; retry: (count: number) => string; hint: string; }
type FanOutGridProps = { tasks: readonly FanTask[]; title: ReactNode; job?: string; workers?: number; onRetry?: (ids: readonly string[]) => void; onSelect?: (task: FanTask | null) => void; formatCost: (cost: number) => string; formatDuration: (ms: number) => string; labels: FanOutGridLabels; className?: string; }
type FanTask = { id: string; label: string; status: FanTaskStatus; worker?: string; start?: number; end?: number; cost?: number; attempts?: number; result?: string; error?: string; }
type FanTaskStatus = 'queued' | 'running' | 'retrying' | 'done' | 'failed'
function Field(ComponentProps<'div'> & VariantProps<typeof fieldVariants> & { invalid?: boolean; disabled?: boolean; shakeOnInvalid?: boolean; }) => import("react").JSX.Element
function FieldContent(ComponentProps<'div'>) => import("react").JSX.Element
function FieldDescription(ComponentProps<'p'>) => import("react").JSX.Element
function FieldError(ComponentProps<'div'> & { reserve?: FieldErrorReserve; }) => import("react").JSX.Element
function FieldGroup(ComponentProps<'div'>) => import("react").JSX.Element
type FieldInput = { value?: number; level?: number; text?: string; seed: number; }
function FieldLabel(ComponentProps<typeof Label>) => import("react").JSX.Element
function FieldLegend(ComponentProps<'legend'>) => import("react").JSX.Element
function FieldSeparator(ComponentProps<'div'>) => import("react").JSX.Element
function FieldSet(ComponentProps<'fieldset'>) => import("react").JSX.Element
function FileTree(FileTreeProps) => import("react").JSX.Element
type FileTreeItem = { id: string; name: string; type: 'file' | 'folder'; children?: readonly FileTreeItem[]; icon?: ReactNode; badge?: ReactNode; }
type FileTreeProps = { items: readonly FileTreeItem[]; label: string; defaultExpanded?: readonly string[]; expanded?: readonly string[]; onExpandedChange?: (expanded: string[]) => void; selected?: string; onSelectedChange?: (id: string) => void; indent?: number; showLines?: boolean; className?: string; }
type FileUploadLabels = { zone: string; idle: string; dragging: string; list: string; remove: (fileName: string) => string; tooLarge: (count: number, limit: string) => string; }
function FilterBar(FilterBarProps) => import("react").JSX.Element
type FilterBarLabels = { bar: string; add: string; more: string; reset: string; search: string; noMatch: string; presets: string; manual: string; operator: string; value: string; apply: string; remove: string; clear: string; back: string; otherGroup: string; undo?: string; redo?: string; }
type FilterBarProps = { fields: readonly FilterField[]; value: readonly FilterCondition[]; onValueChange?: (next: FilterCondition[]) => void; onChange?: (next: FilterCondition[]) => void; labels: FilterBarLabels; defaultShown?: readonly string[]; className?: string; }
type FilterCondition = { id: string; field: string; op: string; value: string; label?: string; }
type FilterField = { key: string; label: string; group?: string; input?: 'number' | 'text'; operators: readonly FilterOperator[]; presets?: readonly FilterPreset[]; shown?: boolean; }
type FilterOperator = { value: string; label: string; }
type FilterPreset = { key: string; label: string; hint?: string; op: string; value: string; }
type FlagDef = { id: string; label: string; color: Severity; }
function FlagFilter(FlagFilterProps) => import("react").JSX.Element | null
type FlagFilterProps = { flags: Flags; label: string; itemLabel?: (flag: FlagDef, count: number) => string; showEmpty?: boolean; className?: string; }
function FlagGlyph(FlagGlyphProps) => import("react").JSX.Element
type FlagGlyphProps = { color?: Severity; hollow?: boolean; }
type FlagMap = Readonly<Record<string, string>>
function FlagMark(FlagMarkProps) => import("react").JSX.Element | null
type FlagMarkProps = { flag?: FlagDef; onToggle?: () => void; label: string; focusable?: boolean; alwaysShown?: boolean; className?: string; }
type FlagMenuItem = { key: string; label: string; icon?: ReactNode; onSelect: () => void; }
type Flags = { flags: readonly FlagDef[]; value: FlagMap; flagOf: (id: string) => FlagDef | undefined; setFlag: (id: string, flag: string | null) => void; toggle: (id: string) => void; clearAll: () => void; counts: Readonly<Record<string, number>>; filter: string | null; setFilter: (flag: string | null) => void; filterRows: <Row>(rows: readonly Row[], rowId: (row: Row) => string) => readonly Row[]; menu: (id: string, unflagLabel?: string) => FlagMenuItem[]; }
type FlashDirection = 'up' | 'down'
function FloatingNavbar(FloatingNavbarProps) => import("react").JSX.Element
type FloatingNavbarItem = { id: string; label: string; icon?: ReactNode; href?: string; onSelect?: () => void; }
type FloatingNavbarProps = { items: readonly FloatingNavbarItem[]; label: string; activeId?: string; onActiveChange?: (id: string) => void; logo?: ReactNode; actions?: ReactNode; hideOnScroll?: boolean; position?: 'top' | 'bottom'; containerRef?: RefObject<HTMLElement | null>; className?: string; }
function FolderReveal(FolderRevealProps) => import("react").JSX.Element
type FolderRevealItem = { id: string; content: ReactNode; }
type FolderRevealProps = { items: readonly FolderRevealItem[]; label: string; tone?: FolderTone; trigger?: 'hover' | 'click'; open?: boolean; onOpenChange?: (open: boolean) => void; rotation?: number; spread?: number; size?: number; className?: string; }
type FolderTone = 'neutral' | 'accent' | 'up' | 'down' | 'warn'
type FontChoice = Record<FontRole, string>
type FontKind = 'system' | 'web' | 'local'
type FontOption = { id: string; label: string; family: string; roles: readonly FontRole[]; kind: FontKind; pkg?: string; license?: string; note?: string; }
type FontRole = 'ui' | 'cjk' | 'num' | 'mono'
type FormatPrice = (value: number) => string
function FreshnessBadge(FreshnessBadgeProps) => import("react").JSX.Element
type FreshnessBadgeProps = { state: FreshnessState; status: string; reading?: string; details?: readonly FreshnessDetail[]; onReload?: () => void; reloadHint?: string; compactText?: string; label?: string; className?: string; }
type FreshnessDetail = { label: string; value: string; }
type FreshnessState = 'live' | 'delayed' | 'stalled' | 'closed' | 'waiting'
const GLOBAL_SCOPE: "global"
const GRID_LOADER_PATTERNS: { border; L; center; corners; cross; x-shape; diamond; T; line-h; line-v; diag-1; diag-2; stripes-h; stripes-v; full }  // 推断类型太长，只记顶层属性
function GaugeBar(GaugeBarProps) => import("react").JSX.Element
type GaugeBarClasses = Partial<Record<'root' | 'head' | 'label' | 'value' | 'track' | 'fill' | 'note' | 'segment' | 'legend', string>>
type GaugeBarProps = { label: ReactNode; value: ReactNode; unavailable?: boolean; share?: number | null; segments?: readonly GaugeSegment[]; level?: ReactNode; note?: ReactNode; classes?: GaugeBarClasses; }
type GaugeSegment = { value: number; tone: GaugeTone; label?: ReactNode; }
type GaugeTone = 'up' | 'down' | 'muted' | 'accent'
function GlassCard(GlassCardProps) => import("react").JSX.Element
type GlassCardProps = { children: ReactNode; blur?: number; radius?: number; tint?: string; interactive?: boolean; dispersion?: boolean; className?: string; }
function GlowHoverCard(GlowHoverCardProps) => import("react").JSX.Element
type GlowHoverCardProps = { children: ReactNode; color?: string; intensity?: number; size?: number; className?: string; }
function GooeyPopover(GooeyPopoverProps) => import("react").JSX.Element
type GooeyPopoverProps = { children: ReactNode; trigger: ReactNode; triggerLabel: string; open?: boolean; onOpenChange?: (open: boolean) => void; side?: 'top' | 'bottom'; sideOffset?: number; contentWidth?: number; triggerSize?: number; speed?: number; className?: string; }
function GravityLetters(GravityLettersProps) => import("react").JSX.Element
type GravityLettersProps = { bounce?: number; className?: string; collapsed?: boolean; friction?: number; gravity?: number; onCollapsedChange?: (collapsed: boolean) => void; spread?: number; stagger?: number; text: string; trigger?: GravityLettersTrigger; }
type GravityLettersTrigger = 'click' | 'hover' | 'inView' | 'manual'
const GravityStars: (GravityStarsProps) => import("react").JSX.Element
interface GravityStarsProps { children?: ReactNode; className?: string; color?: string; connect?: boolean; connectDistance?: number; count?: number; drag?: number; glow?: number; gravity?: number; paused?: boolean; speed?: number; starSize?: number; tint?: number; twinkle?: number; }
function Grid(GridProps) => import("react").JSX.Element
function GridLoader(GridLoaderProps) => import("react").JSX.Element
type GridLoaderPattern = keyof typeof GRID_LOADER_PATTERNS
type GridLoaderProps = { label: string; pattern?: GridLoaderPattern | GridMatrix; mode?: 'pulse' | 'stagger' | 'sequence'; sequence?: readonly (GridLoaderPattern | GridMatrix)[]; speed?: keyof typeof SPEEDS; size?: number; gap?: number; color?: string; rounded?: boolean; still?: boolean; className?: string; }
type GridMatrix = readonly (readonly (0 | 1)[])[]
type GridProps = HTMLAttributes<HTMLElement> & { min?: number; gap?: SpaceStep; as?: LayoutTag; }
const HEAT_LEVELS: 5
function HeatStrip(HeatStripProps) => import("react").JSX.Element
type HeatStripProps = { values: readonly (number | null)[]; label: string; mode?: 'sequential' | 'diverging'; max?: number; log?: boolean; cellTitle?: (value: number | null, index: number) => string; markLast?: boolean; cellWidth?: number; height?: number; className?: string; }
function HoldToConfirm(HoldToConfirmProps) => import("react").JSX.Element
type HoldToConfirmLabels = { hint: string; confirmed?: ReactNode; }
type HoldToConfirmProps = { children: ReactNode; onConfirm: () => void; holdMs?: number; releaseMs?: number; labels?: HoldToConfirmLabels; hint?: string; confirmedLabel?: ReactNode; tone?: Severity | 'default'; disabled?: boolean; className?: string; }
const HolographicFoil: (HolographicFoilProps) => import("react").JSX.Element
type HolographicFoilPattern = 'aurora' | 'gold' | 'oil' | 'prism'
interface HolographicFoilProps { children: ReactNode; className?: string; foilOver?: boolean; glare?: number; intensity?: number; pattern?: HolographicFoilPattern; sheenSpeed?: number; tilt?: boolean; useDeviceOrientation?: boolean; orientationLabel?: string; }
type HotkeyBinding = { id: string; combo: string | readonly string[]; label: string; scope?: string; handler: (event: KeyboardEvent) => void; enabled?: boolean; allowInInput?: boolean; preventDefault?: boolean; }
type HotkeyConflict = { combo: string; ids: readonly string[]; }
type HotkeyEntry = { id: string; combos: readonly string[]; label: string; scope: string; enabled: boolean; }
type HotkeyPlatform = 'mac' | 'other'
type HotkeyRegistry = { readonly platform: HotkeyPlatform; register: (binding: HotkeyBinding) => () => void; entries: () => readonly HotkeyEntry[]; conflicts: () => readonly HotkeyConflict[]; setActiveScopes: (scopes: readonly string[] | null) => void; activeScopes: () => readonly string[] | null; dispatch: (event: KeyboardEvent) => boolean; subscribe: (listener: () => void) => () => void; }
function HotkeysProvider({ registry: HotkeyRegistry; children?: ReactNode; }) => import("react").JSX.Element
function HoverCard(ComponentProps<typeof HoverCardPrimitive.Root>) => import("react").JSX.Element
function HoverCardContent(ComponentProps<typeof HoverCardPrimitive.Content>) => import("react").JSX.Element
function HoverCardTrigger(ComponentProps<typeof HoverCardPrimitive.Trigger>) => import("react").JSX.Element
function HoverExpand(HoverExpandProps) => import("react").JSX.Element
type HoverExpandItem = { id: string; title: string; children?: ReactNode; }
type HoverExpandProps = { items: readonly HoverExpandItem[]; label: string; orientation?: 'horizontal' | 'vertical'; activeIndex?: number; onActiveIndexChange?: (index: number) => void; expandedFlex?: number; collapsedFlex?: number; className?: string; }
function InfiniteSlider(InfiniteSliderProps) => import("react").JSX.Element
type InfiniteSliderProps = { children: ReactNode; label: string; direction?: 'horizontal' | 'vertical'; speed?: number; speedOnHover?: number; reverse?: boolean; paused?: boolean; className?: string; }
function InlineEdit(InlineEditProps) => import("react").JSX.Element
type InlineEditLabels = { editHint: string; save: string; cancel: string; saving?: string; saved?: string; failed: (attempted: string) => string; retry: string; }
type InlineEditProps = { value: string; onSave: (next: string) => void | Promise<unknown>; label: string; validate?: (next: string) => string | null | undefined; placeholder?: string; as?: 'span' | 'p' | 'h1' | 'h2' | 'h3' | 'h4'; disabled?: boolean; labels: InlineEditLabels; className?: string; }
function InlineOverlays({ children: ReactNode; }) => import("react").JSX.Element
function Input(Omit<ComponentProps<'input'>, 'size'> & { size?: InputSize | 'default' | null; floatingLabel?: string; caption?: ReactNode; unit?: string; align?: 'start' | 'end'; wrapperClassName?: string; }) => import("react").JSX.Element
function InputGroup(ComponentProps<'div'>) => import("react").JSX.Element
function InputGroupAddon(ComponentProps<'div'> & { align?: 'start' | 'end'; }) => import("react").JSX.Element
function InputGroupText(ComponentProps<'span'>) => import("react").JSX.Element
type InputSize = 'sm' | 'md'
type IntentOptions = { minLength?: number; minWords?: number; }
function JsonViewer(JsonViewerProps) => import("react").JSX.Element
type JsonViewerLabels = { search: string; matches: (count: number) => string; more: (count: number) => string; }
type JsonViewerProps = { value: unknown; label: string; labels: JsonViewerLabels; defaultExpandDepth?: number; maxChildren?: number; className?: string; }
function Kbd({ parts: readonly string[]; label: string; }) => import("react").JSX.Element
function KineticTypeScroll(KineticTypeScrollProps) => import("react").JSX.Element
type KineticTypeScrollAlign = 'start' | 'center' | 'end'
type KineticTypeScrollProps = { align?: KineticTypeScrollAlign; className?: string; container?: RefObject<HTMLElement | null>; dimRange?: Range; liftRange?: Range; offset?: ScrollOffsetTuple; scaleRange?: Range; stagger?: number; trackingRange?: Range; weightRange?: Range; words: readonly string[]; }
const LINK_FIELDS: readonly LinkField[]
const LINK_GROUPS: readonly LinkGroup[]
const LIVE_ENTER_MS: 1200
const LIVE_FLASH_GAP_MS: 1000
const LIVE_FLASH_MS: 600
const LIVE_REORDER_MS: 240
const LOADING_TIMEOUT_MS: 10000
function Label(ComponentProps<typeof LabelRoot> & SlotOverride) => import("react").JSX.Element
type LaneAgent = { id: string; name: string; model?: string; initials?: string; }
type LaneTask = { id: string; agent: string; title: string; status: LaneTaskStatus; start: number; end?: number; handoff?: string; ask?: string; summary?: string; tools?: readonly string[]; }
type LaneTaskStatus = 'done' | 'running' | 'waiting' | 'failed'
type LayoutTag = 'div' | 'section' | 'article' | 'aside' | 'header' | 'footer' | 'nav' | 'main' | 'ul' | 'ol'
function Lcd({ label: string; value: string | null; inline?: boolean; fill?: boolean; tone?: LcdTone; note?: string; }) => import("react").JSX.Element
type LcdTone = Severity | Tone | 'accent'
function Led({ tone?: SeverityExt; state?: LedState; group?: LinkGroup | null; hollow?: boolean; bare?: boolean; small?: boolean; label: string; }) => import("react").JSX.Element
type LedState = 'off' | 'on' | 'ok' | 'warn' | 'danger'
type LegacyQuoteRow = { id: string; name: string; symbol?: string; price: string; value?: number; percent?: string; tone?: QuoteTone; spark?: readonly number[]; sparkLabel?: string; }
function Link(LinkProps) => import("react").JSX.Element
type LinkField = keyof LinkGroupState
type LinkGroup = 'A' | 'B' | 'C' | 'D'
function LinkGroupPicker(LinkGroupPickerProps) => import("react").JSX.Element
type LinkGroupPickerLabels = { trigger: string; none: string; groups?: Partial<Record<LinkGroup, string>>; }
type LinkGroupPickerProps = { value: LinkGroup | null; onValueChange: (group: LinkGroup | null) => void; carry?: LinkGroupState; labels: LinkGroupPickerLabels; className?: string; }
function LinkGroupProvider({ hub: LinkHub; children?: ReactNode; }) => import("react").JSX.Element
type LinkGroupState = { symbol?: string; interval?: string; crosshairTime?: number | null; range?: { from: number; to: number; } | null; }
type LinkHub = { get: (group: string) => LinkGroupState; set: (group: string, patch: Partial<LinkGroupState>) => void; select: (group: string, fields: readonly LinkField[]) => LinkGroupState; subscribe: (group: string, listener: (changed: readonly LinkField[]) => void) => () => void; }
type LinkProps = ComponentProps<'a'> & { tone?: 'primary' | 'secondary'; external?: boolean; externalLabel?: string; asChild?: boolean; }
const LiquidMetal: (LiquidMetalProps) => import("react").JSX.Element
interface LiquidMetalProps { children?: ReactNode; className?: string; distortion?: number; maskText?: boolean; paused?: boolean; pointerInfluence?: boolean; speed?: number; variant?: LiquidMetalVariant; }
type LiquidMetalVariant = 'chrome' | 'gold' | 'mercury' | 'oil'
function ListBox(ListBoxProps) => import("react").JSX.Element
type ListBoxGroup = { id: string; title: string; options: readonly ListBoxOption[]; }
type ListBoxOption = { id: string; label: string; description?: string; icon?: ReactNode; trailing?: ReactNode; disabled?: boolean; }
type ListBoxProps = { items: readonly (ListBoxOption | ListBoxGroup)[]; label: string; selectionMode?: 'single' | 'multiple'; value?: readonly string[]; defaultValue?: readonly string[]; onValueChange?: (value: string[]) => void; onAction?: (id: string) => void; bordered?: boolean; maxHeight?: number | string; emptyLabel?: string; className?: string; }
function Loading(LoadingProps) => import("react").JSX.Element
function LoadingBoundary(Omit<LoadingProps, 'pending' | 'phase' | 'source' | 'header'>) => import("react").JSX.Element
type LoadingLabels = { skeleton: string; content: string; noResponse: string; loadingLed: string; retry: string; loading: (name: string, source: string | null) => string; slow: (source: string | null) => string; timeout: (source: string | null) => string; }
type LoadingPhase = 'loading' | 'slow' | 'timeout'
type LoadingProps = { labels?: LoadingLabels; texts?: LoadingLabels; pending?: boolean; phase?: LoadingPhase; label?: string; what?: string; source?: string | null; lines?: number; fill?: boolean; header?: ReactNode; onRetry?: () => void; children?: ReactNode; }
type LoadingTexts = LoadingLabels
function LoadingView({ phase: LoadingPhase | null; labels?: LoadingLabels; texts?: LoadingLabels; label?: string; what?: string; source?: string | null; rows: number; measured: boolean; fill: boolean; header?: ReactNode; areaRef?: Ref<HTMLDivElement>; onRetry?: () => void; }) => import("react").JSX.Element | null
const MORPH_ICON_VARIANTS: readonly ["sidebar", "list", "grid", "compact", "menu", "search", "play", "check"]
const MOTION_LOADER_VARIANTS: readonly ["orbit", "comet", "radar", "wave-bars", "dot-ring", "breathing-glow", "square-snake", "morph-ring"]
function MacTerminal(MacTerminalProps) => import("react").JSX.Element
type MacTerminalLabels = { window: string; start?: string; close?: string; minimize?: string; }
type MacTerminalProps = { lines: readonly TerminalLine[]; title: string; labels: MacTerminalLabels; autoPlay?: boolean; loop?: boolean; prompt?: string; typingSpeed?: number; maxHeight?: number | string; showTrafficLights?: boolean; onClose?: () => void; onMinimize?: () => void; onComplete?: () => void; className?: string; }
const MagneticField: (MagneticFieldProps) => import("react").JSX.Element
type MagneticFieldItem = { element: ReactElement; id: string; }
type MagneticFieldMode = 'attract' | 'repel' | 'orbit'
type MagneticFieldProps = { children?: ReactNode; className?: string; damping?: number; items?: MagneticFieldItem[]; mode?: MagneticFieldMode; paused?: boolean; radius?: number; rotate?: boolean; stiffness?: number; strength?: number; }
function Markdown(MarkdownProps) => import("react").JSX.Element
type MarkdownHeading = { level: number; text: string; anchor: string; }
type MarkdownLabels = { image: (alt: string) => string; }
type MarkdownProps = { text: string; slots?: readonly ReactNode[]; resolveLink?: (href: string) => string | null; onOpenLink?: (target: string) => void; labels?: MarkdownLabels; className?: string; }
function MarketBrowser(MarketBrowserProps) => import("react").JSX.Element
type MarketBrowserLabels = { search: string; categories: string; list: string; columns: { symbol: string; last: string; change: string; }; empty: string; noResults: string; favorite: (row: MarketRow) => string; }
type MarketBrowserProps = { categories: readonly MarketCategory[]; labels: MarketBrowserLabels; formatPrice?: FormatPrice; value?: string; defaultValue?: string; onValueChange?: (id: string) => void; onQueryChange?: (query: string) => void; sort?: MarketSort | null; onSortChange?: (sort: MarketSort | null) => void; onSelect?: (row: MarketRow) => void; onToggleFavorite?: (row: MarketRow, favorite: boolean) => void; className?: string; }
type MarketCategory = { id: string; label: string; rows: readonly MarketRow[]; }
type MarketRow = QuoteRow & { favorite?: boolean; logoSrc?: string; venue?: string; assetClass?: AssetClass; keywords?: readonly string[]; }
type MarketSort = WatchlistSort & { key: 'last' | 'chgPct'; }
function MatrixOrb(MatrixOrbProps) => import("react").JSX.Element
type MatrixOrbProps = { status?: OrbState; state?: OrbState; level?: number; cells?: number; label: string; color?: string; className?: string; }
function MeasuredSkeleton(MeasuredSkeletonProps<T>) => import("react").JSX.Element
type MeasuredSkeletonDataProps<T> = Common & { data: T | null | undefined; sample?: T; children: (data: T) => ReactNode; }
type MeasuredSkeletonPlainProps = Common & { data?: never; sample?: ReactNode; children: ReactNode; }
type MeasuredSkeletonProps<T = unknown> = MeasuredSkeletonDataProps<T> | MeasuredSkeletonPlainProps
function MenuCheckColumn({ children: ReactNode; }) => import("react").JSX.Element
function MenuItemHint(ComponentProps<'span'>) => import("react").JSX.Element
function MenuItemIcon(ComponentProps<'span'>) => import("react").JSX.Element
function MenuItemLabel(ComponentProps<'span'>) => import("react").JSX.Element
function Menubar(ComponentProps<typeof MenubarPrimitive.Root>) => import("react").JSX.Element
function MenubarContent(ComponentProps<typeof MenubarPrimitive.Content>) => import("react").JSX.Element
function MenubarItem(ComponentProps<typeof MenubarPrimitive.Item>) => import("react").JSX.Element
function MenubarMenu(ComponentProps<typeof MenubarPrimitive.Menu>) => import("react").JSX.Element
function MenubarSeparator(ComponentProps<typeof MenubarPrimitive.Separator>) => import("react").JSX.Element
function MenubarTrigger(ComponentProps<typeof MenubarPrimitive.Trigger>) => import("react").JSX.Element
function MiniChart(MiniChartProps) => import("react").JSX.Element
type MiniChartProps = ChartStatusProps & { gaps?: SparklineProps['gaps']; symbol: string; name?: string; logoSrc?: string; badge?: string; price: number; unit?: string; digits?: number; formatPrice?: (price: number) => string; change: number; values: readonly (number | null | undefined)[]; times?: SparklineProps['times']; domain?: SparklineProps['domain']; sessions?: SparklineProps['sessions']; formatTime?: SparklineProps['formatTime']; baseline?: number; interactive?: boolean; look?: SparklineProps['look']; chartHeight?: number; live?: boolean; onSelect?: (event: MouseEvent<HTMLButtonElement>) => void; labels: { card: string; chart: string; }; className?: string; }
function MorphIcon({ variant: MorphIconVariant; active?: boolean; size?: number; strokeWidth?: number; color?: string; duration?: number; label?: string; className?: string; }) => import("react").JSX.Element
type MorphIconVariant = (typeof MORPH_ICON_VARIANTS)[number]
function MorphSurface(MorphSurfaceProps) => import("react").JSX.Element
type MorphSurfaceProps = { pill: ReactNode; openLabel: string; children: ReactNode; open?: boolean; onOpenChange?: (open: boolean) => void; width?: number; height?: number; className?: string; }
function MorphToggle(Omit<ComponentProps<typeof SwitchRoot>, 'children' | 'onCheckedChange'> & { onCheckedChange?: (checked: boolean) => void; variant?: 'plain' | 'morph' | 'icon'; size?: keyof typeof SIZES | 'default'; icons?: { on: ReactNode; off: ReactNode; }; 'aria-label': string; }) => import("react").JSX.Element
function MotionLoader(MotionLoaderProps) => import("react").JSX.Element
type MotionLoaderProps = { label: string; variant?: MotionLoaderVariant; size?: number; speed?: number; color?: string; className?: string; }
type MotionLoaderVariant = (typeof MOTION_LOADER_VARIANTS)[number]
function MotionPreference(MotionPreferenceProps) => import("react").JSX.Element
type MotionPreferenceProps = { value?: MotionPreferenceValue; children?: ReactNode; }
type MotionPreferenceValue = 'full' | 'reduce' | 'system'
function MultiSelect({ values: readonly string[]; options: readonly (readonly [ string, string ])[]; onValuesChange: (values: string[]) => void; empty: string; label?: string; separator: string; width?: number; triggerClassName?: string; contentClassName?: string; }) => import("react").JSX.Element
const NOW_TICK_MS: 1000
function NavigationMenu(ComponentProps<typeof NavigationMenuPrimitive.Root>) => import("react").JSX.Element
function NavigationMenuContent(ComponentProps<typeof NavigationMenuPrimitive.Content>) => import("react").JSX.Element
function NavigationMenuItem(ComponentProps<typeof NavigationMenuPrimitive.Item>) => import("react").JSX.Element
function NavigationMenuLink(ComponentProps<typeof NavigationMenuPrimitive.Link>) => import("react").JSX.Element
function NavigationMenuList(ComponentProps<typeof NavigationMenuPrimitive.List>) => import("react").JSX.Element
function NavigationMenuTrigger(ComponentProps<typeof NavigationMenuPrimitive.Trigger>) => import("react").JSX.Element
type NearestRowOptions = { current?: number | null; hysteresis?: number; reach?: number; }
function NotificationBell(NotificationBellProps) => import("react").JSX.Element
type NotificationBellProps = Omit<ComponentProps<'button'>, 'children' | 'aria-label'> & { count?: number; max?: number; variant?: 'count' | 'dot'; label: string; }
function NumberInput(NumberInputProps) => import("react").JSX.Element
type NumberInputProps = { value: number; onValueChange?: (value: number) => void; onValue?: (value: number) => void; unit?: string; min?: number; max?: number; step?: number; size?: 'sm' | 'md'; width?: number; label?: string; invalid?: boolean; disabled?: boolean; autoValue?: number; autoText?: string; expression?: boolean; caption?: string; }
function Omnibox(OmniboxProps) => import("react").JSX.Element
type OmniboxCategory = { id: string; label: string; }
function OmniboxDialog(OmniboxDialogProps) => import("react").JSX.Element
type OmniboxDialogProps = OmniboxProps & { open: boolean; onOpenChange: (open: boolean) => void; keepOpen?: boolean; }
type OmniboxItem = { id: string; category?: string; label: string; description?: string; kind?: OmniboxKind; icon?: ReactNode; meta?: ReactNode; preview?: ReactNode; hint?: string; scope?: boolean; type?: string; disabled?: boolean; }
type OmniboxKind = 'object' | 'command' | 'page'
type OmniboxLabels = { title: string; placeholder?: string; scopedPlaceholder?: string; categories?: string; recent?: string; clearRecent?: string; empty?: string; loading?: string; error?: string; showAll?: (count: number, categoryLabel: string) => string; scopeHeading?: (scopeLabel: string) => string; removeScope?: (scopeLabel: string) => string; hintRun?: string; hintOpen?: string; hintViewOptions?: string; hintNewTab?: string; ask?: string; footer?: { navigate: string; select: string; newTab: string; close: string; }; searchInstead?: string; askInstead?: (text: string) => string; categorySet?: (categoryLabel: string, count: number) => string; resultCount?: (count: number) => string; scopeSet?: (scopeLabel: string) => string; scopeCleared?: string; }
type OmniboxProps = { onQuery: OmniboxQuery; onSelect: (item: OmniboxItem, info: OmniboxSelectInfo) => void; onAsk?: (text: string, scope: OmniboxItem | null) => void; categories: readonly OmniboxCategory[]; category?: string; defaultCategory?: string; onCategoryChange?: (category: string) => void; scope?: OmniboxItem | null; defaultScope?: OmniboxItem | null; onScopeChange?: (scope: OmniboxItem | null) => void; recent?: readonly OmniboxItem[]; onRecentChange?: (recent: OmniboxItem[]) => void; recentLimit?: number; perCategory?: number; placeholders?: readonly string[]; placeholderInterval?: number; placeholderCycles?: number; detectIntent?: (text: string) => boolean | 'weak'; defaultQuery?: string; debounceMs?: number; labels: OmniboxLabels; className?: string; }
type OmniboxQuery = (query: string, scope: OmniboxItem | null, signal: AbortSignal) => readonly OmniboxItem[] | Promise<readonly OmniboxItem[]>
type OmniboxSelectInfo = { newTab: boolean; scope: OmniboxItem | null; }
function Orb(OrbProps) => import("react").JSX.Element
interface OrbProps { aberration?: number; balance?: number; blobScale?: number; chroma?: number; className?: string; colors?: string[]; contrast?: number; duration?: number; flow?: number; glow?: number; grain?: number; inner?: number; iridescence?: number; lightX?: number; lightY?: number; paused?: boolean; refraction?: number; rim?: number; shading?: number; shift?: number; size?: number | string; softness?: number; specular?: number; turbulence?: number; wobble?: number; }
type OrbState = 'idle' | 'listening' | 'thinking' | 'streaming' | 'done' | 'error'
function OtpField(Omit<ComponentProps<'input'>, 'value' | 'defaultValue' | 'onChange' | 'type' | 'maxLength' | 'pattern' | 'size'> & { length?: number; value?: string; defaultValue?: string; onValueChange?: (value: string) => void; onComplete?: (value: string) => void; mask?: boolean; groupSize?: number; pattern?: keyof typeof PATTERNS; invalid?: boolean; disabled?: boolean; autoFocus?: boolean; name?: string; 'aria-label': string; }) => import("react").JSX.Element
const PAGE_PRELOADER_VARIANTS: readonly ["curtain", "stairs", "pixel", "words"]
function PagePreloader(PagePreloaderProps) => import("react").JSX.Element | null
type PagePreloaderProps = { label: string; variant?: PagePreloaderVariant; active?: boolean; defaultActive?: boolean; duration?: number; columns?: number; words?: readonly string[]; background?: string; fullScreen?: boolean; onComplete?: () => void; className?: string; }
type PagePreloaderVariant = (typeof PAGE_PRELOADER_VARIANTS)[number]
function Pagination(PaginationProps) => import("react").JSX.Element
type PaginationLabels = { nav: string; previous: string; next: string; page: (page: number) => string; }
type PaginationProps = { page: number; totalPages: number; onPageChange: (page: number) => void; siblings?: number; labels: PaginationLabels; className?: string; }
type PaletteChecklistStep = PaletteStepBase & { kind: 'checklist'; options: readonly PaletteOption[]; selectAllLabel?: string; }
type PaletteCommand = { id: string; label: string; group?: string; keywords?: readonly string[]; shortcut?: ReactNode; icon?: ReactNode; description?: string; meta?: ReactNode; steps?: readonly PaletteStep[]; runLabel?: string; disabled?: boolean; onSelect?: () => void; }
type PaletteCustomStep = PaletteStepBase & { kind: 'custom'; tags?: (selected: readonly string[]) => string[]; render: (context: { selected: readonly string[]; onSelectedChange: (next: readonly string[]) => void; search: string; }) => ReactNode; }
type PaletteOption = { id: string; label: string; description?: string; keywords?: readonly string[]; disabled?: boolean; }
type PaletteStep = PaletteChecklistStep | PaletteCustomStep
function Panel(PanelProps) => import("react").JSX.Element
type PanelProps = ComponentProps<'div'> & { variant?: 'primary' | 'secondary' | 'tertiary'; }
type ParallaxDirection = 'vertical' | 'horizontal' | 'both'
interface ParallaxLayer { blur?: number; content: ReactNode; depth: number; id: string; opacity?: number; }
function ParallaxLayers(ParallaxLayersProps) => import("react").JSX.Element
interface ParallaxLayersProps { className?: string; container?: RefObject<HTMLElement | null>; direction?: ParallaxDirection; layers: ParallaxLayer[]; pointerParallax?: boolean; range?: number; }
type ParsedSymbolList = { entries: SymbolListEntry[]; unknown: string[]; }
function PasswordInput(PasswordInputProps) => import("react").JSX.Element
type PasswordInputLabels = { toggle: string; }
type PasswordInputProps = Omit<ComponentProps<'input'>, 'type' | 'size'> & { labels?: PasswordInputLabels; toggleLabel?: string; defaultVisible?: boolean; onVisibleChange?: (visible: boolean) => void; size?: 'sm' | 'md' | 'default'; }
type PersistedStateOptions<T> = { version: number; storage?: StorageLike; validate?: (value: unknown) => value is T; }
function PerspectiveText3D(PerspectiveText3DProps) => import("react").JSX.Element
type PerspectiveText3DProps = { children?: string; className?: string; container?: RefObject<HTMLElement | null>; depth?: number; driver?: PerspectiveTextDriver; perspective?: number; rotateX?: number; rotateY?: number; split?: PerspectiveTextSplit; text?: string; }
type PerspectiveTextDriver = 'scroll' | 'pointer' | 'static'
type PerspectiveTextSplit = 'lines' | 'words'
function Pill(PillProps) => import("react").JSX.Element
type PillProps = Omit<ComponentProps<'button'>, 'children'> & { children: ReactNode; icon?: ReactNode; selected?: boolean; onDismiss?: () => void; dismissLabel?: string; size?: PillSize; }
type PillSize = 'sm' | 'md'
function PinnedList(PinnedListProps) => import("react").JSX.Element
type PinnedListItem = { id: string; title: string; meta?: string; icon?: ReactNode; pinned?: boolean; }
type PinnedListLabels = { list: string; pin: (title: string) => string; unpin: (title: string) => string; emptyPinned: string; }
type PinnedListProps = { items: readonly PinnedListItem[]; labels: PinnedListLabels; pinnedIds?: readonly string[]; onPinnedChange?: (ids: string[]) => void; maxPinned?: number; showDivider?: boolean; renderItem?: (item: PinnedListItem, pinned: boolean) => ReactNode; className?: string; }
const PixelBrushCanvas: (PixelBrushCanvasProps) => import("react").JSX.Element
type PixelBrushCanvasBrush = 'pencil' | 'eraser' | 'fill' | 'line' | 'rect'
interface PixelBrushCanvasHandle { clear: () => void; getPixels: () => Uint8Array; toDataURL: () => string; undo: () => void; }
interface PixelBrushCanvasLabels { anchor: (column: number, row: number) => string; brushes: Record<PixelBrushCanvasBrush, string>; canvas: string; cell: (column: number, row: number, colorIndex: number | null) => string; color: (index: number) => string; palette: string; tools: string; }
interface PixelBrushCanvasProps { brush?: PixelBrushCanvasBrush; className?: string; color?: number; grid?: boolean; height?: number; initial?: number[][]; labels: PixelBrushCanvasLabels; onBrushChange?: (brush: PixelBrushCanvasBrush) => void; onChange?: (pixels: Uint8Array) => void; onColorChange?: (color: number) => void; palette?: string[]; pixelSize?: number; ref?: Ref<PixelBrushCanvasHandle>; showTools?: boolean; width?: number; }
const PixelFlowField: (PixelFlowFieldProps) => import("react").JSX.Element
interface PixelFlowFieldProps { cellSize?: number; children?: ReactNode; className?: string; colors?: string[]; gap?: number; paused?: boolean; pointerRadius?: number; pointerStrength?: number; scatter?: number; shape?: PixelFlowFieldShape; speed?: number; src?: string; text: string; weight?: number; }
type PixelFlowFieldShape = 'square' | 'circle' | 'cross'
type PlanStep = { id: string; name: string; plannedStart: number; plannedEnd: number; actualStart?: number; actualEnd?: number | null; }
function PlanVsActual(PlanVsActualProps) => import("react").JSX.Element
type PlanVsActualLabels = { state: Record<StepState, string>; planned: string; projected: string; shift: (shift: number) => string; steps: string; durations: (planned: string, actual: string | null) => string; empty: string; }
type PlanVsActualProps = { steps: readonly PlanStep[]; now: number; title: ReactNode; formatTime: (time: number) => string; formatDuration: (duration: number) => string; labels: PlanVsActualLabels; className?: string; }
function Popover(ComponentProps<typeof PopoverPrimitive.Root> & { closeOnScroll?: boolean; }) => import("react").JSX.Element
function PopoverAnchor(ComponentProps<typeof PopoverPrimitive.Anchor>) => import("react").JSX.Element
function PopoverClose(ComponentProps<typeof PopoverPrimitive.Close>) => import("react").JSX.Element
function PopoverContent(ComponentProps<typeof PopoverPrimitive.Content> & { variant?: keyof typeof skin; }) => import("react").JSX.Element
function PopoverDescription(ComponentProps<'p'>) => import("react").JSX.Element
function PopoverHeader(ComponentProps<'div'>) => import("react").JSX.Element
function PopoverTitle(ComponentProps<'div'>) => import("react").JSX.Element
function PopoverTrigger(ComponentProps<typeof PopoverPrimitive.Trigger>) => import("react").JSX.Element
type PortfolioRunFormat = { amount: (value: number) => string; quantity: (value: number) => string; percent: (value: number) => string; }
function PortfolioRunGrid(PortfolioRunGridProps) => import("react").JSX.Element
type PortfolioRunGridProps = { rows: readonly PortfolioRunRow[]; summary: PortfolioRunSummary; format: PortfolioRunFormat; labels: PortfolioRunLabels; onPause?: (row: PortfolioRunRow) => void; onResume?: (row: PortfolioRunRow) => void; onClose?: (row: PortfolioRunRow) => void; className?: string; }
type PortfolioRunLabels = { grid: string; summary: string; equity: string; availableFunds: string; buyingPower: string; drawdown: string; columns: { symbol: string; position: string; unrealizedPnl: string; realizedPnl: string; riskAmount: string; equityContribution: string; status: string; actions: string; }; status: Readonly<Record<RunStatus, string>>; pause: string; resume: string; closePosition: string; actionLabel?: (action: 'pause' | 'resume' | 'close', symbol: string) => string; empty?: string; }
type PortfolioRunRow = { id: string; symbol: string; position: number; unrealizedPnl: number; realizedPnl: number; riskAmount: number; equityContribution: number; status: RunStatus; }
type PortfolioRunSummary = { equity: number | null; availableFunds: number | null; buyingPower: number | null; drawdown: number | null; }
function PowerOffSlide(PowerOffSlideProps) => import("react").JSX.Element
type PowerOffSlideProps = { label: string; onConfirm: () => void; busyLabel: string; icon: ReactNode; duration?: number; disabled?: boolean; className?: string; }
function PriceTag(PriceTagProps) => import("react").JSX.Element
type PriceTagProps = { name?: string; last?: number; changePct?: number; formatPrice?: FormatPrice; price?: string; change?: string; tone?: QuoteTone; label?: string; className?: string; }
function Progress(Omit<ComponentProps<typeof ProgressRoot>, 'value'> & { tone?: Severity | 'default' | null; value?: number | null; }) => import("react").JSX.Element
const ProgressiveBlur: (ProgressiveBlurProps) => import("react").JSX.Element
type ProgressiveBlurDirection = 'top' | 'bottom' | 'left' | 'right' | 'radial'
interface ProgressiveBlurProps { blur?: number; children?: ReactNode; className?: string; direction?: ProgressiveBlurDirection; fadeIn?: boolean; intensity?: number; layers?: number; }
type ProximityHighlightOptions = { itemSelector: string; activeSelector?: string; enabled?: boolean; hysteresis?: number; reach?: number; }
type ProximityRect = { top: number; bottom: number; }
function QuoteCard(QuoteCardProps) => import("react").JSX.Element
type QuoteCardLabels = { spark: string; }
type QuoteCardProps = { name?: string; symbol?: string; last?: number; change?: number | string; changePct?: number; formatPrice?: FormatPrice; tone?: QuoteTone; price?: string; percent?: string; spark?: readonly number[]; labels?: QuoteCardLabels; sparkLabel?: string; footer?: ReactNode; size?: 'md' | 'sm'; onSelect?: () => void; className?: string; }
type QuoteGroup = { id: string; label: string; rows: readonly (QuoteTableRow | LegacyQuoteRow)[]; }
type QuoteRow = { id: string; symbol: string; name?: string; last: number; change: number; changePct: number; }
function QuoteStrip(QuoteStripProps) => import("react").JSX.Element
type QuoteStripProps = { label: string; items: readonly (QuoteCardProps & { id: string; })[]; className?: string; }
function QuoteTable(QuoteTableProps) => import("react").JSX.Element
type QuoteTableLabels = { columns: { name: string; trend: string; price: string; change: string; volume?: string; }; empty: string; list: string; }
type QuoteTableProps = { groups: readonly QuoteGroup[]; labels?: QuoteTableLabels; columns?: QuoteTableLabels['columns']; empty?: string; label?: string; formatPrice?: FormatPrice; locale?: string; volumeUnit?: string; value?: string; defaultValue?: string; onValueChange?: (id: string) => void; onSelect?: (row: QuoteTableRow | LegacyQuoteRow) => void; onRow?: (row: QuoteTableRow | LegacyQuoteRow) => void; className?: string; }
type QuoteTableRow = Omit<WatchlistRow, 'flagged'> & { spark?: readonly number[]; sparkLabel?: string; volume?: number; }
type QuoteTone = Tone
const RENDERING_LABELS_ZH: RenderingSettingsLabels
function RadioGroup(Omit<ComponentProps<typeof RadioGroupRoot>, 'onValueChange' | 'value' | 'defaultValue'> & { value?: string; defaultValue?: string; onValueChange?: (value: string) => void; orientation?: 'horizontal' | 'vertical'; }) => import("react").JSX.Element
function RadioGroupItem(ComponentProps<typeof Radio>) => import("react").JSX.Element
function RangeBar(RangeBarProps) => import("react").JSX.Element
type RangeBarProps = { low: number | null; high: number | null; value: number | null; format?: (value: number) => string; label: string; lowLabel?: string; highLabel?: string; marker?: 'bar' | 'triangle'; title?: string; loading?: boolean; missing?: string; className?: string; }
function RangeHistogramSlider(RangeHistogramSliderProps) => import("react").JSX.Element
type RangeHistogramSliderLabels = { low: string; high: string; }
type RangeHistogramSliderProps = { counts: readonly number[]; min: number; max: number; step?: number; value?: readonly [ number, number ]; defaultValue?: readonly [ number, number ]; onValueChange?: (value: [ number, number ]) => void; formatValue?: (value: number) => string; labels: RangeHistogramSliderLabels; label: string; describe?: (range: readonly [ number, number ]) => ReactNode; className?: string; }
type RangePreset = 'today' | 'week' | 'month' | 'ytd'
function RansomNote(RansomNoteProps) => import("react").JSX.Element
type RansomNoteAnimate = 'none' | 'assemble' | 'jitter'
type RansomNoteProps = { animate?: RansomNoteAnimate; className?: string; fonts?: readonly string[]; intensity?: number; palette?: readonly string[]; rotation?: number; seed?: number; stagger?: number; text: string; }
function RatingGauge(RatingGaugeProps) => import("react").JSX.Element
type RatingGaugeProps = { score: number | null; zones: readonly [ string, string, string, string, string ]; label: string; children?: ReactNode; emptyText?: string; loading?: boolean; className?: string; }
type RecapAction = 'primary' | 'review'
type RecapEvent = { id: string; time: number; kind: RecapKind; title: string; detail?: string; count?: string; action?: string | null; doneLabel?: string; }
type RecapKind = 'needs' | 'failed' | 'done'
type RecommendationOption = { id: string; label: string; reason?: string; signal: 0 | 1 | 2 | 3; source?: string; }
function Reel(ReelProps) => import("react").JSX.Element
type ReelProps = HTMLAttributes<HTMLElement> & { gap?: SpaceStep; as?: LayoutTag; }
function RefreshControl(RefreshControlProps) => import("react").JSX.Element
type RefreshControlLabels = { interval: string; refresh: string; last: string; next: string; never?: string; }
type RefreshControlProps = { options: readonly RefreshOption[]; interval: number; onIntervalChange: (interval: number) => void; lastRefreshed: number | null; onRefresh: () => void; refreshing?: boolean; labels: RefreshControlLabels; formatTime?: (time: number) => string; pauseWhenHidden?: boolean; className?: string; }
type RefreshOption = { value: number; label: string; }
function RenderingSettings(RenderingSettingsProps) => import("react").JSX.Element
type RenderingSettingsLabels = { smoothing: string; smoothingHint: string; grayscale: string; system: string; pixelSnap: string; pixelSnapHint: string; weight: string; weightHint: string; scale: string; scaleHint: string; zero: string; zeroHint: string; cjk: string; cjkHint: string; on?: string; off?: string; reset: string; fonts: string; fontRoles: Record<FontRole, { title: string; hint: string; }>; followUi: string; kinds: { system: string; web: string; local: string; }; }
type RenderingSettingsProps = { value: RenderingSettingsValue; onValueChange?: (next: RenderingSettingsValue) => void; onChange?: (next: RenderingSettingsValue) => void; labels?: RenderingSettingsLabels; }
type RenderingSettingsValue = { smoothing: 'grayscale' | 'system'; pixelSnap: boolean; weightAdjust: number; textScale: number; slashedZero: boolean; cjkAdjust: boolean; fonts: FontChoice; }
function ReplayTransport(ReplayTransportProps) => import("react").JSX.Element
type ReplayTransportLabels = { group: string; play: string; pause: string; step: string; speed: string; progress: string; time: string; jumpTo: string; jump: string; invalidTime: string; skipTicks: string; skip: string; synced: (panels: number) => string; }
type ReplayTransportProps = { time: number; start: number; end: number; playing: boolean; speed: number; speeds: readonly number[]; onPlay: () => void; onPause: () => void; onStep: () => void; onSpeedChange: (speed: number) => void; onSeek: (time: number) => void; onSkipTicks: (ticks: number) => void; defaultSkipTicks?: number; syncedPanels?: number; formatTime?: (time: number) => string | null; parseTime?: (text: string) => number | null; formatSpeed?: (speed: number) => string; labels: ReplayTransportLabels; disabled?: boolean; className?: string; }
function RichPopover(RichPopoverProps) => import("react").JSX.Element
type RichPopoverProps = { trigger: ReactNode; title: string; href?: string; hrefLabel?: string; icon?: ReactNode; description?: ReactNode; meta?: ReactNode; actionLabel?: string; actionIcon?: ReactNode; onAction?: () => void; side?: 'top' | 'bottom' | 'left' | 'right'; align?: 'start' | 'center' | 'end'; className?: string; }
function RollingText({ text: string; value: number; animate: boolean; ramp?: number; stagger?: number; boxed?: boolean; resize?: boolean; }) => import("react").JSX.Element
type RowAction = { key: string; label: string; icon?: ReactNode; shortcut?: string; disabled?: boolean; onSelect: () => void; }
function RowActionMenuItems({ items: readonly RowAction[]; }) => import("react").JSX.Element
function RowActions(RowActionsProps) => import("react").JSX.Element | null
type RowActionsProps = { items: readonly RowAction[]; label: string; max?: number; focusable?: boolean; role?: string; pointerOnly?: boolean; className?: string; }
function RowContextMenu(RowContextMenuProps) => import("react").JSX.Element
type RowContextMenuProps = { actionsFor?: (key: string) => readonly RowAction[]; label: string; keyAttribute?: string; children: ReactNode; }
function RulerSlider(RulerSliderProps) => import("react").JSX.Element
type RulerSliderProps = { label: string; min?: number; max?: number; step?: number; majorEvery?: number; value?: number; defaultValue?: number; onValueChange?: (value: number) => void; format?: (value: number) => string; showIndicator?: boolean; className?: string; }
type RunMode = 'paper' | 'replay' | 'forward' | 'live'
function RunModeBadge(RunModeBadgeProps) => import("react").JSX.Element
type RunModeBadgeProps = { mode: RunMode; labels: Readonly<Record<RunMode, string>>; detail?: string; className?: string; }
type RunStatus = 'running' | 'paused' | 'noNewEntries' | 'disconnected'
function RunningNow(RunningNowProps) => import("react").JSX.Element
type RunningNowLabels = { summary: (counts: Record<RunningTaskState, number>) => string; short: (counts: Record<RunningTaskState, number>) => string; list: string; state: Record<RunningTaskState, string>; steps: (done: number, total: number) => string; pause: (title: string) => string; resume: (title: string) => string; open: (title: string) => string; openAll: string; live: (counts: Record<RunningTaskState, number>) => string; }
type RunningNowProps = { tasks: readonly RunningTask[]; onPause?: (task: RunningTask) => void; onResume?: (task: RunningTask) => void; onOpen?: (task: RunningTask) => void; onOpenAll?: () => void; defaultOpen?: boolean; open?: boolean; onOpenChange?: (open: boolean) => void; align?: 'start' | 'end'; labels: RunningNowLabels; className?: string; }
type RunningTask = { id: string; title: string; step?: string; done: number; total: number; state: RunningTaskState; }
type RunningTaskState = 'running' | 'paused' | 'needs' | 'done'
type SavedView<T> = { id: string; name: string; value: T; }
type ScrambleSettle = 'together' | 'left-to-right'
function ScrambleText(ScrambleTextProps) => import("react").JSX.Element
type ScrambleTextProps = { children: string; className?: string; duration?: number; glyphs?: string; settle?: ScrambleSettle; speed?: number; trigger?: ScrambleTrigger; }
type ScrambleTrigger = 'hover' | 'change'
function ScrollArea(ComponentProps<typeof ScrollAreaRoot> & { viewportClassName?: string; }) => import("react").JSX.Element
function ScrollBar(ComponentProps<typeof ScrollAreaScrollbar>) => import("react").JSX.Element
function ScrollImageReveal(ScrollImageRevealProps) => import("react").JSX.Element
type ScrollImageRevealDirection = 'left' | 'right' | 'up' | 'down'
type ScrollImageRevealMask = 'wipe' | 'curtain' | 'circle' | 'blinds' | 'scale'
interface ScrollImageRevealProps { alt: string; className?: string; container?: RefObject<HTMLElement | null>; direction?: ScrollImageRevealDirection; mask?: ScrollImageRevealMask; offset?: ScrollOffset; once?: boolean; parallax?: number; rounded?: string; src: string; }
type ScrollOffsetTuple = UseScrollOptions['offset']
function ScrollProgress(ScrollProgressProps) => import("react").JSX.Element
type ScrollProgressProps = { label: string; variant?: 'bar' | 'ring' | 'number' | 'segments'; container?: RefObject<HTMLElement | null>; position?: 'top' | 'bottom' | 'inline'; thickness?: number; color?: string; size?: number; segments?: number; showValue?: boolean; smooth?: boolean; className?: string; }
function ScrollRevealParagraph(ScrollRevealParagraphProps) => import("react").JSX.Element
type ScrollRevealParagraphProps = { className?: string; container?: RefObject<HTMLElement | null>; offset?: UseScrollOptions['offset']; paragraph: string; }
function Scrubber(ScrubberProps) => import("react").JSX.Element
type ScrubberProps = { label: string; value?: number; defaultValue?: number; onValueChange?: (value: number) => void; min?: number; max?: number; step?: number; ticks?: number; format?: (value: number) => string; className?: string; }
function SdfBlobTransition(SdfBlobTransitionProps) => import("react").JSX.Element
type SdfBlobTransitionProps = Omit<ShaderTransitionStageProps, 'spec' | 'variantIndex'> & { variant?: SdfBlobVariant; }
type SdfBlobVariant = 'circle' | 'warped' | 'merge' | 'radial' | 'final'
function Select(ComponentProps<typeof SelectPrimitive.Root>) => import("react").JSX.Element
function SelectArrow() => import("react").JSX.Element
function SelectContent(ComponentProps<typeof SelectPrimitive.Content>) => import("react").JSX.Element
function SelectItem(ComponentProps<typeof SelectPrimitive.Item> & { leading?: ReactNode; }) => import("react").JSX.Element
function SelectTrigger(ComponentProps<typeof SelectPrimitive.Trigger>) => import("react").JSX.Element
function SelectValue(ComponentProps<typeof SelectPrimitive.Value>) => import("react").JSX.Element
function Separator(ComponentProps<typeof SeparatorRoot>) => import("react").JSX.Element
function SequenceNav(SequenceNavProps) => import("react").JSX.Element
type SequenceNavLabels = { nav: string; previous: string; next: string; count: (position: number | null, total: number) => string; previousHint?: string; nextHint?: string; }
type SequenceNavProps = { position: number | null; total: number; onChange: (position: number) => void; name?: string; labels: SequenceNavLabels; className?: string; }
type Severity = 'neutral' | 'ok' | 'warn' | 'danger'
type SeverityExt = Severity | 'off' | 'accent'
function ShaderReveal(ShaderRevealProps) => import("react").JSX.Element
type ShaderRevealProps = Omit<ShaderTransitionStageProps, 'spec' | 'variantIndex'> & { variant?: ShaderRevealVariant; }
type ShaderRevealVariant = 'noise' | 'zoom' | 'circle' | 'wipe' | 'luma' | 'planetary' | 'stripes' | 'push'
function Sheet(ComponentProps<typeof SheetPrimitive.Root>) => import("react").JSX.Element
function SheetBody(ComponentProps<'div'>) => import("react").JSX.Element
function SheetClose(ComponentProps<typeof SheetPrimitive.Close>) => import("react").JSX.Element
function SheetContent(ComponentProps<typeof SheetPrimitive.Content> & VariantProps<typeof sheetVariants> & { closeLabel?: string; }) => import("react").JSX.Element
function SheetDescription(ComponentProps<typeof SheetPrimitive.Description>) => import("react").JSX.Element
function SheetFooter(ComponentProps<'div'>) => import("react").JSX.Element
function SheetHeader(ComponentProps<'div'>) => import("react").JSX.Element
function SheetOverlay(ComponentProps<typeof SheetPrimitive.Overlay>) => import("react").JSX.Element
function SheetPortal(ComponentProps<typeof SheetPrimitive.Portal>) => import("react").JSX.Element
function SheetTitle(ComponentProps<typeof SheetPrimitive.Title>) => import("react").JSX.Element
function SheetTrigger(ComponentProps<typeof SheetPrimitive.Trigger>) => import("react").JSX.Element
function ShineText(ShineTextProps) => import("react").JSX.Element
type ShineTextProps = { baseColor?: string; children: string; className?: string; duration?: number; repeatDelay?: number; shineColor?: string; }
function ShortcutRecorder(ShortcutRecorderProps) => import("react").JSX.Element
type ShortcutRecorderLabels = { empty: string; recording: string; clear: string; conflict: (action: string) => string; needModifier: string; }
type ShortcutRecorderProps = { value: string | null; onValueChange?: (next: string | null) => void; onValue?: (next: string | null) => void; label: string; labels: ShortcutRecorderLabels; conflicts?: Readonly<Record<string, string>>; partLabel?: (part: string) => string; requireModifier?: boolean; disabled?: boolean; className?: string; }
function ShortcutSheet(ShortcutSheetProps) => import("react").JSX.Element
type ShortcutSheetLabels = { search: string; searchPlaceholder?: string; empty: string; or: string; conflict: (others: string) => string; scope?: (scope: string) => string; recorder?: ShortcutRecorderLabels; }
type ShortcutSheetProps = { labels: ShortcutSheetLabels; scopeOrder?: readonly string[]; defaultOpenScopes?: readonly string[]; registry?: HotkeyRegistry; onComboChange?: (id: string, combo: string | null) => void; className?: string; }
function SideNav(SideNavProps) => import("react").JSX.Element
type SideNavGroup = { id: string; title: string; icon?: ReactNode; items: readonly SideNavItem[]; }
type SideNavItem = { id: string; label: ReactNode; href: string; icon?: ReactNode; keywords?: string; title?: string; }
type SideNavLabels = { search?: string; empty?: string; }
type SideNavProps = { groups: readonly SideNavGroup[]; current?: string; header?: ReactNode; footer?: ReactNode; labels?: SideNavLabels; searchLabel?: string; emptyLabel?: string; searchHotkey?: string | null; 'aria-label'?: string; }
function Sidebar(SidebarProps) => import("react").JSX.Element
type SidebarProps = HTMLAttributes<HTMLElement> & { side?: 'start' | 'end'; sideWidth?: SpaceStep | number; contentMin?: number; gap?: SpaceStep; as?: LayoutTag; }
function Skeleton({ label: string; lines: number; rows?: boolean; }) => import("react").JSX.Element
function Slider(Omit<ComponentProps<typeof SliderPrimitive.Root>, 'value' | 'defaultValue' | 'orientation'> & { value: readonly number[]; thumbLabels?: readonly string[]; }) => import("react").JSX.Element
function SmartRecommendation(SmartRecommendationProps) => import("react").JSX.Element | null
type SmartRecommendationLabels = { signal: (signal: 0 | 1 | 2 | 3) => string; recommended: string; alternatives: string; accept: string; undo: string; accepted: (label: string) => string; }
type SmartRecommendationProps = { options: readonly RecommendationOption[]; onAccept?: (option: RecommendationOption) => void; onUndo?: (option: RecommendationOption) => void; defaultOpen?: boolean; title: ReactNode; labels: SmartRecommendationLabels; className?: string; }
type SpaceStep = (typeof SPACE_STEPS)[number]
type SparkAxis = { price?: boolean | number; time?: boolean | number; formatPrice?: (value: number) => string; formatTick?: (time: number) => string; }
function Sparkline(SparklineProps) => import("react").JSX.Element
type SparklineProps = ChartStatusProps & { gaps?: GapMode; values: readonly SparkValue[]; label: string; tone?: QuoteTone; variant?: SparklineVariant; baseline?: number; showLast?: boolean; lastLabel?: string; showExtremes?: boolean; extremeLabels?: readonly [ string, string ]; interactive?: boolean; format?: (value: number, index: number) => string; times?: readonly string[] | readonly number[]; domain?: readonly [ start: number, end: number ]; sessions?: readonly (readonly [ start: number, end: number ])[]; formatTime?: (time: number) => { date: string; time: string; }; axis?: SparkAxis; lastTag?: boolean; onHover?: (index: number | null) => void; volumes?: readonly SparkValue[]; volumeTone?: 'neutral' | 'updown'; curve?: SparkCurve; width?: number; height?: number; className?: string; emptyClassName?: string; look?: SparklineLook; signal?: string; projection?: boolean; projectionMode?: 'kde' | 'histogram'; annotation?: { index: number; text: string; }; meta?: { id?: string; source?: string; }; reticle?: boolean; glyphs?: 'blocks' | 'braille'; font?: 'mono' | 'dot'; rows?: number; }
type SparklineVariant = 'area' | 'line' | 'baseline' | 'bars' | 'winloss'
function SplitButton(SplitButtonProps) => import("react").JSX.Element
type SplitButtonAction = { key: string; label: string; onSelect: () => void; icon?: ReactNode; shortcut?: string; disabled?: boolean; danger?: boolean; }
type SplitButtonLabels = { menu: string; }
type SplitButtonProps = { children: ReactNode; onClick: () => void; actions: readonly SplitButtonAction[]; labels: SplitButtonLabels; variant?: 'default' | 'primary' | 'danger'; size?: 'sm' | 'md'; disabled?: boolean; className?: string; }
function Splitter(SplitterProps) => import("react").JSX.Element
type SplitterProps = { axis: 'row' | 'column'; ratio: number; defaultRatio?: number; minFirst?: number; minSecond?: number; snapPoints?: readonly number[]; snapThresholdPx?: number; keyStepPx?: number; fastStepPx?: number; onPreview?: (ratio: number) => void; onChange: (ratio: number) => void; onDraggingChange?: (dragging: boolean) => void; label: string; valueText?: (ratio: number) => string; className?: string; gripClassName?: string; style?: CSSProperties; }
function Squircle(SquircleProps) => import("react").JSX.Element
type SquircleProps = { as?: ElementType; children?: ReactNode; radius?: number; smoothing?: number; border?: boolean; className?: string; style?: CSSProperties; }
function Stack(StackProps) => import("react").JSX.Element
type StackProps = HTMLAttributes<HTMLElement> & { gap?: SpaceStep; as?: LayoutTag; }
function StatusIcon({ tone?: StatusIconTone; status?: StatusIconStatus; label: string; className?: string; }) => import("react").JSX.Element
type StatusIconStatus = 'success' | 'error' | 'warning' | 'info' | 'pending'
type StatusIconTone = Severity | 'info' | 'pending'
function StepPlayer(StepPlayerProps) => import("react").JSX.Element
type StepPlayerLabels = { play: string; pause: string; replay: string; group: (index: number, count: number) => string; step: (index: number, count: number) => string; }
type StepPlayerProps = { steps?: number | readonly StepPlayerStep[]; value?: number; defaultValue?: number; onValueChange?: (index: number) => void; playing?: boolean; defaultPlaying?: boolean; onPlayingChange?: (playing: boolean) => void; duration?: number; loop?: boolean; onComplete?: () => void; size?: StepPlayerSize | number; seekable?: boolean; labels: StepPlayerLabels; className?: string; }
type StepPlayerSize = 'sm' | 'md'
type StepPlayerStep = { duration?: number; label?: string; }
type StepProjection = { step: PlanStep; state: StepState; start: number; end: number; overrun: number; }
type StepSelections = Readonly<Record<string, readonly string[]>>
type StepState = 'pending' | 'running' | 'late' | 'done' | 'overrun'
type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>
function SvgClipMask(SvgClipMaskProps) => import("react").JSX.Element
type SvgClipMaskAnimate = 'none' | 'morph' | 'scroll' | 'hover'
interface SvgClipMaskProps { animate?: SvgClipMaskAnimate; children: ReactNode; className?: string; container?: RefObject<HTMLElement | null>; duration?: number; morphPaths?: string[]; path?: string; shape?: SvgClipMaskShape; }
type SvgClipMaskShape = 'blob' | 'arch' | 'diamond' | 'wave' | 'custom'
function SvgDrawOnScroll(SvgDrawOnScrollProps) => import("react").JSX.Element
interface SvgDrawOnScrollProps { className?: string; container?: RefObject<HTMLElement | null>; marker?: ReactNode; offset?: ScrollOffset; once?: boolean; path?: string; paths?: string[]; stroke?: string; strokeWidth?: number; viewBox?: string; }
function Switch(ComponentProps<typeof SwitchRoot>) => import("react").JSX.Element
function SwitchboardCard(SwitchboardCardProps) => import("react").JSX.Element
type SwitchboardCardProps = { title: string; subtitle?: ReactNode; columns?: number; rows?: number; lit?: readonly number[] | readonly (readonly number[])[]; random?: boolean; seed?: number; paused?: boolean; onClick?: () => void; className?: string; }
type SwitchboardLight = 'off' | 'medium' | 'high'
function Switcher(SwitcherProps) => import("react").JSX.Element
type SwitcherProps = HTMLAttributes<HTMLElement> & { threshold?: number; gap?: SpaceStep; as?: LayoutTag; }
type SymbolListEntry = { kind: 'symbol'; exchange: string; symbol: string; } | { kind: 'section'; name: string; }
function SymbolMark(SymbolMarkProps) => import("react").JSX.Element
type SymbolMarkProps = { symbol?: string; code?: string; name?: string; src?: string; venue?: string; assetClass?: AssetClass; size?: 'sm' | 'md' | number; className?: string; }
type SymbolMenuInput = { openChart?: SymbolSlot; addToWatchlist?: SymbolSlot; newAlert?: SymbolSlot; copyCode?: SymbolSlot; extra?: readonly RowAction[]; }
function SystemStatus(SystemStatusProps) => import("react").JSX.Element
type SystemStatusProps = Omit<ComponentProps<'div'>, 'title'> & { tone?: SystemStatusTone; title?: ReactNode; actions?: ReactNode; icon?: ReactNode; onDismiss?: () => void; dismissLabel?: string; }
type SystemStatusTone = Severity | 'info'
const TEXT_REVEAL_EASES: { readonly out: readonly [0.22, 1, 0.36, 1]; readonly steep: readonly [0.18, 1, 0.32, 1]; readonly tv: readonly [0.2, 0.8, 0.2, 1]; readonly calm: readonly [0.16, 1, 0.3, 1]; readonly soft: readonly [0.32, 0.72, 0, 1]; readonly overshoot: readonly [0.34, 1.56, 0.64, 1]; }
const TEXT_REVEAL_PRESETS: { blur-out-up; bottom-up-letters; top-down-letters; per-character-rise; soft-blur-in; per-word-crossfade; depth-parallax-words; spring-scale-in; stagger-from-center; stagger-from-edges; reveal-text; micro-scale-fade; scale-down-fade; focus-blur-resolve; shimmer-sweep; line-by-line-slide; mask-reveal-up }  // 推断类型太长，只记顶层属性
const TOAST_EXIT_MS: 333
const TREEMAP_H: 600
const TREEMAP_W: 1000
function Tabs(Omit<ComponentProps<typeof TabsRoot>, 'activation' | 'value' | 'defaultValue' | 'onValueChange'> & { bare?: boolean; value?: string; defaultValue?: string; onValueChange?: (value: string) => void; activationMode?: 'automatic' | 'manual'; } & SlotOverride) => import("react").JSX.Element
function TabsContent(ComponentProps<typeof TabsPanel> & { forceMount?: true; }) => import("react").JSX.Element
function TabsList(Omit<ComponentProps<typeof TabsListRoot>, 'children'> & VariantProps<typeof tabsListVariants> & SlotOverride & { children?: ReactNode; }) => import("react").JSX.Element
function TabsTrigger(ComponentProps<typeof TabsTab> & SlotOverride & { bare?: boolean; }) => import("react").JSX.Element
function Tag(TagProps) => import("react").JSX.Element
function TagCombobox(TagComboboxProps) => import("react").JSX.Element
type TagComboboxLabels = { remove: (label: string) => string; empty: string; list?: string; toggle?: string; added?: (label: string) => string; removed?: (label: string) => string; picked?: (label: string) => string; }
type TagComboboxOption = { id: string; label: string; description?: string; prefix?: ReactNode; keywords?: readonly string[]; }
type TagComboboxProps = { label: string; options: readonly TagComboboxOption[]; value?: readonly string[]; defaultValue?: readonly string[]; onValueChange?: (value: string[]) => void; placeholder?: string; labels: TagComboboxLabels; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void; disabled?: boolean; id?: string; className?: string; contentClassName?: string; ref?: Ref<HTMLInputElement>; }
function TagInput(TagInputProps) => import("react").JSX.Element
type TagInputLabels = { remove: (tag: string) => string; duplicate: (tag: string) => string; added?: (tags: string[]) => string; removed?: (tag: string) => string; picked?: (tag: string) => string; full?: string; }
type TagInputProps = { label: string; value?: readonly string[]; defaultValue?: readonly string[]; onValueChange?: (value: string[]) => void; placeholder?: string; normalize?: TagCommitOptions['normalize']; validate?: TagCommitOptions['validate']; max?: number; size?: 'sm' | 'md'; disabled?: boolean; id?: string; labels: TagInputLabels; className?: string; }
type TagProps = ComponentProps<'span'> & { tone?: Severity; size?: TagSize; outlined?: boolean; }
type TagSize = 'sm' | 'md'
type Task = { id: string; label: string; done?: boolean; }
function TaskList(TaskListProps) => import("react").JSX.Element
type TaskListLabels = { completed: (label: string) => string; reopened: (label: string) => string; }
type TaskListProps = { value?: readonly Task[]; defaultValue?: readonly Task[]; onValueChange?: (tasks: Task[]) => void; tasks?: readonly Task[]; defaultTasks?: readonly Task[]; onTasksChange?: (tasks: Task[]) => void; labels: TaskListLabels; label?: string; className?: string; }
type TerminalLine = { id: string; text: string; type: TerminalLineType; delay?: number; }
type TerminalLineType = 'command' | 'output' | 'error' | 'success' | 'comment'
function TextMorph(TextMorphProps) => import("react").JSX.Element
type TextMorphAlign = 'start' | 'center' | 'end'
type TextMorphMode = 'characters' | 'words'
type TextMorphProps = { align?: TextMorphAlign; as?: TextMorphTag; className?: string; duration?: number; mode?: TextMorphMode; stagger?: number; text: string; }
type TextMorphTag = 'span' | 'div' | 'p' | 'h1' | 'h2' | 'h3' | 'h4'
function TextReveal(TextRevealProps) => import("react").JSX.Element
type TextRevealBy = 'all' | 'line' | 'word' | 'char'
type TextRevealEase = readonly [ number, number, number, number ]
type TextRevealFrom = 'bottom' | 'top' | 'left' | 'right' | 'none'
type TextRevealOrder = StaggerOrder
type TextRevealPreset = keyof typeof TEXT_REVEAL_PRESETS
type TextRevealProps = { children?: string; className?: string; delay?: number; distance?: number; duration?: number; ease?: TextRevealEase; from?: TextRevealFrom; lines?: readonly string[]; mask?: boolean; blur?: number; order?: TextRevealOrder; preset?: TextRevealPreset; replayKey?: string | number; scale?: number; stagger?: number; by?: TextRevealBy; triggerOnView?: boolean; }
function TextSwap(TextSwapProps) => import("react").JSX.Element
type TextSwapProps = { className?: string; index?: number; interval?: number; onIndexChange?: (index: number) => void; phrases: readonly string[]; variant?: TextSwapVariant; }
type TextSwapVariant = 'fade-through' | 'axis-x' | 'axis-z' | 'word-cut' | 'slide-right'
function Textarea(Omit<ComponentProps<'textarea'>, 'size'> & { size?: InputSize | 'default'; }) => import("react").JSX.Element
type ThemeOption = { value: string; label: string; colors: ThemePalette; }
type ThemePalette = { rail: string; panel: string; line: string; strong: string; muted: string; tile: string; }
function ThemeSelector(ThemeSelectorProps) => import("react").JSX.Element
type ThemeSelectorProps = { themes: readonly ThemeOption[]; value?: string | null; defaultValue?: string; onValueChange?: (value: string) => void; onChange?: (value: string) => void; label: string; showLabels?: boolean; disabled?: boolean; className?: string; }
type TickerItem = QuoteRow & { logo?: string; currency?: string; series?: readonly number[]; }
function TickerTape(TickerTapeProps) => import("react").JSX.Element
type TickerTapeLabels = { region: string; pause: string; resume: string; trend?: (item: TickerItem) => string; }
type TickerTapeProps = { items: readonly TickerItem[]; labels: TickerTapeLabels; formatPrice?: FormatPrice | ((value: number, item: TickerItem) => string); layout?: 'stacked' | 'inline'; mode?: 'scroll' | 'static'; speed?: number; paused?: boolean; onPausedChange?: (paused: boolean) => void; onSelect?: (item: TickerItem) => void; className?: string; }
function TiltCard(TiltCardProps) => import("react").JSX.Element
type TiltCardProps = { children: ReactNode; glare?: boolean; glareOpacity?: number; maxTilt?: number; parallax?: boolean; perspective?: number; scale?: number; className?: string; }
function TimeMachineStack(TimeMachineStackProps) => import("react").JSX.Element
type TimeMachineStackItem = { id: string; content: ReactNode; }
type TimeMachineStackProps = { items: readonly TimeMachineStackItem[]; label: string; status: (index: number, total: number) => string; index?: number; onIndexChange?: (index: number) => void; depth?: number; offsetY?: number; scaleStep?: number; visibleCount?: number; perspective?: number; className?: string; }
function Toast(ComponentProps<'div'> & { tone?: Severity; phase?: ToastPhase; }) => import("react").JSX.Element
function ToastAction(ComponentProps<typeof Button>) => import("react").JSX.Element
function ToastClear(ComponentProps<'button'>) => import("react").JSX.Element
function ToastClose(Omit<ComponentProps<typeof Button>, 'aria-label'> & { label: string; }) => import("react").JSX.Element
function ToastContent(ComponentProps<'div'>) => import("react").JSX.Element
function ToastCountdown(Omit<ComponentProps<'svg'>, 'children'> & { remaining: number; }) => import("react").JSX.Element
function ToastDescription(ComponentProps<'p'>) => import("react").JSX.Element
function ToastIcon(ComponentProps<'span'>) => import("react").JSX.Element
type ToastPhase = 'entering' | 'open' | 'closing'
type ToastPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
function ToastStack(ToastStackProps) => import("react").JSX.Element
type ToastStackAction = { label: string; onAction?: (item: ToastStackItem) => void; result?: ToastStackResult; }
type ToastStackHandle = { push: (item: Omit<ToastStackItem, 'id'> & { id?: string; }) => string; dismiss: (id: string) => void; clear: () => void; }
type ToastStackItem = { id: string; tone?: Severity; icon?: ReactNode; title: ReactNode; description?: ReactNode; duration?: number; action?: ToastStackAction; }
type ToastStackLabels = { region: string; close: string; }
type ToastStackProps = { items?: ToastStackItem[]; defaultItems?: ToastStackItem[]; onItemsChange?: (items: ToastStackItem[]) => void; labels: ToastStackLabels; position?: ToastPosition; max?: number; duration?: number; resultDuration?: number; expanded?: boolean; paused?: boolean; inline?: boolean; className?: string; ref?: Ref<ToastStackHandle>; }
type ToastStackResult = { tone?: Severity; icon?: ReactNode; title: ReactNode; description?: ReactNode; duration?: number; }
function ToastText(ComponentProps<'div'>) => import("react").JSX.Element
function ToastTitle(ComponentProps<'p'>) => import("react").JSX.Element
function ToastViewport(ComponentProps<'div'> & { position?: ToastPosition; }) => import("react").JSX.Element
function Toggle(ComponentProps<typeof ToggleRoot> & { size?: ButtonSize | 'default'; }) => import("react").JSX.Element
function ToggleGroup(Omit<ComponentProps<typeof ToggleGroupPrimitive.Root>, 'type' | 'value' | 'defaultValue' | 'onValueChange'> & { size?: ToggleGroupSize; variant?: 'default' | 'sm'; fullWidth?: boolean; split?: boolean; pillClassName?: string; textClassName?: string; value: string | null; onValueChange: (value: string) => void; }) => import("react").JSX.Element
function ToggleGroupItem(Omit<ComponentProps<typeof ToggleGroupPrimitive.Item>, 'value'> & { value: string; tone?: 'up' | 'down'; }) => import("react").JSX.Element
type ToggleGroupSize = 'sm' | 'md'
function Tooltip(ComponentProps<typeof TooltipPrimitive.Root>) => import("react").JSX.Element
function TooltipContent(ComponentProps<typeof TooltipPrimitive.Content>) => import("react").JSX.Element
function TooltipProvider(ComponentProps<typeof TooltipPrimitive.Provider>) => import("react").JSX.Element
function TooltipTrigger(ComponentProps<typeof TooltipPrimitive.Trigger>) => import("react").JSX.Element
type TreeNode = { id: string; label: string; icon?: ReactNode; count?: number; disabled?: boolean; children?: readonly TreeNode[]; }
function TreeView(TreeViewProps) => import("react").JSX.Element
type TreeViewProps = { items: readonly TreeNode[]; label: string; selectionMode?: 'none' | 'single' | 'multiple'; value?: readonly string[]; defaultValue?: readonly string[]; onValueChange?: (value: string[]) => void; selectedKeys?: readonly string[]; defaultSelectedKeys?: readonly string[]; onSelectionChange?: (keys: string[]) => void; expandedKeys?: readonly string[]; defaultExpandedKeys?: readonly string[]; onExpandedChange?: (keys: string[]) => void; onAction?: (id: string) => void; className?: string; }
function Treemap(TreemapProps<T>) => import("react").JSX.Element
type TreemapBlock<T> = { name: string; x0: number; y0: number; x1: number; y1: number; cells: TreemapCell<T>[]; }
type TreemapCell<T> = { data: T; x0: number; y0: number; x1: number; y1: number; }
type TreemapClasses = Partial<Record<'root' | 'bar' | 'plot' | 'group' | 'head' | 'cell' | 'name' | 'value' | 'legend', string>>
type TreemapItem<T> = { data: T; size: number; group: string; }
type TreemapLayoutOptions = { width?: number; height?: number; head?: number; }
type TreemapProps<T> = ChartStatusProps & { blocks: readonly TreemapBlock<T>[]; heads?: boolean; describe: (data: T) => { name: string; text: string; change: number | null; }; limit?: number; legendText: (step: number) => string; toolbar?: ReactNode; cellKey?: (data: T) => string; onGroup?: (name: string) => void; onSelect?: (data: T) => void; onItem?: (data: T) => void; classes?: TreemapClasses; }
type TypeToSearchOptions = { onOpen: (initial: string) => void; enabled?: boolean; accept?: (key: string, event: KeyboardEvent) => boolean; }
function TypewriterText(TypewriterTextProps) => import("react").JSX.Element
type TypewriterTextProps = { caret?: boolean; children: string; className?: string; loop?: boolean; onComplete?: () => void; speed?: number; }
type UndoEntry<T> = { value: T; kind?: string; at: number; sealed?: boolean; }
type UndoHotkeysOptions = { labels: { undo: string; redo: string; }; scope?: string; enabled?: boolean; id?: string; }
type UndoPushOptions = { kind?: string; at?: number; }
type UndoStack<T> = { value: T; push: (value: T, options?: UndoPushOptions) => void; undo: () => void; redo: () => void; canUndo: boolean; canRedo: boolean; undoCount: number; redoCount: number; undoKind: string | undefined; redoKind: string | undefined; reset: (value: T) => void; }
type UndoStackOptions = { limit?: number; mergeMs?: number; hotkeys?: boolean | RefObject<HTMLElement | null>; }
type UndoState<T> = { past: readonly UndoEntry<T>[]; present: UndoEntry<T>; future: readonly UndoEntry<T>[]; }
function UnitValue({ children: ReactNode; unit?: string; className?: string; }) => string | number | bigint | boolean | import("react").JSX.Element | Iterable<ReactNode> | Promise<string | number | bigint | boolean | import("react").ReactPortal | import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined
function UptimeBars(UptimeBarsProps) => import("react").JSX.Element
type UptimeBarsProps = ChartViewProps & ChartStatusProps & { cells: readonly UptimeCell[]; label: string; idle?: ReactNode; statusLabels?: Readonly<Record<UptimeStatus, string>>; availability?: ChartValueText; range?: readonly [ string, string ]; onSelect?: (cell: UptimeCell) => void; className?: string; }
type UptimeCell = { id: string; status: UptimeStatus; label: string; }
type UptimeStatus = 'up' | 'degraded' | 'down' | 'none'
type UseAutoRefreshOptions = { interval: number; lastRefreshed: number | null; onRefresh: () => void; refreshing?: boolean; pauseWhenHidden?: boolean; }
type UseFlagsOptions = { flags: readonly FlagDef[]; value?: FlagMap; defaultValue?: FlagMap; onValueChange?: (next: FlagMap) => void; filter?: string | null; defaultFilter?: string | null; onFilterChange?: (next: string | null) => void; }
type UseSavedViewsOptions = { key: string; version: number; storage?: StorageLike; recentLimit?: number; }
type UseScrubberOptions = { count: number; mode?: ScrubMode; index?: number | null; onIndexChange?: (index: number | null) => void; }
type ValueFlash = { flash: FlashDirection | null; key: number; }
type ViewOption = { key: string; label: string; }
function ViewSwitcher(ViewSwitcherProps) => import("react").JSX.Element
type ViewSwitcherLabels = { trigger: string; save?: string; }
type ViewSwitcherProps = { views: readonly ViewOption[]; value: string; onValueChange: (key: string) => void; onSave?: () => void; labels: ViewSwitcherLabels; children?: ReactNode; className?: string; }
function WaveText(WaveTextProps) => import("react").JSX.Element
type WaveTextProps = { amplitude?: number; children: string; className?: string; duration?: number; staggerDelay?: number; }
function WebSearch(WebSearchProps) => import("react").JSX.Element
function WebSearchCitation(WebSearchCitationProps) => import("react").JSX.Element
type WebSearchCitationProps = { source: WebSource; index?: number; className?: string; }
type WebSearchLabels = { more: (count: number) => string; less: string; }
type WebSearchProps = { sources: readonly WebSource[]; status?: WebSearchStatus; label: string; progress?: number; labels?: WebSearchLabels; moreLabel?: (count: number) => string; lessLabel?: string; open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void; onOpen?: (source: WebSource) => void; className?: string; }
type WebSearchStatus = 'searching' | 'done'
type WebSource = { id: string; site: string; title: string; snippet?: string; }
type WeekStart = 'mon' | 'sun'
function WordBuild(WordBuildProps) => import("react").JSX.Element
type WordBuildFrom = 'right' | 'top'
type WordBuildProps = { className?: string; from?: WordBuildFrom; hold?: number; phrases: readonly string[]; wordInterval?: number; }
function agentTag(string, readonly LaneTask[]) => 'needs' | 'busy' | 'idle'
const alertVariants: (?: Props<T>) => string
function applyFilters(readonly Row[], readonly FilterCondition[], (row: Row, field: string) => number | string | null | undefined) => Row[]
function applyRendering(RenderingSettingsValue, ?: HTMLElement) => void
function blockSpan(LaneTask, number, number, number) => { left: number; width: number; } | null
function buildLattice(DotLayout, number, number, ?: number) => DotLattice
function buildPageRange(number, number, number) => PageItem[]
const buttonVariants: (?: Props<T>) => string
function canCopyImage() => boolean
const cardVariants: (?: Props<T>) => string
const clampSignal: (number) => 0 | 1 | 2 | 3
function clampSplitRatio(number, number, number, number) => number
const cn: (...ClassValue[]) => string
function colorStep(unknown, ?: number) => number | null
const comboKeys: (string, HotkeyPlatform) => string[]
function comboOfEvent(KeyEventLike & { isComposing?: boolean; keyCode?: number; }) => string | null
function conditionText(FilterCondition, FilterField) => string
function copyImage(Element, ?: CopyImageOptions) => Promise<CopyResult>
function copyText(string) => Promise<CopyResult>
function countFlags(FlagMap, readonly FlagDef[]) => Record<string, number>
function createHotkeyRegistry(?: { platform?: HotkeyPlatform; target?: EventTarget; }) => HotkeyRegistry
const createIntentDetector: (?: IntentOptions) => (text: string) => boolean | "weak"
function createLinkHub(?: Readonly<Record<string, LinkGroupState>>) => LinkHub
function createSeededRandom(number) => () => number
const detectIntent: (string, ?: IntentOptions) => boolean
function detectPlatform() => HotkeyPlatform
function docHeadings(string) => MarkdownHeading[]
function elementToPng(Element, ?: Pick<CopyImageOptions, 'background' | 'scale' | 'embedFonts'>) => Promise<Blob>
const falloff: (number, number) => number
function fanCounts(readonly FanTask[]) => Record<FanTaskStatus, number>
function fanEta(readonly FanTask[], ?: number) => number | null
function fanProgress(readonly FanTask[]) => number
function filterMarketRows(readonly T[], string) => T[]
function findConflicts(readonly HotkeyEntry[]) => HotkeyConflict[]
const fitsWidth: (string, string, number) => boolean
const focusRing: "outline-0 focus-visible:outline-(length:--k-focused-outlineWidth) focus-visible:outline-offset-(--k-focused-outlineOffset) focus-visible:outline-(color:--k-focused-outlineColor)"
const focusRingInset: "outline-0 focus-visible:outline-(length:--k-focused-outlineWidth) focus-visible:-outline-offset-2 focus-visible:outline-(color:--k-focused-outlineColor)"
function fontFor(number, number, ?: string, ?: Element) => string
function fontVariables(FontChoice) => Record<string, string | undefined>
const fontsFor: (FontRole) => FontOption[]
function formatBytes(number) => string
const formatRefreshClock: (number) => string
function formatRemaining(number) => string
function formatSymbolList(readonly SymbolListEntry[]) => string
const freshnessTone: (FreshnessState) => SeverityExt
function handoffLinks(readonly LaneTask[], readonly LaneAgent[], number, number, number) => { id: string; from: number; to: number; x: number; }[]
function heatLevel(number | null, number, ?: 'sequential' | 'diverging', ?: boolean) => number | null
function heatMax(readonly (number | null)[], ?: number) => number
function histogramBins(readonly number[], number, number, number) => number[]
const inputVariants: (?: Props<T>) => string
function installTruncationTitles(?: Document | ShadowRoot | undefined) => () => void
function isEditableTarget(EventTarget | null) => boolean
const isReduced: (MotionPreferenceValue, boolean) => boolean
function joinLinkGroup(LinkHub, LinkGroup, LinkGroupState) => void
function layoutTreemap(readonly TreemapItem<T>[], boolean, ?: TreemapLayoutOptions) => TreemapBlock<T>[]
function litIndexes(readonly number[] | readonly (readonly number[])[], number, number) => number[]
const markdownSlot: (number) => string
function matchCondition(Pick<FilterCondition, 'op' | 'value'>, number | string | null | undefined) => boolean
function measureText(string, string, ?: number) => number
const menuContainerClass: "k-pop k-mat-overlay k-text-body z-50 max-h-[min(var(--radix-popper-available-height),calc(100dvh-16px))] min-w-[180px] overflow-x-hidden overflow-y-auto p-1.5 leading-none text-(color:--k-content-body-foreground) outline-0"
const menuRowClass: string
const menuSeparatorClass: "k-pop-sep -mx-1.5 my-1 h-px bg-(--k-overlay-borderColor)"
function morphTokens(string, TextMorphMode) => Token[]
const navigationMenuTriggerClass: string
function nearestRow(readonly ProximityRect[], number, ?: NearestRowOptions) => number | null
function normalizeCombo(string, HotkeyPlatform) => string
function parseSymbolList(string) => ParsedSymbolList
function partLabelFor(HotkeyPlatform) => (part: string) => string
const plainPrice: (number) => string
function planDomain(readonly PlanStep[], number) => [ number, number ]
function planShift(readonly PlanStep[], number) => { planned: number; projected: number; shift: number; }
function preloaderExitMs(PagePreloaderVariant, number) => number
function projectPlan(readonly PlanStep[], number) => StepProjection[]
function pushRecent(readonly string[], string, ?: number) => string[]
const quoteTone: (number | null | undefined) => QuoteTone
function rangeShare(number | null, number | null, number | null) => number | null
function ransomScraps(string, number, number, number, readonly string[], readonly string[]) => Scrap[]
const ratingAngle: (number) => number
function ratingZone(number) => number
function readPersisted(string, PersistedStateOptions<T>) => T | undefined
function readRendering(?: HTMLElement) => RenderingSettingsValue
function recapBuckets(readonly RecapEvent[], number, number, ?: number) => number[]
function recapCounts(readonly RecapEvent[]) => Record<RecapKind, number>
function recapLanes(readonly RecapEvent[]) => Record<RecapKind, RecapEvent[]>
function recapOrder(readonly RecapEvent[]) => RecapEvent[]
const recentCommands: (readonly string[], readonly PaletteCommand[], ?: number) => PaletteCommand[]
const reducedMotionOf: (MotionPreferenceValue) => 'never' | 'always' | 'user'
const renderDoc: (string, (href: string) => string | null, ?: MarkdownLabels) => string
const renderMarkdown: (string, ?: number, ?: MarkdownLabels) => string
function resetTextMeasure() => void
function rollSlots(string, string, boolean) => { char: string; out?: string; }[]
function rollStrip(string, string, 'up' | 'down', ?: number) => { strip: string; steps: number; }
function rowTone(Pick<QuoteRow, 'change' | 'changePct'>) => Tone
function runningCounts(readonly RunningTask[]) => Record<RunningTaskState, number>
function sampleField(DotPattern, DotLattice, number, FieldInput, PatternRuntime, ?: Float32Array<ArrayBuffer>) => Float32Array
function scrambleFrame(string, number, ScrambleSettle, ?: string) => string
function scrubSnap(number, number, number, number) => number
function scrubValueAt(number, number, number, number, number) => number | null
const selectItemClass: { toString; charAt; charCodeAt; concat; indexOf; lastIndexOf; localeCompare; match; replace; search; slice; split; substring; toLowerCase; toLocaleLowerCase; toUpperCase; toLocaleUpperCase; trim; length; substr; valueOf; codePointAt; includes; endsWith; normalize; repeat; startsWith; anchor; big; blink; bold; fixed; fontcolor; fontsize; italics; link; small; strike; sub; sup; padStart; padEnd; trimEnd; trimStart; trimLeft; trimRight; matchAll; replaceAll; at; isWellFormed; toWellFormed; __@iterator@31 }  // 推断类型太长，只记顶层属性
const selectTriggerVariants: (?: Props<T>) => string
function sequenceAt(number | null, number) => number | null
function setFlagIn(FlagMap, string, string | null) => FlagMap
const sheetVariants: (?: Props<T>) => string
function snapSplitRatio(number, number, number, ?: readonly number[]) => number
function sparkPoints(readonly number[], ?: number, ?: number, ?: readonly [ number, number ]) => string
const sparkTone: (readonly number[]) => QuoteTone
function splitDepthSegments(string, PerspectiveTextSplit) => string[]
function splitKeyRatio(string, { axis: 'row' | 'column'; ratio: number; span: number; shift: boolean; stepPx: number; fastStepPx: number; defaultRatio: number; }) => number | null
function squirclePath(number, number, ?: number, ?: number) => string
function symbolMarkLetters(string, ?: string) => string
function symbolMenu(SymbolMenuInput) => RowAction[]
const tabsListVariants: (?: Props<T>) => string
function textHeight(string, string, number, number) => number
const toggleGroupVariants: (?: Props<T>) => string
const toggleItemVariants: (?: Props<T>) => string
const tooltipContentClass: string
function truncateText(string, string, number, ?: string) => string
function typeToSearchKey(Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'metaKey' | 'altKey' | 'isComposing' | 'defaultPrevented' | 'target' | 'repeat'>) => string | null
function undoBack(UndoState<T>) => UndoState<T>
function undoForward(UndoState<T>) => UndoState<T>
function undoHotkeyBindings(Pick<UndoStack<unknown>, 'undo' | 'redo'>, UndoHotkeysOptions, HotkeyPlatform) => HotkeyBinding[]
const undoInit: (T, ?: number) => UndoState<T>
function undoKeyOf(Pick<KeyboardEvent, 'key' | 'code' | 'ctrlKey' | 'metaKey' | 'shiftKey' | 'altKey'>, boolean) => 'undo' | 'redo' | null
function undoPush(UndoState<T>, T, ?: UndoPushOptions, ?: Pick<UndoStackOptions, 'limit' | 'mergeMs'>) => UndoState<T>
function uptimeShare(readonly UptimeCell[]) => number | null
function useAutoRefresh(UseAutoRefreshOptions) => number | null
const useAvatarSize: () => AvatarSize
function useCopyFeedback(?: { duration?: number; }) => { toast: CopyToastItem | null; report: (result: CopyResult | Promise<CopyResult>) => Promise<CopyResult>; dismiss: () => void; pause: () => void; resume: () => void; }
function useEmphasis() => Emphasis
function useEnterMarks(readonly string[]) => ReadonlySet<string>
function useFieldControl() => {}
function useFlags(UseFlagsOptions) => Flags
function useFlipList(RefObject<HTMLElement | null>, readonly string[]) => void
function useHotkeyEntries(?: HotkeyRegistry) => { entries: readonly HotkeyEntry[]; conflicts: readonly HotkeyConflict[]; platform: HotkeyPlatform; }
const useHotkeyRegistry: () => HotkeyRegistry
function useHotkeys(readonly HotkeyBinding[]) => void
function useHoverIntent(?: number, ?: number) => { active: boolean; set: (next: boolean, delay: number) => void; hover: { onPointerEnter: (event: { pointerType: string; }) => void; onPointerLeave: (event: { pointerType: string; }) => void; }; }
function useHoverOpen({ openDelay: number; closeDelay: number; }) => { open: boolean; onOpenChange: (next: boolean) => void; byHover: import("react").RefObject<boolean>; onCloseAutoFocus: (event: Event) => void; hover: { onPointerEnter: (event: PointerEvent) => void; onPointerLeave: (event: PointerEvent) => void; }; }
function useLinkGroup(string | null, ?: { fields?: readonly LinkField[]; initial?: LinkGroupState; }) => [ LinkGroupState, (patch: Partial<LinkGroupState>) => void ]
const useLinkHub: () => LinkHub
function useMenuParts() => typeof dropdown | typeof context
function useMotionReduced() => boolean
function useNow(?: number, ?: () => number) => number
function usePersistedState(string, T, PersistedStateOptions<T>) => readonly [ T, (next: T | ((previous: T) => T)) => void, () => void ]
function useProximityHighlight(RefObject<C | null>, ProximityHighlightOptions) => { highlightRef: RefObject<HTMLDivElement | null>; }
function useSavedViews(UseSavedViewsOptions) => { views: SavedView<T>[]; defaultView: SavedView<T> | undefined; defaultId: string | null; recent: SavedView<T>[]; saveAs: (name: string, value: T) => string; save: (id: string, value: T, name?: string) => void; remove: (id: string) => void; setDefault: (id: string | null) => void; use: (id: string) => T | undefined; exportJson: () => string; importJson: (text: string) => number | null; }
function useScrubber(UseScrubberOptions) => { index: number | null; set: (next: number | null) => void; pointer: { onPointerMove: (event: PointerEvent<Element>) => void; onPointerLeave: () => void; }; keys: { tabIndex: number; onKeyDown: (event: KeyboardEvent<Element>) => void; onBlur: () => void; }; props: { tabIndex: number; onKeyDown: (event: KeyboardEvent<Element>) => void; onBlur: () => void; onPointerMove: (event: PointerEvent<Element>) => void; onPointerLeave: () => void; }; }
function useStatusFlash(string | null | undefined) => { flash: boolean; key: number; }
function useTypeToSearch(RefObject<HTMLElement | null>, TypeToSearchOptions) => void
function useUndoHotkeys(Pick<UndoStack<unknown>, 'undo' | 'redo'>, UndoHotkeysOptions) => void
function useUndoStack(T, ?: UndoStackOptions) => UndoStack<T>
function useValueFlash(number | null | undefined, ?: { enabled?: boolean; gapMs?: number; }) => ValueFlash
function wrapText(string, string, number, number, ?: number) => { lines: { text: string; width: number; }[]; height: number; }
```
