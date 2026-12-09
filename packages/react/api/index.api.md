# @katana-ui/react 公开 API

由 scripts/api-report.mjs 生成，别手改。1032 个导出。

```ts
function Accordion(props: AccordionProps) => import("react").JSX.Element
function AccordionContent(props: Omit<ComponentProps<typeof AccordionPanel>, 'children'> & { children?: ReactNode; }) => import("react").JSX.Element
function AccordionItem(props: ComponentProps<typeof AccordionEntry>) => import("react").JSX.Element
function AccordionTrigger(props: Omit<ComponentProps<typeof AccordionButton>, 'children'> & { children?: ReactNode; }) => import("react").JSX.Element
function AgentAvatar(props: AgentAvatarProps) => import("react").JSX.Element
type AgentAvatarProps = { seed: string; label: string; size?: number; animated?: boolean; className?: string; }
function AgentLanes(props: AgentLanesProps) => import("react").JSX.Element
type AgentLanesLabels = { status: Record<LaneTaskStatus, string>; tag: Record<'needs' | 'busy' | 'idle', string>; attention: (count: number) => string; approve: string; reject: string; open: string; tools: string; handoff: (agent: string) => string; }
type AgentLanesProps = { agents: readonly LaneAgent[]; tasks: readonly LaneTask[]; now: number; span?: number; onApprove?: (task: LaneTask) => void; onReject?: (task: LaneTask) => void; onOpen?: (task: LaneTask) => void; title: ReactNode; formatTime: (time: number) => string; labels: AgentLanesLabels; className?: string; }
function AgentRecap(props: AgentRecapProps) => import("react").JSX.Element
type AgentRecapLabels = { lanes: Record<RecapKind, string>; empty: Record<RecapKind, string>; tag: Record<RecapKind, string>; action: Record<'needs' | 'failed', string>; review: string; undo: string; redo: string; working: string; acted: string; undone: string; more: (count: number) => string; named: (verb: string, title: string) => string; announce: (verb: string, title: string) => string; }
type AgentRecapProps = { events: readonly RecapEvent[]; since: number; until: number; onAction?: (event: RecapEvent, action: RecapAction) => unknown; onUndo?: (event: RecapEvent) => unknown; onRedo?: (event: RecapEvent) => unknown; limit?: number; title: ReactNode; formatTime: (time: number) => string; labels: AgentRecapLabels; className?: string; }
function agentTag(agent: string, tasks: readonly LaneTask[]) => 'needs' | 'busy' | 'idle'
function AiApproval(props: AiApprovalProps) => import("react").JSX.Element
type AiApprovalFact = { label: string; value: ReactNode; tone?: 'up' | 'down'; }
type AiApprovalOption = { id: string; label: string; detail?: string; destructive?: boolean; primary?: boolean; hold?: { hint: string; confirmedLabel?: string; }; }
type AiApprovalProps = { question: string; options: readonly AiApprovalOption[]; facts?: readonly AiApprovalFact[]; children?: ReactNode; onDecide?: (option: AiApprovalOption) => void; resolvedId?: string; className?: string; }
function AiArtifact(props: AiArtifactProps) => import("react").JSX.Element
type AiArtifactLabels = { preview: string; code: string; views: string; copy?: string; copied?: string; }
type AiArtifactPane = 'preview' | 'code'
type AiArtifactProps = { title: string; labels: AiArtifactLabels; preview?: ReactNode; code?: ReactNode; defaultPane?: AiArtifactPane; copyText?: string; className?: string; }
function AiBranch(props: AiBranchProps) => import("react").JSX.Element
function AiBranchMessages(props: AiBranchMessagesProps) => import("react").JSX.Element
type AiBranchMessagesProps = { children: ReactNode; }
function AiBranchNext(props: StepProps) => import("react").JSX.Element
function AiBranchPage(props: AiBranchPageProps) => import("react").JSX.Element
type AiBranchPageProps = { format: (position: number, total: number) => string; className?: string; }
function AiBranchPrevious(props: StepProps) => import("react").JSX.Element
type AiBranchProps = HTMLAttributes<HTMLDivElement> & { defaultBranch?: number; onBranchChange?: (index: number) => void; }
function AiBranchSelector(props: AiBranchSelectorProps) => import("react").JSX.Element | null
type AiBranchSelectorProps = HTMLAttributes<HTMLDivElement> & { from: 'user' | 'assistant'; }
type AiContextBreakdownItem = { label: string; tokens: number; }
function AiContextMeter(props: AiContextMeterProps) => import("react").JSX.Element
type AiContextMeterProps = { used: number; limit: number; label: string; breakdown?: readonly AiContextBreakdownItem[]; warningAt?: number; dangerAt?: number; className?: string; }
function AiConversation(props: AiConversationProps) => import("react").JSX.Element
type AiConversationProps = { children: ReactNode; label: string; jumpLabel: string; contentKey?: string | number; className?: string; }
function AiDiff(props: AiDiffProps) => import("react").JSX.Element
type AiDiffLabels = { accept: string; reject: string; accepted: string; rejected: string; added: string; removed: string; context: string; }
type AiDiffLine = { content: string; kind: AiDiffLineKind; number?: number; }
type AiDiffLineKind = 'added' | 'removed' | 'context'
type AiDiffProps = { lines: readonly AiDiffLine[]; labels: AiDiffLabels; title?: string; onAccept?: () => void; onReject?: () => void; className?: string; }
function AiMessage(props: AiMessageProps) => import("react").JSX.Element
type AiMessageAuthor = 'user' | 'assistant'
type AiMessageLabels = { copy?: string; copied?: string; retry?: string; good?: string; bad?: string; }
type AiMessageProps = { children: ReactNode; from?: AiMessageAuthor; bubble?: boolean; avatar?: ReactNode; timestamp?: string; copyText?: string; onRetry?: () => void; onVote?: (vote: 'up' | 'down') => void; labels?: AiMessageLabels; className?: string; }
type AiPromptAttachment = { id: string; name: string; size?: number; }
function AiPromptInput(props: AiPromptInputProps) => import("react").JSX.Element
type AiPromptInputLabels = { send: string; stop: string; attach?: string; removeAttachment?: (name: string) => string; }
type AiPromptInputProps = { label: string; labels: AiPromptInputLabels; placeholder?: string; state?: AiState; onSubmit?: (value: string) => void; onStop?: () => void; value?: string; onValueChange?: (value: string) => void; attachments?: readonly AiPromptAttachment[]; onAttach?: () => void; onRemoveAttachment?: (id: string) => void; maxLength?: number; disabled?: boolean; children?: ReactNode; className?: string; }
function AiReasoning(props: AiReasoningProps) => import("react").JSX.Element
type AiReasoningLabels = { thinking: string; reasoning: string; thought: (seconds: number) => string; }
type AiReasoningProps = { children: ReactNode; labels: AiReasoningLabels; isStreaming?: boolean; collapseWhenDone?: boolean; defaultOpen?: boolean; duration?: number; className?: string; }
function AiResponse(props: AiResponseProps) => import("react").JSX.Element
type AiResponseCitation = { index: number; source: WebSource; }
type AiResponseProps = { text: string; citations?: readonly AiResponseCitation[]; isStreaming?: boolean; locale?: string; className?: string; }
type AiState = OrbState
function AiStatus(props: AiStatusProps) => import("react").JSX.Element
type AiStatusProps = { status?: AiStatusValue; state?: AiStatusState; label: string; detail?: string; elapsed?: number; className?: string; }
type AiStatusState = AiStatusValue
type AiStatusValue = 'thinking' | 'searching' | 'writing' | 'done' | 'error'
type AiSuggestion = { id: string; label: string; }
function AiSuggestions(props: AiSuggestionsProps) => import("react").JSX.Element
type AiSuggestionsProps = { suggestions: readonly AiSuggestion[]; onSelect?: (suggestion: AiSuggestion) => void; label?: string; className?: string; }
type AiTask = { id: string; label: string; status: AiTaskStatus; note?: string; children?: readonly AiTask[]; }
function AiTaskList(props: AiTaskListProps) => import("react").JSX.Element
type AiTaskListProps = { tasks: readonly AiTask[]; label: string; statusLabels: Readonly<Record<AiTaskStatus, string>>; className?: string; }
type AiTaskStatus = 'pending' | 'running' | 'done' | 'failed'
function AiToolCall(props: AiToolCallProps) => import("react").JSX.Element
type AiToolCallLabels = { status: Readonly<Record<AiToolCallStatus, string>>; args: string; result: string; }
type AiToolCallProps = { name: string; labels: AiToolCallLabels; status?: AiToolCallStatus; args?: ReactNode; result?: ReactNode; summary?: string; defaultOpen?: boolean; className?: string; }
type AiToolCallStatus = 'pending' | 'running' | 'success' | 'error'
function Alert(props: ComponentProps<'div'> & { tone?: Severity | 'default' | null; }) => import("react").JSX.Element
function AlertDescription(props: ComponentProps<'div'>) => import("react").JSX.Element
function AlertDialog(props: ComponentProps<typeof AlertDialogPrimitive.Root>) => import("react").JSX.Element
function AlertDialogAction(props: Omit<ComponentProps<typeof Button>, 'variant'> & { variant?: 'primary' | 'danger' | 'default'; }) => import("react").JSX.Element
function AlertDialogBody(props: ComponentProps<'div'>) => import("react").JSX.Element
function AlertDialogCancel(props: ComponentProps<typeof Button>) => import("react").JSX.Element
function AlertDialogContent(props: ComponentProps<typeof AlertDialogPrimitive.Content> & { size?: 'default' | 'sm'; overlayClassName?: string; }) => import("react").JSX.Element
function AlertDialogDescription(props: ComponentProps<typeof AlertDialogPrimitive.Description>) => import("react").JSX.Element
function AlertDialogFooter(props: ComponentProps<'div'>) => import("react").JSX.Element
function AlertDialogHeader(props: ComponentProps<'div'>) => import("react").JSX.Element
function AlertDialogOverlay(props: ComponentProps<typeof AlertDialogPrimitive.Overlay>) => import("react").JSX.Element
function AlertDialogPortal(props: ComponentProps<typeof AlertDialogPrimitive.Portal>) => import("react").JSX.Element
function AlertDialogTitle(props: ComponentProps<typeof AlertDialogPrimitive.Title>) => import("react").JSX.Element
function AlertDialogTrigger(props: ComponentProps<typeof AlertDialogPrimitive.Trigger>) => import("react").JSX.Element
function AlertTitle(props: ComponentProps<'div'>) => import("react").JSX.Element
const alertVariants: (props?: Props<T>) => string
function AnimatedAvatarGroup(props: AnimatedAvatarGroupProps) => import("react").JSX.Element
type AnimatedAvatarGroupItem = { code: string; name: string; src?: string; }
type AnimatedAvatarGroupProps = { items: readonly AnimatedAvatarGroupItem[]; label: string; maxVisible?: number; size?: number; overlap?: number; expandOnHover?: boolean; className?: string; }
function AnimatedFileUpload(props: AnimatedFileUploadProps) => import("react").JSX.Element
type AnimatedFileUploadProps = { onFilesSelected: (files: File[]) => void; labels: FileUploadLabels; accept?: string; multiple?: boolean; maxSize?: number; disabled?: boolean; className?: string; }
function AnimatedList(props: AnimatedListProps) => import("react").JSX.Element
type AnimatedListItem = { id: string; content: ReactNode; label?: string; }
type AnimatedListProps = { items: readonly AnimatedListItem[]; label: string; maxVisible?: number; enterFrom?: 'top' | 'bottom'; recede?: boolean; stagger?: number; highlightNew?: boolean; pauseOnHover?: boolean; pendingLabel?: (count: number) => string; onItemClick?: (id: string) => void; className?: string; }
function AnimatedStepper(props: AnimatedStepperProps) => import("react").JSX.Element
type AnimatedStepperLabels = { steps: string; step: (index: number, label: string) => string; completed: string; current: string; }
type AnimatedStepperProps = { steps: readonly AnimatedStepperStep[]; labels: AnimatedStepperLabels; currentStep?: number; defaultStep?: number; onStepChange?: (step: number) => void; allowClickNavigation?: boolean; orientation?: 'horizontal' | 'vertical'; className?: string; }
type AnimatedStepperStep = { label: string; description?: string; icon?: ReactNode; content?: ReactNode; }
function AnimatedTags(props: AnimatedTagsProps) => import("react").JSX.Element
type AnimatedTagsLabels = { selected: string; available: string; empty: string; remove: (tag: string) => string; add: (tag: string) => string; }
type AnimatedTagsProps = { tags: readonly string[]; selected?: readonly string[]; defaultSelected?: readonly string[]; onChange?: (selected: string[]) => void; labels: AnimatedTagsLabels; className?: string; }
function ApertureBlurTransition(props: ApertureBlurTransitionProps) => import("react").JSX.Element
type ApertureBlurTransitionProps = Omit<ShaderTransitionStageProps, 'spec' | 'variantIndex'>
function applyFilters(rows: readonly Row[], conditions: readonly FilterCondition[], getCell: (row: Row, field: string) => number | string | null | undefined) => Row[]
function applyRendering(value: RenderingSettingsValue, root?: HTMLElement) => void
const ARCADE_SPRITES: Record<string, number[][]>
const ArcadePixel: (props: ArcadePixelProps) => import("react").JSX.Element
type ArcadePixelAnimate = 'none' | 'type' | 'wipe' | 'blink' | 'marquee'
interface ArcadePixelProps { animate?: ArcadePixelAnimate; className?: string; columns?: number; crt?: boolean; gap?: number; glow?: boolean | number; loop?: boolean; palette?: string[]; pixelSize?: number; scanlines?: boolean; speed?: number; sprite?: number[][]; text?: string; label?: string; }
type AsciiColorMode = 'mono' | 'source'
const AsciiRender: (props: AsciiRenderProps) => import("react").JSX.Element
interface AsciiRenderProps { alt: string; charset?: string; className?: string; color?: AsciiColorMode; columns?: number; fontSize?: number; fps?: number; invert?: boolean; paused?: boolean; source: AsciiRenderSource; }
interface AsciiRenderSource { src: string; type: 'image' | 'video'; }
const AuroraCurtain: (props: AuroraCurtainProps) => import("react").JSX.Element
interface AuroraCurtainProps { bands?: number; blur?: number; children?: ReactNode; className?: string; colors?: string[]; direction?: AuroraDirection; intensity?: number; noise?: number | boolean; paused?: boolean; speed?: number; }
type AuroraDirection = 'up' | 'down'
function Avatar(props: AvatarProps) => import("react").JSX.Element
function AvatarGroup(props: AvatarGroupProps) => import("react").JSX.Element
type AvatarGroupProps = { children: ReactNode; label: string; max?: number; size?: AvatarSize; overflowLabel?: (count: number) => string; className?: string; }
type AvatarProps = Omit<ComponentProps<typeof AvatarRoot>, 'children'> & { src?: string; alt: string; fallback: ReactNode; size?: AvatarSize; status?: AvatarStatusValue; statusLabel?: string; }
type AvatarSize = 'sm' | 'md' | 'lg'
type AvatarStatusValue = 'online' | 'away' | 'busy' | 'offline'
function AwaySummary(props: AwaySummaryProps) => import("react").JSX.Element
type AwaySummaryLabels = { heading: (since: number, now: number) => string; counts: (counts: Record<RecapKind, number>) => string; mark: Record<RecapKind, string>; action: Record<RecapKind, string>; working: string; named: (verb: string, title: string) => string; more: (count: number) => string; less: string; gotIt: string; divider: (since: number, now: number) => string; }
type AwaySummaryProps = { since: number; now: number; items: readonly RecapEvent[]; onAction?: (item: RecapEvent) => unknown; onDismiss?: () => void; collapsed?: boolean; defaultCollapsed?: boolean; onCollapsedChange?: (collapsed: boolean) => void; limit?: number; labels: AwaySummaryLabels; className?: string; }
function BadgeGroup(props: { items: readonly BadgeItem[]; }) => import("react").JSX.Element | null
type BadgeItem = { id: string; label: string; text: string; tone?: Severity; }
function blockSpan(task: LaneTask, from: number, to: number, now: number) => { left: number; width: number; } | null
const BorderBeam: (props: BorderBeamProps) => import("react").JSX.Element
interface BorderBeamProps { active?: boolean; beams?: number; borderWidth?: number; children?: ReactNode; className?: string; colorFrom?: string; colorTo?: string; delay?: number; duration?: number; pauseOnHover?: boolean; radius?: BorderBeamRadius; reverse?: boolean; size?: number; }
type BorderBeamRadius = number | 'squircle'
function Breadcrumb(props: BreadcrumbProps) => import("react").JSX.Element
type BreadcrumbItem = { label: ReactNode; href?: string; }
type BreadcrumbProps = { items: readonly BreadcrumbItem[]; label: string; separator?: ReactNode; className?: string; }
function buildLattice(layout: DotLayout, cols: number, rows: number, pitch?: number) => DotLattice
function buildPageRange(page: number, totalPages: number, siblings: number) => PageItem[]
function Button(props: ComponentProps<'button'> & Omit<VariantProps<typeof buttonVariants>, 'size'> & { size?: ButtonSize | 'default' | null; asChild?: boolean; effect?: ButtonEffect; magnetStrength?: number; magnetRadius?: number; pending?: boolean; spinIcon?: boolean; }) => import("react").JSX.Element
type ButtonSize = 'sm' | 'md' | 'icon'
const buttonVariants: (props?: Props<T>) => string
function Calendar(props: CalendarProps) => import("react").JSX.Element
type CalendarLabels = { previousMonth: string; nextMonth: string; }
type CalendarProps = { value?: string; defaultValue?: string; onValueChange?: (day: string) => void; min?: string; max?: string; unavailable?: (day: string) => boolean; defaultFocusedValue?: string; weekStart?: WeekStart; locale: string; label: string; labels: CalendarLabels; disabled?: boolean; className?: string; }
function canCopyImage() => boolean
function Card(props: ComponentProps<'div'> & VariantProps<typeof cardVariants> & { asChild?: boolean; }) => import("react").JSX.Element
function CardAction(props: ComponentProps<'div'>) => import("react").JSX.Element
function CardContent(props: ComponentProps<'div'>) => import("react").JSX.Element
function CardDescription(props: ComponentProps<'div'>) => import("react").JSX.Element
function CardFooter(props: ComponentProps<'div'>) => import("react").JSX.Element
function CardHeader(props: ComponentProps<'div'>) => import("react").JSX.Element
function CardTitle(props: ComponentProps<'div'>) => import("react").JSX.Element
const cardVariants: (props?: Props<T>) => string
function Checkbox(props: ComponentProps<typeof CheckboxRoot> & { indicator?: 'square' | 'check'; }) => import("react").JSX.Element
function CheckboxGroup(props: Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange'> & { value?: readonly string[]; defaultValue?: readonly string[]; onValueChange?: (value: string[]) => void; allValues?: readonly string[]; disabled?: boolean; }) => import("react").JSX.Element
function CheckboxGroupItem(props: { value?: string; parent?: boolean; disabled?: boolean; children: ReactNode; className?: string; indicator?: ComponentProps<typeof Checkbox>['indicator']; }) => import("react").JSX.Element
function ChipGroup(props: ChipGroupProps) => import("react").JSX.Element
type ChipGroupLabels = { clear?: string; }
type ChipGroupProps = { items: readonly ChipItem[]; value: readonly string[]; onValueChange: (value: string[]) => void; label: string; selection?: 'multiple' | 'single'; labels?: ChipGroupLabels; clearLabel?: string; className?: string; }
type ChipItem = { value: string; label: string; count?: number; disabled?: boolean; }
function ChromaBlurTransition(props: ChromaBlurTransitionProps) => import("react").JSX.Element
type ChromaBlurTransitionProps = Omit<ShaderTransitionStageProps, 'spec' | 'variantIndex'>
const clampSignal: (signal: number) => 0 | 1 | 2 | 3
function clampSplitRatio(ratio: number, span: number, firstMinimum: number, secondMinimum: number) => number
function Cluster(props: ClusterProps) => import("react").JSX.Element
type ClusterProps = HTMLAttributes<HTMLElement> & { gap?: SpaceStep; align?: 'start' | 'center' | 'end' | 'baseline' | 'stretch'; justify?: 'start' | 'center' | 'end' | 'between'; as?: LayoutTag; }
const cn: (...inputs: ClassValue[]) => string
function CodeBlock(props: CodeBlockProps) => import("react").JSX.Element
type CodeBlockLabels = { copy: string; copied: string; }
type CodeBlockProps = { code: string; language?: string; accent?: string; filename?: string; showHeader?: boolean; showLineNumbers?: boolean; showCopyButton?: boolean; highlightLines?: readonly number[]; labels?: CodeBlockLabels; copyLabel?: string; copiedLabel?: string; className?: string; }
function CodeChip(props: { children: ReactNode; className?: string; }) => import("react").JSX.Element
function CodeName(props: { children: ReactNode; className?: string; }) => import("react").JSX.Element
function Collapsible(props: ComponentProps<typeof CollapsibleRoot>) => import("react").JSX.Element
function CollapsibleContent(props: Omit<ComponentProps<typeof CollapsiblePanel>, 'children'> & { children?: ReactNode; }) => import("react").JSX.Element
function CollapsibleTrigger(props: Omit<ComponentProps<typeof CollapsibleButton>, 'children'> & { children?: ReactNode; }) => import("react").JSX.Element
function colorStep(value: unknown, limit?: number) => number | null
function Combobox(props: ComponentProps<typeof Popover>) => import("react").JSX.Element
function ComboboxContent(props: ComponentProps<typeof PopoverContent> & { label: string; commandProps?: ComponentProps<typeof Command>; }) => import("react").JSX.Element
const ComboboxEmpty: (props: ComponentProps<typeof CommandPrimitive.Empty>) => import("react").JSX.Element
const ComboboxGroup: (props: ComponentProps<typeof CommandPrimitive.Group>) => import("react").JSX.Element
const ComboboxInput: (props: ComponentProps<typeof CommandPrimitive.Input>) => import("react").JSX.Element
function ComboboxItem(props: Omit<ComponentProps<typeof CommandItem>, 'prefix'> & { selected?: boolean; prefix?: ReactNode; description?: ReactNode; }) => import("react").JSX.Element
const ComboboxList: (props: ComponentProps<typeof CommandPrimitive.List>) => import("react").JSX.Element
function ComboboxTrigger(props: ComponentProps<typeof PopoverTrigger>) => import("react").JSX.Element
const comboKeys: (combo: string, platform: HotkeyPlatform) => string[]
function comboOfEvent(event: KeyEventLike & { isComposing?: boolean; keyCode?: number; }) => string | null
function Command(props: ComponentProps<typeof CommandPrimitive>) => import("react").JSX.Element
function CommandDialog(props: ComponentProps<typeof Dialog> & { title: string; description: string; className?: string; commandProps?: ComponentProps<typeof CommandPrimitive>; }) => import("react").JSX.Element
function CommandEmpty(props: ComponentProps<typeof CommandPrimitive.Empty>) => import("react").JSX.Element
function CommandGroup(props: ComponentProps<typeof CommandPrimitive.Group>) => import("react").JSX.Element
function CommandInput(props: ComponentProps<typeof CommandPrimitive.Input>) => import("react").JSX.Element
function CommandItem(props: ComponentProps<typeof CommandPrimitive.Item>) => import("react").JSX.Element
function CommandList(props: ComponentProps<typeof CommandPrimitive.List>) => import("react").JSX.Element
function CommandPalette(props: CommandPaletteProps) => import("react").JSX.Element
type CommandPaletteLabels = { title: string; description: string; placeholder: string; empty: string; recent: string; ungrouped?: string; }
type CommandPaletteProps = { open: boolean; onOpenChange: (open: boolean) => void; commands: readonly PaletteCommand[]; labels: CommandPaletteLabels; recent?: readonly string[]; onRecentChange?: (next: string[]) => void; recentKey?: string; recentLimit?: number; }
function CommandSeparator(props: ComponentProps<'div'> & { alwaysRender?: boolean; }) => import("react").JSX.Element | null
function CommandShortcut(props: ComponentProps<'span'>) => import("react").JSX.Element
function CompactValue(props: CompactFormat & { value: number | null | undefined; unit?: string; className?: string; }) => import("react").JSX.Element | "—"
function CompareBar(props: CompareBarProps) => import("react").JSX.Element
type CompareBarProps = { a: CompareBarSide; b: CompareBarSide; label: string; className?: string; }
type CompareBarSide = { label: string; value: number; text: string; }
function conditionText(condition: FilterCondition, field: FilterField) => string
function ContextMenu(props: ComponentProps<typeof ContextMenuPrimitive.Root>) => import("react").JSX.Element
function ContextMenuCheckboxItem(props: ComponentProps<typeof ContextMenuPrimitive.CheckboxItem> & { bare?: boolean; }) => import("react").JSX.Element
function ContextMenuContent(props: ComponentProps<typeof ContextMenuPrimitive.Content>) => import("react").JSX.Element
function ContextMenuGroup(props: ComponentProps<typeof ContextMenuPrimitive.Group>) => import("react").JSX.Element
function ContextMenuItem(props: ComponentProps<typeof ContextMenuPrimitive.Item> & { variant?: 'default' | 'danger'; bare?: boolean; }) => import("react").JSX.Element
function ContextMenuLabel(props: ComponentProps<typeof ContextMenuPrimitive.Label>) => import("react").JSX.Element
function ContextMenuPortal(props: ComponentProps<typeof ContextMenuPrimitive.Portal>) => import("react").JSX.Element
function ContextMenuRadioGroup(props: ComponentProps<typeof ContextMenuPrimitive.RadioGroup>) => import("react").JSX.Element
function ContextMenuRadioItem(props: ComponentProps<typeof ContextMenuPrimitive.RadioItem>) => import("react").JSX.Element
function ContextMenuSeparator(props: ComponentProps<typeof ContextMenuPrimitive.Separator>) => import("react").JSX.Element
function ContextMenuShortcut(props: ComponentProps<'kbd'>) => import("react").JSX.Element
function ContextMenuSub(props: ComponentProps<typeof ContextMenuPrimitive.Sub>) => import("react").JSX.Element
function ContextMenuSubContent(props: ComponentProps<typeof ContextMenuPrimitive.SubContent>) => import("react").JSX.Element
function ContextMenuSubTrigger(props: ComponentProps<typeof ContextMenuPrimitive.SubTrigger>) => import("react").JSX.Element
function ContextMenuTrigger(props: ComponentProps<typeof ContextMenuPrimitive.Trigger>) => import("react").JSX.Element
type CopyFailReason = 'unsupported' | 'denied' | 'render'
function copyImage(node: Element, options?: CopyImageOptions) => Promise<CopyResult>
type CopyImageOptions = { filename?: string; background?: string; scale?: number; noDownload?: boolean; embedFonts?: boolean; }
type CopyResult = { status: 'copied'; kind: 'image' | 'text'; } | { status: 'downloaded'; kind: 'image'; reason: Exclude<CopyFailReason, 'render'>; filename: string; } | { status: 'failed'; kind: 'image' | 'text'; reason: CopyFailReason; }
function copyText(text: string) => Promise<CopyResult>
function CopyToast(props: CopyToastProps) => import("react").JSX.Element | null
type CopyToastItem = { id: number; result: CopyResult; phase: ToastPhase; }
type CopyToastLabels = { region: string; copiedImage: string; copiedText: string; downloaded: string; failed: string; unsupported: string; denied: string; render: string; close: string; }
type CopyToastProps = { toast: CopyToastItem | null; labels: CopyToastLabels; onDismiss?: () => void; onPause?: () => void; onResume?: () => void; position?: ToastPosition; viewport?: boolean; }
function CountBadge(props: CountBadgeProps) => import("react").JSX.Element
type CountBadgePosition = 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left'
type CountBadgeProps = { children?: ReactNode; variant?: 'dot' | 'count' | 'status'; count?: number; max?: number; showZero?: boolean; status?: CountBadgeStatus; ping?: boolean; position?: CountBadgePosition; label: string; className?: string; }
type CountBadgeStatus = 'online' | 'offline' | 'busy' | 'away'
function countFlags(map: FlagMap, flags: readonly FlagDef[]) => Record<string, number>
function createHotkeyRegistry(props?: { platform?: HotkeyPlatform; target?: EventTarget; }) => HotkeyRegistry
function createLinkHub(initial?: Readonly<Record<string, LinkGroupState>>) => LinkHub
function createSeededRandom(seed: number) => () => number
const CursorImageTrail: (props: CursorImageTrailProps) => import("react").JSX.Element
interface CursorImageTrailProps { children: ReactNode; className?: string; distance?: number; imageSize?: number; images: CursorTrailImage[]; lifetime?: number; poolSize?: number; rotate?: number; velocityScale?: number; }
interface CursorTrailImage { alt: string; src: string; }
type DateRange = { start: string; end: string; }
type DateRangeLabels = { start: string; end: string; pickRange: string; calendar: string; previousMonth: string; nextMonth: string; presets: string; preset: Readonly<Record<RangePreset, string>>; custom: string; }
function DateRangePicker(props: DateRangePickerProps) => import("react").JSX.Element
type DateRangePickerProps = { value: DateRange | null; onValueChange?: (range: DateRange) => void; onValue?: (range: DateRange) => void; today: string; weekStart?: WeekStart; min?: string; max?: string; labels: DateRangeLabels; locale: string; className?: string; }
function DateTimeInput(props: DateTimeInputProps) => import("react").JSX.Element
type DateTimeInputProps = { label: string; date: string; onDate: (value: string) => void; time?: string; onTime?: (value: string) => void; seconds?: boolean; min?: string; max?: string; size?: 'sm' | 'md'; autoFocus?: boolean; className?: string; labels: DateTimeLabels; locale: string; }
type DateTimeLabels = { date: (label: string) => string; pickDate: (label: string) => string; calendar: (label: string) => string; time: (label: string) => string; previousMonth: string; nextMonth: string; }
type Decision = { id: string; question: string; context?: string; agent: string; model?: string; risk?: 'high' | 'medium' | 'low'; options: readonly DecisionOption[]; }
type DecisionChoice = { option: DecisionOption; } | { other: string; }
type DecisionEffect = string | { text: string; note: string; source?: string; }
type DecisionOption = { id: string; label: string; effects?: readonly DecisionEffect[]; pick?: boolean; }
function DecisionTree(props: DecisionTreeProps) => import("react").JSX.Element
type DecisionTreeLabels = { agentPick: string; risk: Record<'high' | 'medium', string>; other: string; otherField: string; send: string; position: (index: number, count: number) => string; previous: string; next: string; chose: (question: string, choice: string) => string; sent: (question: string) => string; empty: string; }
type DecisionTreeProps = { decisions: readonly Decision[]; onChoose?: (decision: Decision, choice: DecisionChoice) => unknown; allowOther?: boolean; title: ReactNode; labels: DecisionTreeLabels; className?: string; }
const DEFAULT_FONTS: FontChoice
const DEFAULT_RENDERING: RenderingSettingsValue
const DEFAULT_SNAP_POINTS: readonly number[]
function DeleteButton(props: DeleteButtonProps) => import("react").JSX.Element
type DeleteButtonLabels = { confirm: string; cancel: string; done?: string; kept?: string; }
type DeleteButtonProps = { label: string; labels?: DeleteButtonLabels; confirmLabel?: string; cancelLabel?: string; doneLabel?: string; keptLabel?: string; onConfirm?: () => void; onCancel?: () => void; disabled?: boolean; className?: string; }
function detectPlatform() => HotkeyPlatform
function Dialog(props: ComponentProps<typeof DialogPrimitive.Root>) => import("react").JSX.Element
function DialogBody(props: ComponentProps<'div'>) => import("react").JSX.Element
function DialogClose(props: ComponentProps<typeof DialogPrimitive.Close>) => import("react").JSX.Element
function DialogContent(props: ComponentProps<typeof DialogPrimitive.Content> & { closeLabel?: string; bare?: boolean; overlayClassName?: string; }) => import("react").JSX.Element
function DialogDescription(props: ComponentProps<typeof DialogPrimitive.Description> & { bare?: boolean; }) => import("react").JSX.Element
function DialogFooter(props: ComponentProps<'div'>) => import("react").JSX.Element
function DialogHeader(props: ComponentProps<'div'>) => import("react").JSX.Element
function DialogOverlay(props: ComponentProps<typeof DialogPrimitive.Overlay>) => import("react").JSX.Element
function DialogPortal(props: ComponentProps<typeof DialogPrimitive.Portal>) => import("react").JSX.Element
function DialogTitle(props: ComponentProps<typeof DialogPrimitive.Title> & { bare?: boolean; }) => import("react").JSX.Element
function DialogTrigger(props: ComponentProps<typeof DialogPrimitive.Trigger>) => import("react").JSX.Element
const DITHER_CHART_VARIANTS: readonly ["line", "bar", "stacked", "donut", "gauge", "funnel", "heatmap"]
type DitherAlgorithm = 'bayer' | 'atkinson' | 'floyd-steinberg' | 'threshold'
function DitherChart(props: DitherChartProps) => import("react").JSX.Element
type DitherChartMatrixOrder = 2 | 4 | 8
type DitherChartPoint = { value: number; }
type DitherChartProps = { data: readonly DitherChartSeries[]; description: string; variant?: DitherChartVariant; width?: number; height?: number; pixelSize?: number; matrix?: DitherChartMatrixOrder; palette?: readonly string[]; animate?: boolean; className?: string; }
type DitherChartSeries = { color?: string; points: readonly DitherChartPoint[]; }
type DitherChartVariant = (typeof DITHER_CHART_VARIANTS)[number]
const DitherImage: (props: DitherImageProps) => import("react").JSX.Element
interface DitherImageProps { algorithm?: DitherAlgorithm; alt: string; className?: string; height?: number; levels?: number; palette?: string[]; pixelSize?: number; progressive?: boolean; src: string; width?: number; }
function docHeadings(text: string) => MarkdownHeading[]
function Dock(props: DockProps) => import("react").JSX.Element
type DockItem = { id: string; label: string; icon: ReactNode; active?: boolean; onSelect?: () => void; }
type DockProps = { items: readonly DockItem[]; label: string; baseSize?: number; gap?: number; magnification?: number; distance?: number; orientation?: 'horizontal' | 'vertical'; className?: string; }
const DOT_FIELD_PRESET_NAMES: ("loading" | "typing" | "life" | "progress" | "idle" | "connecting" | "syncing" | "thinking" | "streaming" | "live" | "progress-ring" | "done" | "error" | "departures")[]
const DOT_FIELD_PRESETS: { readonly loading: { readonly pattern: "spinner"; readonly layout: "circle"; readonly shape: "square"; readonly cols: 9; readonly rows: 9; readonly tone: "neutral"; readonly speed: 1; }; readonly idle: { readonly pattern: "breathe"; readonly layout: "circle"; readonly shape: "square"; readonly cols: 9; readonly rows: 9; readonly tone: "neutral"; readonly speed: 1; }; readonly connecting: { readonly pattern: "radar"; readonly layout: "ring"; readonly shape: "square"; readonly cols: 11; readonly rows: 11; readonly tone: "info"; readonly speed: 1; }; readonly syncing: { readonly pattern: "snake"; readonly layout: "rounded"; readonly shape: "square"; readonly cols: 8; readonly rows: 8; readonly tone: "accent"; readonly speed: 1; }; readonly thinking: { readonly pattern: "metaballs"; readonly layout: "circle"; readonly shape: "square"; readonly cols: 11; readonly rows: 11; readonly tone: "accent"; readonly speed: 1; }; readonly streaming: { readonly pattern: "equalizer"; readonly layout: "bar"; readonly shape: "square"; readonly cols: 12; readonly rows: 5; readonly tone: "accent"; readonly speed: 1; }; readonly typing: { readonly pattern: "typing"; readonly layout: "capsule"; readonly shape: "round"; readonly cols: 9; readonly rows: 3; readonly tone: "neutral"; readonly speed: 1; }; readonly live: { readonly pattern: "heartbeat"; readonly layout: "bar"; readonly shape: "square"; readonly cols: 28; readonly rows: 9; readonly tone: "ok"; readonly speed: 1; }; readonly progress: { readonly pattern: "fill"; readonly layout: "bar"; readonly shape: "square"; readonly cols: 24; readonly rows: 3; readonly tone: "accent"; readonly speed: 1; }; readonly 'progress-ring': { readonly pattern: "fill"; readonly layout: "ring"; readonly shape: "square"; readonly cols: 11; readonly rows: 11; readonly tone: "accent"; readonly speed: 1; }; readonly done: { readonly pattern: "check"; readonly layout: "square"; readonly shape: "square"; readonly cols: 9; readonly rows: 9; readonly tone: "ok"; readonly speed: 1; }; readonly error: { readonly pattern: "cross"; readonly layout: "square"; readonly shape: "square"; readonly cols: 9; readonly rows: 9; readonly tone: "danger"; readonly speed: 1; }; readonly departures: { readonly pattern: "text"; readonly layout: "bar"; readonly shape: "square"; readonly cols: 36; readonly rows: 9; readonly tone: "warn"; readonly speed: 1; }; readonly life: { readonly pattern: "life"; readonly layout: "square"; readonly shape: "square"; readonly cols: 18; readonly rows: 10; readonly tone: "neutral"; readonly speed: 1; }; }
const DOT_LAYOUTS: readonly DotLayout[]
const DOT_PATTERN_NAMES: ("text" | "spinner" | "pulse" | "breathe" | "ripple" | "orbit" | "radar" | "scan" | "wave" | "spiral" | "helix" | "snake" | "bounce" | "typing" | "equalizer" | "rain" | "sparkle" | "plasma" | "metaballs" | "heartbeat" | "life" | "fill" | "progress" | "check" | "cross")[]
const DOT_PATTERNS: { pulse: { still: number; at: (cell: DotCell, t: number, input: FieldInput) => number; }; breathe: { still: number; at: (cell: DotCell, t: number) => number; }; ripple: { still: number; at: (cell: DotCell, t: number) => number; }; spinner: { still: number; at: (cell: DotCell, t: number, _input: FieldInput, lattice: DotLattice) => number; }; orbit: { still: number; at: (cell: DotCell, t: number) => number; }; radar: { still: number; at: (cell: DotCell, t: number, input: FieldInput) => number; }; scan: { still: number; at: (cell: DotCell, t: number) => number; }; wave: { still: number; at: (cell: DotCell, t: number) => number; }; spiral: { still: number; at: (cell: DotCell, t: number) => number; }; helix: { still: number; at: (cell: DotCell, t: number) => number; }; snake: { still: number; at: (cell: DotCell, t: number) => number; }; bounce: { still: number; at: (cell: DotCell, t: number, _input: FieldInput, lattice: DotLattice) => number; }; typing: { still: number; at: (cell: DotCell, t: number, _input: FieldInput, lattice: DotLattice) => number; }; equalizer: { still: number; at: (cell: DotCell, t: number, input: FieldInput) => 1 | 0 | 0.7; }; rain: { still: number; at: (cell: DotCell, t: number, input: FieldInput) => number; }; sparkle: { still: number; at: (cell: DotCell, t: number, input: FieldInput) => number; }; plasma: { still: number; at: (cell: DotCell, t: number) => number; }; metaballs: { still: number; at: (cell: DotCell, t: number) => number; }; heartbeat: { still: number; at: (cell: DotCell, t: number, _input: FieldInput, lattice: DotLattice) => number; }; life: { still: number; tick: (t: number, input: FieldInput, lattice: DotLattice, run: PatternRuntime) => void; at: (cell: DotCell, _t: number, _input: FieldInput, lattice: DotLattice, run: PatternRuntime) => 1 | 0 | 0.3; }; fill: { still: number; at: (cell: DotCell, t: number, input: FieldInput, lattice: DotLattice) => number; }; progress: { still: number; at: (cell: DotCell, t: number, input: FieldInput, lattice: DotLattice) => 1 | 0 | 0.85; }; check: { still: number; at: (cell: DotCell, t: number, _input: FieldInput, lattice: DotLattice) => 1 | 0; }; cross: { still: number; at: (cell: DotCell, t: number, _input: FieldInput, lattice: DotLattice) => 1 | 0; }; text: { still: number; tick: (_t: number, input: FieldInput, _lattice: DotLattice, run: PatternRuntime) => void; at: (cell: DotCell, t: number, _input: FieldInput, lattice: DotLattice, run: PatternRuntime) => 1 | 0; }; }
const DOT_PITCH: 6
const DOT_SHAPES: readonly DotShape[]
const DOT_SIZE: 4
const DOT_TONE_COLOR: Readonly<Record<DotTone, string>>
type DotCell = { ix: number; iy: number; x: number; y: number; u: number; v: number; nx: number; ny: number; r: number; a: number; k: number; }
function DotField(props: DotFieldProps) => import("react").JSX.Element
type DotFieldConfig = { pattern: DotPattern; layout: DotLayout; shape: DotShape; cols: number; rows: number; tone: DotTone; speed: number; }
type DotFieldPreset = keyof typeof DOT_FIELD_PRESETS
type DotFieldProps = { preset?: DotFieldPreset; pattern?: DotPattern; layout?: DotLayout; shape?: DotShape; cols?: number; rows?: number; pitch?: number; size?: number; value?: number; level?: number; text?: string; speed?: number; tone?: DotTone; color?: string; ghost?: number; render?: 'alpha' | 'size'; seed?: number; paused?: boolean; label: string; className?: string; }
type DotLattice = { cells: readonly DotCell[]; cols: number; rows: number; width: number; height: number; layout: DotLayout; }
type DotLayout = 'square' | 'rounded' | 'circle' | 'ring' | 'capsule' | 'bar' | 'hex'
function DotMatrix(props: { id: string; color?: string; }) => import("react").JSX.Element
type DotPattern = keyof typeof DOT_PATTERNS
type DotShape = 'square' | 'round' | 'diamond' | 'plus' | 'cross' | 'ring' | 'tick' | 'dash'
type DotTone = 'neutral' | 'accent' | 'info' | 'ok' | 'warn' | 'danger'
const DrawingCursor: (props: DrawingCursorProps) => import("react").JSX.Element
type DrawingCursorHandle = { clear: () => void; toDataURL: (type?: string, quality?: number) => string; }
type DrawingCursorProps = { blend?: GlobalCompositeOperation; children?: ReactNode; className?: string; clearOnLeave?: boolean; color?: string; decay?: number; lineWidth?: number; paused?: boolean; ref?: Ref<DrawingCursorHandle>; smoothing?: number; taper?: boolean; }
function DropdownMenu(props: ComponentProps<typeof DropdownMenuPrimitive.Root>) => import("react").JSX.Element
function DropdownMenuCheckboxItem(props: ComponentProps<typeof DropdownMenuPrimitive.CheckboxItem> & { bare?: boolean; }) => import("react").JSX.Element
function DropdownMenuContent(props: ComponentProps<typeof DropdownMenuPrimitive.Content> & { morph?: boolean; }) => import("react").JSX.Element
function DropdownMenuGroup(props: ComponentProps<typeof DropdownMenuPrimitive.Group>) => import("react").JSX.Element
function DropdownMenuItem(props: ComponentProps<typeof DropdownMenuPrimitive.Item> & { variant?: 'default' | 'danger'; bare?: boolean; }) => import("react").JSX.Element
function DropdownMenuLabel(props: ComponentProps<typeof DropdownMenuPrimitive.Label>) => import("react").JSX.Element
function DropdownMenuPortal(props: ComponentProps<typeof DropdownMenuPrimitive.Portal>) => import("react").JSX.Element
function DropdownMenuRadioGroup(props: ComponentProps<typeof DropdownMenuPrimitive.RadioGroup>) => import("react").JSX.Element
function DropdownMenuRadioItem(props: ComponentProps<typeof DropdownMenuPrimitive.RadioItem>) => import("react").JSX.Element
function DropdownMenuSeparator(props: ComponentProps<typeof DropdownMenuPrimitive.Separator>) => import("react").JSX.Element
function DropdownMenuShortcut(props: ComponentProps<'kbd'>) => import("react").JSX.Element
function DropdownMenuSub(props: ComponentProps<typeof DropdownMenuPrimitive.Sub>) => import("react").JSX.Element
function DropdownMenuSubContent(props: ComponentProps<typeof DropdownMenuPrimitive.SubContent>) => import("react").JSX.Element
function DropdownMenuSubTrigger(props: ComponentProps<typeof DropdownMenuPrimitive.SubTrigger>) => import("react").JSX.Element
function DropdownMenuTrigger(props: ComponentProps<typeof DropdownMenuPrimitive.Trigger>) => import("react").JSX.Element
function DurationPicker(props: DurationPickerProps) => import("react").JSX.Element
type DurationPickerLabels = { hours: string; minutes: string; edit: string; save: string; hoursInput: string; minutesInput: string; }
type DurationPickerProps = { value?: DurationValue; defaultValue?: DurationValue; onValueChange?: (value: DurationValue) => void; onChange?: (value: DurationValue) => void; onConfirm?: (value: DurationValue) => void; onEditingChange?: (editing: boolean) => void; defaultEditing?: boolean; maxHours?: number; maxMinutes?: number; labels: DurationPickerLabels; disabled?: boolean; className?: string; }
type DurationValue = { hours: number; minutes: number; }
function DynamicIsland(props: DynamicIslandProps) => import("react").JSX.Element
type DynamicIslandProps = { view: string; children: ReactNode; label: string; bounce?: number; className?: string; }
function elementToPng(node: Element, options?: Pick<CopyImageOptions, 'background' | 'scale' | 'embedFonts'>) => Promise<Blob>
const EmbossSurface: (props: EmbossSurfaceProps) => import("react").JSX.Element
interface EmbossSurfaceProps { as?: ElementType; children: ReactNode; className?: string; color?: string; depth?: number; interactive?: boolean; lightAngle?: number; softness?: number; variant?: EmbossSurfaceVariant; }
type EmbossSurfaceVariant = 'emboss' | 'deboss' | 'plaster' | 'metal-stamp'
type Emphasis = 'hero' | 'standard' | 'compact'
function EmphasisProvider(props: EmphasisProviderProps) => import("react").JSX.Element
type EmphasisProviderProps = { value: Emphasis; children?: ReactNode; }
type ExpandableCard = { id: string; title: string; face?: ReactNode; detail: ReactNode; }
function ExpandableCards(props: ExpandableCardsProps) => import("react").JSX.Element
type ExpandableCardsProps = { cards: readonly ExpandableCard[]; label: string; selected?: string | null; onSelect?: (id: string | null) => void; collapsedWidth?: number; expandedWidth?: number; height?: number; className?: string; }
function ExpandableNavbar(props: ExpandableNavbarProps) => import("react").JSX.Element
type ExpandableNavbarItem = { id: string; label: string; panel: ReactNode; }
type ExpandableNavbarProps = { items: readonly ExpandableNavbarItem[]; label: string; openId?: string | null; onOpenChange?: (id: string | null) => void; openOnHover?: boolean; closeDelay?: number; width?: number | string; className?: string; }
function ExposureSlider(props: ExposureSliderProps) => import("react").JSX.Element
type ExposureSliderProps = { label: string; min?: number; max?: number; step?: number; value?: number; defaultValue?: number; onValueChange?: (value: number) => void; format?: (value: number) => string; tone?: 'accent' | 'pnl'; showIndicator?: boolean; className?: string; }
const falloff: (delta: number, distance: number) => number
function fanCounts(tasks: readonly FanTask[]) => Record<FanTaskStatus, number>
function fanEta(tasks: readonly FanTask[], workers?: number) => number | null
function FanOutGrid(props: FanOutGridProps) => import("react").JSX.Element
type FanOutGridLabels = { status: Record<FanTaskStatus, string>; grid: string; progress: (finished: number, total: number) => string; live: (percent: number) => string; eta: (text: string | null) => string; cost: (text: string) => string; worker: string; took: string; attempts: string; result: string; error: string; filter: string; retry: (count: number) => string; hint: string; }
type FanOutGridProps = { tasks: readonly FanTask[]; title: ReactNode; job?: string; workers?: number; onRetry?: (ids: readonly string[]) => void; onSelect?: (task: FanTask | null) => void; formatCost: (cost: number) => string; formatDuration: (ms: number) => string; labels: FanOutGridLabels; className?: string; }
function fanProgress(tasks: readonly FanTask[]) => number
type FanTask = { id: string; label: string; status: FanTaskStatus; worker?: string; start?: number; end?: number; cost?: number; attempts?: number; result?: string; error?: string; }
type FanTaskStatus = 'queued' | 'running' | 'retrying' | 'done' | 'failed'
function Field(props: ComponentProps<'div'> & VariantProps<typeof fieldVariants> & { invalid?: boolean; disabled?: boolean; shakeOnInvalid?: boolean; }) => import("react").JSX.Element
function FieldContent(props: ComponentProps<'div'>) => import("react").JSX.Element
function FieldDescription(props: ComponentProps<'p'>) => import("react").JSX.Element
function FieldError(props: ComponentProps<'div'>) => import("react").JSX.Element | null
function FieldGroup(props: ComponentProps<'div'>) => import("react").JSX.Element
type FieldInput = { value?: number; level?: number; text?: string; seed: number; }
function FieldLabel(props: ComponentProps<typeof Label>) => import("react").JSX.Element
function FieldLegend(props: ComponentProps<'legend'>) => import("react").JSX.Element
function FieldSeparator(props: ComponentProps<'div'>) => import("react").JSX.Element
function FieldSet(props: ComponentProps<'fieldset'>) => import("react").JSX.Element
function FileTree(props: FileTreeProps) => import("react").JSX.Element
type FileTreeItem = { id: string; name: string; type: 'file' | 'folder'; children?: readonly FileTreeItem[]; icon?: ReactNode; badge?: ReactNode; }
type FileTreeProps = { items: readonly FileTreeItem[]; label: string; defaultExpanded?: readonly string[]; expanded?: readonly string[]; onExpandedChange?: (expanded: string[]) => void; selected?: string; onSelectedChange?: (id: string) => void; indent?: number; showLines?: boolean; className?: string; }
type FileUploadLabels = { zone: string; idle: string; dragging: string; list: string; remove: (fileName: string) => string; tooLarge: (count: number, limit: string) => string; }
function FilterBar(props: FilterBarProps) => import("react").JSX.Element
type FilterBarLabels = { bar: string; add: string; more: string; reset: string; search: string; noMatch: string; presets: string; manual: string; operator: string; value: string; apply: string; remove: string; clear: string; back: string; otherGroup: string; undo?: string; redo?: string; }
type FilterBarProps = { fields: readonly FilterField[]; value: readonly FilterCondition[]; onValueChange?: (next: FilterCondition[]) => void; onChange?: (next: FilterCondition[]) => void; labels: FilterBarLabels; defaultShown?: readonly string[]; className?: string; }
type FilterCondition = { id: string; field: string; op: string; value: string; label?: string; }
type FilterField = { key: string; label: string; group?: string; input?: 'number' | 'text'; operators: readonly FilterOperator[]; presets?: readonly FilterPreset[]; shown?: boolean; }
function filterMarketRows(rows: readonly T[], query: string) => T[]
type FilterOperator = { value: string; label: string; }
type FilterPreset = { key: string; label: string; hint?: string; op: string; value: string; }
function findConflicts(entries: readonly HotkeyEntry[]) => HotkeyConflict[]
const fitsWidth: (text: string, font: string, maxWidth: number) => boolean
type FlagDef = { id: string; label: string; color: Severity; }
function FlagFilter(props: FlagFilterProps) => import("react").JSX.Element | null
type FlagFilterProps = { flags: Flags; label: string; itemLabel?: (flag: FlagDef, count: number) => string; showEmpty?: boolean; className?: string; }
function FlagGlyph(props: FlagGlyphProps) => import("react").JSX.Element
type FlagGlyphProps = { color?: Severity; hollow?: boolean; }
type FlagMap = Readonly<Record<string, string>>
function FlagMark(props: FlagMarkProps) => import("react").JSX.Element | null
type FlagMarkProps = { flag?: FlagDef; onToggle?: () => void; label: string; focusable?: boolean; alwaysShown?: boolean; className?: string; }
type FlagMenuItem = { key: string; label: string; icon?: ReactNode; onSelect: () => void; }
type Flags = { flags: readonly FlagDef[]; value: FlagMap; flagOf: (id: string) => FlagDef | undefined; setFlag: (id: string, flag: string | null) => void; toggle: (id: string) => void; clearAll: () => void; counts: Readonly<Record<string, number>>; filter: string | null; setFilter: (flag: string | null) => void; filterRows: <Row>(rows: readonly Row[], rowId: (row: Row) => string) => readonly Row[]; menu: (id: string, unflagLabel?: string) => FlagMenuItem[]; }
type FlashDirection = 'up' | 'down'
function FloatingNavbar(props: FloatingNavbarProps) => import("react").JSX.Element
type FloatingNavbarItem = { id: string; label: string; icon?: ReactNode; href?: string; onSelect?: () => void; }
type FloatingNavbarProps = { items: readonly FloatingNavbarItem[]; label: string; activeId?: string; onActiveChange?: (id: string) => void; logo?: ReactNode; actions?: ReactNode; hideOnScroll?: boolean; position?: 'top' | 'bottom'; containerRef?: RefObject<HTMLElement | null>; className?: string; }
const focusRing: "outline-0 focus-visible:outline-(length:--k-focused-outlineWidth) focus-visible:outline-offset-(--k-focused-outlineOffset) focus-visible:outline-(color:--k-focused-outlineColor)"
const focusRingInset: "outline-0 focus-visible:outline-(length:--k-focused-outlineWidth) focus-visible:-outline-offset-2 focus-visible:outline-(color:--k-focused-outlineColor)"
function FolderReveal(props: FolderRevealProps) => import("react").JSX.Element
type FolderRevealItem = { id: string; content: ReactNode; }
type FolderRevealProps = { items: readonly FolderRevealItem[]; label: string; tone?: FolderTone; trigger?: 'hover' | 'click'; open?: boolean; onOpenChange?: (open: boolean) => void; rotation?: number; spread?: number; size?: number; className?: string; }
type FolderTone = 'neutral' | 'accent' | 'up' | 'down' | 'warn'
const FONT_CATALOG: readonly FontOption[]
type FontChoice = Record<FontRole, string>
function fontFor(weight: number, sizePx: number, familyVar?: string, element?: Element) => string
type FontKind = 'system' | 'web' | 'local'
type FontOption = { id: string; label: string; family: string; roles: readonly FontRole[]; kind: FontKind; pkg?: string; license?: string; note?: string; }
type FontRole = 'ui' | 'cjk' | 'num' | 'mono'
const fontsFor: (role: FontRole) => FontOption[]
function fontVariables(choice: FontChoice) => Record<string, string | undefined>
function formatBytes(bytes: number) => string
type FormatPrice = (value: number) => string
const formatRefreshClock: (time: number) => string
function formatRemaining(ms: number) => string
function formatSymbolList(entries: readonly SymbolListEntry[]) => string
function GaugeBar(props: GaugeBarProps) => import("react").JSX.Element
type GaugeBarClasses = Partial<Record<'root' | 'head' | 'label' | 'value' | 'track' | 'fill' | 'note' | 'segment' | 'legend', string>>
type GaugeBarProps = { label: ReactNode; value: ReactNode; unavailable?: boolean; share?: number | null; segments?: readonly GaugeSegment[]; level?: ReactNode; note?: ReactNode; classes?: GaugeBarClasses; }
type GaugeSegment = { value: number; tone: GaugeTone; label?: ReactNode; }
type GaugeTone = 'up' | 'down' | 'muted' | 'accent'
function GlassCard(props: GlassCardProps) => import("react").JSX.Element
type GlassCardProps = { children: ReactNode; blur?: number; radius?: number; tint?: string; interactive?: boolean; dispersion?: boolean; className?: string; }
const GLOBAL_SCOPE: "global"
function GlowHoverCard(props: GlowHoverCardProps) => import("react").JSX.Element
type GlowHoverCardProps = { children: ReactNode; color?: string; intensity?: number; size?: number; className?: string; }
function GooeyPopover(props: GooeyPopoverProps) => import("react").JSX.Element
type GooeyPopoverProps = { children: ReactNode; trigger: ReactNode; triggerLabel: string; open?: boolean; onOpenChange?: (open: boolean) => void; side?: 'top' | 'bottom'; sideOffset?: number; contentWidth?: number; triggerSize?: number; speed?: number; className?: string; }
function GravityLetters(props: GravityLettersProps) => import("react").JSX.Element
type GravityLettersProps = { bounce?: number; className?: string; collapsed?: boolean; friction?: number; gravity?: number; onCollapsedChange?: (collapsed: boolean) => void; spread?: number; stagger?: number; text: string; trigger?: GravityLettersTrigger; }
type GravityLettersTrigger = 'click' | 'hover' | 'inView' | 'manual'
const GravityStars: (props: GravityStarsProps) => import("react").JSX.Element
interface GravityStarsProps { children?: ReactNode; className?: string; color?: string; connect?: boolean; connectDistance?: number; count?: number; drag?: number; glow?: number; gravity?: number; paused?: boolean; speed?: number; starSize?: number; tint?: number; twinkle?: number; }
const GRID_LOADER_PATTERNS: { readonly border: GridMatrix; readonly L: GridMatrix; readonly center: GridMatrix; readonly corners: GridMatrix; readonly cross: GridMatrix; readonly 'x-shape': GridMatrix; readonly diamond: GridMatrix; readonly T: GridMatrix; readonly 'line-h': GridMatrix; readonly 'line-v': GridMatrix; readonly 'diag-1': GridMatrix; readonly 'diag-2': GridMatrix; readonly 'stripes-h': GridMatrix; readonly 'stripes-v': GridMatrix; readonly full: GridMatrix; }
function Grid(props: GridProps) => import("react").JSX.Element
function GridLoader(props: GridLoaderProps) => import("react").JSX.Element
type GridLoaderPattern = keyof typeof GRID_LOADER_PATTERNS
type GridLoaderProps = { label: string; pattern?: GridLoaderPattern | GridMatrix; mode?: 'pulse' | 'stagger' | 'sequence'; sequence?: readonly (GridLoaderPattern | GridMatrix)[]; speed?: keyof typeof SPEEDS; size?: number; gap?: number; color?: string; rounded?: boolean; still?: boolean; className?: string; }
type GridMatrix = readonly (readonly (0 | 1)[])[]
type GridProps = HTMLAttributes<HTMLElement> & { min?: number; gap?: SpaceStep; as?: LayoutTag; }
function handoffLinks(tasks: readonly LaneTask[], agents: readonly LaneAgent[], from: number, to: number, now: number) => { id: string; from: number; to: number; x: number; }[]
const HEAT_LEVELS: 5
function heatLevel(value: number | null, max: number, mode?: 'sequential' | 'diverging', log?: boolean) => number | null
function heatMax(values: readonly (number | null)[], max?: number) => number
function HeatStrip(props: HeatStripProps) => import("react").JSX.Element
type HeatStripProps = { values: readonly (number | null)[]; label: string; mode?: 'sequential' | 'diverging'; max?: number; log?: boolean; cellTitle?: (value: number | null, index: number) => string; markLast?: boolean; cellWidth?: number; height?: number; className?: string; }
function histogramBins(values: readonly number[], min: number, max: number, bins: number) => number[]
function HoldToConfirm(props: HoldToConfirmProps) => import("react").JSX.Element
type HoldToConfirmLabels = { hint: string; confirmed?: ReactNode; }
type HoldToConfirmProps = { children: ReactNode; onConfirm: () => void; holdMs?: number; releaseMs?: number; labels?: HoldToConfirmLabels; hint?: string; confirmedLabel?: ReactNode; tone?: Severity | 'default'; disabled?: boolean; className?: string; }
const HolographicFoil: (props: HolographicFoilProps) => import("react").JSX.Element
type HolographicFoilPattern = 'aurora' | 'gold' | 'oil' | 'prism'
interface HolographicFoilProps { children: ReactNode; className?: string; foilOver?: boolean; glare?: number; intensity?: number; pattern?: HolographicFoilPattern; sheenSpeed?: number; tilt?: boolean; useDeviceOrientation?: boolean; orientationLabel?: string; }
type HotkeyBinding = { id: string; combo: string | readonly string[]; label: string; scope?: string; handler: (event: KeyboardEvent) => void; enabled?: boolean; allowInInput?: boolean; preventDefault?: boolean; }
type HotkeyConflict = { combo: string; ids: readonly string[]; }
type HotkeyEntry = { id: string; combos: readonly string[]; label: string; scope: string; enabled: boolean; }
type HotkeyPlatform = 'mac' | 'other'
type HotkeyRegistry = { readonly platform: HotkeyPlatform; register: (binding: HotkeyBinding) => () => void; entries: () => readonly HotkeyEntry[]; conflicts: () => readonly HotkeyConflict[]; setActiveScopes: (scopes: readonly string[] | null) => void; activeScopes: () => readonly string[] | null; dispatch: (event: KeyboardEvent) => boolean; subscribe: (listener: () => void) => () => void; }
function HotkeysProvider(props: { registry: HotkeyRegistry; children?: ReactNode; }) => import("react").JSX.Element
function HoverCard(props: ComponentProps<typeof HoverCardPrimitive.Root>) => import("react").JSX.Element
function HoverCardContent(props: ComponentProps<typeof HoverCardPrimitive.Content>) => import("react").JSX.Element
function HoverCardTrigger(props: ComponentProps<typeof HoverCardPrimitive.Trigger>) => import("react").JSX.Element
function HoverExpand(props: HoverExpandProps) => import("react").JSX.Element
type HoverExpandItem = { id: string; title: string; children?: ReactNode; }
type HoverExpandProps = { items: readonly HoverExpandItem[]; label: string; orientation?: 'horizontal' | 'vertical'; activeIndex?: number; onActiveIndexChange?: (index: number) => void; expandedFlex?: number; collapsedFlex?: number; className?: string; }
function InfiniteSlider(props: InfiniteSliderProps) => import("react").JSX.Element
type InfiniteSliderProps = { children: ReactNode; label: string; direction?: 'horizontal' | 'vertical'; speed?: number; speedOnHover?: number; reverse?: boolean; paused?: boolean; className?: string; }
function InlineEdit(props: InlineEditProps) => import("react").JSX.Element
type InlineEditLabels = { editHint: string; save: string; cancel: string; saving?: string; saved?: string; failed: (attempted: string) => string; retry: string; }
type InlineEditProps = { value: string; onSave: (next: string) => void | Promise<unknown>; label: string; validate?: (next: string) => string | null | undefined; placeholder?: string; as?: 'span' | 'p' | 'h1' | 'h2' | 'h3' | 'h4'; disabled?: boolean; labels: InlineEditLabels; className?: string; }
function InlineOverlays(props: { children: ReactNode; }) => import("react").JSX.Element
function Input(props: Omit<ComponentProps<'input'>, 'size'> & { size?: InputSize | 'default' | null; floatingLabel?: string; caption?: ReactNode; unit?: string; align?: 'start' | 'end'; wrapperClassName?: string; }) => import("react").JSX.Element
function InputGroup(props: ComponentProps<'div'>) => import("react").JSX.Element
function InputGroupAddon(props: ComponentProps<'div'> & { align?: 'start' | 'end'; }) => import("react").JSX.Element
function InputGroupText(props: ComponentProps<'span'>) => import("react").JSX.Element
type InputSize = 'sm' | 'md'
const inputVariants: (props?: Props<T>) => string
function installTruncationTitles(root?: Document | ShadowRoot | undefined) => () => void
function isEditableTarget(target: EventTarget | null) => boolean
const isReduced: (value: MotionPreferenceValue, systemReduce: boolean) => boolean
function JsonViewer(props: JsonViewerProps) => import("react").JSX.Element
type JsonViewerLabels = { search: string; matches: (count: number) => string; more: (count: number) => string; }
type JsonViewerProps = { value: unknown; label: string; labels: JsonViewerLabels; defaultExpandDepth?: number; maxChildren?: number; className?: string; }
function Kbd(props: { parts: readonly string[]; label: string; }) => import("react").JSX.Element
function KineticTypeScroll(props: KineticTypeScrollProps) => import("react").JSX.Element
type KineticTypeScrollAlign = 'start' | 'center' | 'end'
type KineticTypeScrollProps = { align?: KineticTypeScrollAlign; className?: string; container?: RefObject<HTMLElement | null>; dimRange?: Range; liftRange?: Range; offset?: ScrollOffsetTuple; scaleRange?: Range; stagger?: number; trackingRange?: Range; weightRange?: Range; words: readonly string[]; }
function Label(props: ComponentProps<typeof LabelRoot> & SlotOverride) => import("react").JSX.Element
type LaneAgent = { id: string; name: string; model?: string; initials?: string; }
type LaneTask = { id: string; agent: string; title: string; status: LaneTaskStatus; start: number; end?: number; handoff?: string; ask?: string; summary?: string; tools?: readonly string[]; }
type LaneTaskStatus = 'done' | 'running' | 'waiting' | 'failed'
type LayoutTag = 'div' | 'section' | 'article' | 'aside' | 'header' | 'footer' | 'nav' | 'main' | 'ul' | 'ol'
function layoutTreemap(items: readonly TreemapItem<T>[], grouped: boolean, props?: TreemapLayoutOptions) => TreemapBlock<T>[]
function Lcd(props: { label: string; value: string | null; inline?: boolean; fill?: boolean; tone?: LcdTone; note?: string; }) => import("react").JSX.Element
type LcdTone = Severity | Tone | 'accent'
function Led(props: { tone?: SeverityExt; state?: LedState; group?: LinkGroup | null; hollow?: boolean; bare?: boolean; small?: boolean; label: string; }) => import("react").JSX.Element
type LedState = 'off' | 'on' | 'ok' | 'warn' | 'danger'
type LegacyQuoteRow = { id: string; name: string; symbol?: string; price: string; value?: number; percent?: string; tone?: QuoteTone; spark?: readonly number[]; sparkLabel?: string; }
const LINK_FIELDS: readonly (keyof LinkGroupState)[]
const LINK_GROUPS: readonly LinkGroup[]
function Link(props: LinkProps) => import("react").JSX.Element
type LinkField = keyof LinkGroupState
type LinkGroup = 'A' | 'B' | 'C' | 'D'
function LinkGroupProvider(props: { hub: LinkHub; children?: ReactNode; }) => import("react").JSX.Element
type LinkGroupState = { symbol?: string; interval?: string; crosshairTime?: number | null; range?: { from: number; to: number; } | null; }
type LinkHub = { get: (group: string) => LinkGroupState; set: (group: string, patch: Partial<LinkGroupState>) => void; select: (group: string, fields: readonly LinkField[]) => LinkGroupState; subscribe: (group: string, listener: (changed: readonly LinkField[]) => void) => () => void; }
type LinkProps = ComponentProps<'a'> & { tone?: 'primary' | 'secondary'; external?: boolean; externalLabel?: string; asChild?: boolean; }
const LiquidMetal: (props: LiquidMetalProps) => import("react").JSX.Element
interface LiquidMetalProps { children?: ReactNode; className?: string; distortion?: number; maskText?: boolean; paused?: boolean; pointerInfluence?: boolean; speed?: number; variant?: LiquidMetalVariant; }
type LiquidMetalVariant = 'chrome' | 'gold' | 'mercury' | 'oil'
function ListBox(props: ListBoxProps) => import("react").JSX.Element
type ListBoxGroup = { id: string; title: string; options: readonly ListBoxOption[]; }
type ListBoxOption = { id: string; label: string; description?: string; icon?: ReactNode; trailing?: ReactNode; disabled?: boolean; }
type ListBoxProps = { items: readonly (ListBoxOption | ListBoxGroup)[]; label: string; selectionMode?: 'single' | 'multiple'; value?: readonly string[]; defaultValue?: readonly string[]; onValueChange?: (value: string[]) => void; onAction?: (id: string) => void; bordered?: boolean; maxHeight?: number | string; emptyLabel?: string; className?: string; }
function litIndexes(lit: readonly number[] | readonly (readonly number[])[], columns: number, rows: number) => number[]
const LIVE_ENTER_MS: 1200
const LIVE_FLASH_GAP_MS: 1000
const LIVE_FLASH_MS: 600
const LIVE_REORDER_MS: 240
const LOADING_TIMEOUT_MS: 10000
function Loading(props: LoadingProps) => import("react").JSX.Element
function LoadingBoundary(props: Omit<LoadingProps, 'pending' | 'phase' | 'source' | 'header'>) => import("react").JSX.Element
type LoadingLabels = { skeleton: string; content: string; noResponse: string; loadingLed: string; retry: string; loading: (name: string, source: string | null) => string; slow: (source: string | null) => string; timeout: (source: string | null) => string; }
type LoadingPhase = 'loading' | 'slow' | 'timeout'
type LoadingProps = { labels?: LoadingLabels; texts?: LoadingLabels; pending?: boolean; phase?: LoadingPhase; label?: string; what?: string; source?: string | null; lines?: number; fill?: boolean; header?: ReactNode; onRetry?: () => void; children?: ReactNode; }
type LoadingTexts = LoadingLabels
function LoadingView(props: { phase: LoadingPhase | null; labels?: LoadingLabels; texts?: LoadingLabels; label?: string; what?: string; source?: string | null; rows: number; measured: boolean; fill: boolean; header?: ReactNode; areaRef?: Ref<HTMLDivElement>; onRetry?: () => void; }) => import("react").JSX.Element | null
function MacTerminal(props: MacTerminalProps) => import("react").JSX.Element
type MacTerminalLabels = { window: string; start?: string; close?: string; minimize?: string; }
type MacTerminalProps = { lines: readonly TerminalLine[]; title: string; labels: MacTerminalLabels; autoPlay?: boolean; loop?: boolean; prompt?: string; typingSpeed?: number; maxHeight?: number | string; showTrafficLights?: boolean; onClose?: () => void; onMinimize?: () => void; onComplete?: () => void; className?: string; }
const MagneticField: (props: MagneticFieldProps) => import("react").JSX.Element
type MagneticFieldItem = { element: ReactElement; id: string; }
type MagneticFieldMode = 'attract' | 'repel' | 'orbit'
type MagneticFieldProps = { children?: ReactNode; className?: string; damping?: number; items?: MagneticFieldItem[]; mode?: MagneticFieldMode; paused?: boolean; radius?: number; rotate?: boolean; stiffness?: number; strength?: number; }
function Markdown(props: MarkdownProps) => import("react").JSX.Element
type MarkdownHeading = { level: number; text: string; anchor: string; }
type MarkdownLabels = { image: (alt: string) => string; }
type MarkdownProps = { text: string; slots?: readonly ReactNode[]; resolveLink?: (href: string) => string | null; onOpenLink?: (target: string) => void; labels?: MarkdownLabels; className?: string; }
const markdownSlot: (index: number) => string
function MarketBrowser(props: MarketBrowserProps) => import("react").JSX.Element
type MarketBrowserLabels = { search: string; categories: string; list: string; columns: { symbol: string; last: string; change: string; }; empty: string; noResults: string; favorite: (row: MarketRow) => string; }
type MarketBrowserProps = { categories: readonly MarketCategory[]; labels: MarketBrowserLabels; formatPrice?: FormatPrice; value?: string; defaultValue?: string; onValueChange?: (id: string) => void; onQueryChange?: (query: string) => void; sort?: MarketSort | null; onSortChange?: (sort: MarketSort | null) => void; onSelect?: (row: MarketRow) => void; onToggleFavorite?: (row: MarketRow, favorite: boolean) => void; className?: string; }
type MarketCategory = { id: string; label: string; rows: readonly MarketRow[]; }
type MarketRow = QuoteRow & { favorite?: boolean; logoSrc?: string; venue?: string; assetClass?: AssetClass; keywords?: readonly string[]; }
type MarketSort = WatchlistSort & { key: 'last' | 'chgPct'; }
function matchCondition(condition: Pick<FilterCondition, 'op' | 'value'>, cell: number | string | null | undefined) => boolean
function MatrixOrb(props: MatrixOrbProps) => import("react").JSX.Element
type MatrixOrbProps = { status?: OrbState; state?: OrbState; level?: number; cells?: number; label: string; color?: string; className?: string; }
function MeasuredSkeleton(props: MeasuredSkeletonProps<T>) => import("react").JSX.Element
type MeasuredSkeletonDataProps<T> = Common & { data: T | null | undefined; sample?: T; children: (data: T) => ReactNode; }
type MeasuredSkeletonPlainProps = Common & { data?: never; sample?: ReactNode; children: ReactNode; }
type MeasuredSkeletonProps<T = unknown> = MeasuredSkeletonDataProps<T> | MeasuredSkeletonPlainProps
function measureText(text: string, font: string, letterSpacing?: number) => number
function Menubar(props: ComponentProps<typeof MenubarPrimitive.Root>) => import("react").JSX.Element
function MenubarContent(props: ComponentProps<typeof MenubarPrimitive.Content>) => import("react").JSX.Element
function MenubarItem(props: ComponentProps<typeof MenubarPrimitive.Item>) => import("react").JSX.Element
function MenubarMenu(props: ComponentProps<typeof MenubarPrimitive.Menu>) => import("react").JSX.Element
function MenubarSeparator(props: ComponentProps<typeof MenubarPrimitive.Separator>) => import("react").JSX.Element
function MenubarTrigger(props: ComponentProps<typeof MenubarPrimitive.Trigger>) => import("react").JSX.Element
function MenuCheckColumn(props: { children: ReactNode; }) => import("react").JSX.Element
const menuContainerClass: "k-pop k-mat-overlay k-text-body z-50 max-h-[min(var(--radix-popper-available-height),calc(100dvh-16px))] min-w-[180px] overflow-x-hidden overflow-y-auto p-1.5 leading-none text-(color:--k-content-body-foreground) outline-0"
function MenuItemHint(props: ComponentProps<'span'>) => import("react").JSX.Element
function MenuItemIcon(props: ComponentProps<'span'>) => import("react").JSX.Element
function MenuItemLabel(props: ComponentProps<'span'>) => import("react").JSX.Element
const menuRowClass: string
const menuSeparatorClass: "k-pop-sep -mx-1.5 my-1 h-px bg-(--k-overlay-borderColor)"
function MiniChart(props: MiniChartProps) => import("react").JSX.Element
type MiniChartProps = ChartStatusProps & { gaps?: SparklineProps['gaps']; symbol: string; name?: string; logoSrc?: string; badge?: string; price: number; unit?: string; digits?: number; formatPrice?: (price: number) => string; change: number; values: readonly (number | null | undefined)[]; times?: SparklineProps['times']; domain?: SparklineProps['domain']; sessions?: SparklineProps['sessions']; formatTime?: SparklineProps['formatTime']; baseline?: number; interactive?: boolean; look?: SparklineProps['look']; chartHeight?: number; live?: boolean; onSelect?: (event: MouseEvent<HTMLButtonElement>) => void; labels: { card: string; chart: string; }; className?: string; }
const MORPH_ICON_VARIANTS: readonly ["sidebar", "list", "grid", "compact", "menu", "search", "play", "check"]
function MorphIcon(props: { variant: MorphIconVariant; active?: boolean; size?: number; strokeWidth?: number; color?: string; duration?: number; label?: string; className?: string; }) => import("react").JSX.Element
type MorphIconVariant = (typeof MORPH_ICON_VARIANTS)[number]
function MorphSurface(props: MorphSurfaceProps) => import("react").JSX.Element
type MorphSurfaceProps = { pill: ReactNode; openLabel: string; children: ReactNode; open?: boolean; onOpenChange?: (open: boolean) => void; width?: number; height?: number; className?: string; }
function MorphToggle(props: Omit<ComponentProps<typeof SwitchRoot>, 'children' | 'onCheckedChange'> & { onCheckedChange?: (checked: boolean) => void; variant?: 'plain' | 'morph' | 'icon'; size?: keyof typeof SIZES | 'default'; icons?: { on: ReactNode; off: ReactNode; }; 'aria-label': string; }) => import("react").JSX.Element
function morphTokens(text: string, mode: TextMorphMode) => Token[]
const MOTION_LOADER_VARIANTS: readonly ["orbit", "comet", "radar", "wave-bars", "dot-ring", "breathing-glow", "square-snake", "morph-ring"]
function MotionLoader(props: MotionLoaderProps) => import("react").JSX.Element
type MotionLoaderProps = { label: string; variant?: MotionLoaderVariant; size?: number; speed?: number; color?: string; className?: string; }
type MotionLoaderVariant = (typeof MOTION_LOADER_VARIANTS)[number]
function MotionPreference(props: MotionPreferenceProps) => import("react").JSX.Element
type MotionPreferenceProps = { value?: MotionPreferenceValue; children?: ReactNode; }
type MotionPreferenceValue = 'full' | 'reduce' | 'system'
function MultiSelect(props: { values: readonly string[]; options: readonly (readonly [ string, string ])[]; onValuesChange: (values: string[]) => void; empty: string; label?: string; separator: string; width?: number; triggerClassName?: string; contentClassName?: string; }) => import("react").JSX.Element
function NavigationMenu(props: ComponentProps<typeof NavigationMenuPrimitive.Root>) => import("react").JSX.Element
function NavigationMenuContent(props: ComponentProps<typeof NavigationMenuPrimitive.Content>) => import("react").JSX.Element
function NavigationMenuItem(props: ComponentProps<typeof NavigationMenuPrimitive.Item>) => import("react").JSX.Element
function NavigationMenuLink(props: ComponentProps<typeof NavigationMenuPrimitive.Link>) => import("react").JSX.Element
function NavigationMenuList(props: ComponentProps<typeof NavigationMenuPrimitive.List>) => import("react").JSX.Element
function NavigationMenuTrigger(props: ComponentProps<typeof NavigationMenuPrimitive.Trigger>) => import("react").JSX.Element
const navigationMenuTriggerClass: string
function normalizeCombo(spec: string, platform: HotkeyPlatform) => string
function NotificationBell(props: NotificationBellProps) => import("react").JSX.Element
type NotificationBellProps = Omit<ComponentProps<'button'>, 'children' | 'aria-label'> & { count?: number; max?: number; variant?: 'count' | 'dot'; label: string; }
function NumberInput(props: NumberInputProps) => import("react").JSX.Element
type NumberInputProps = { value: number; onValueChange?: (value: number) => void; onValue?: (value: number) => void; unit?: string; min?: number; max?: number; step?: number; size?: 'sm' | 'md'; width?: number; label?: string; invalid?: boolean; disabled?: boolean; autoValue?: number; autoText?: string; expression?: boolean; caption?: string; }
function Orb(props: OrbProps) => import("react").JSX.Element
interface OrbProps { aberration?: number; balance?: number; blobScale?: number; chroma?: number; className?: string; colors?: string[]; contrast?: number; duration?: number; flow?: number; glow?: number; grain?: number; inner?: number; iridescence?: number; lightX?: number; lightY?: number; paused?: boolean; refraction?: number; rim?: number; shading?: number; shift?: number; size?: number | string; softness?: number; specular?: number; turbulence?: number; wobble?: number; }
type OrbState = 'idle' | 'listening' | 'thinking' | 'streaming' | 'done' | 'error'
function OtpField(props: Omit<ComponentProps<'input'>, 'value' | 'defaultValue' | 'onChange' | 'type' | 'maxLength' | 'pattern' | 'size'> & { length?: number; value?: string; defaultValue?: string; onValueChange?: (value: string) => void; onComplete?: (value: string) => void; mask?: boolean; groupSize?: number; pattern?: keyof typeof PATTERNS; invalid?: boolean; disabled?: boolean; autoFocus?: boolean; name?: string; 'aria-label': string; }) => import("react").JSX.Element
const PAGE_PRELOADER_VARIANTS: readonly ["curtain", "stairs", "pixel", "words"]
function PagePreloader(props: PagePreloaderProps) => import("react").JSX.Element | null
type PagePreloaderProps = { label: string; variant?: PagePreloaderVariant; active?: boolean; defaultActive?: boolean; duration?: number; columns?: number; words?: readonly string[]; background?: string; fullScreen?: boolean; onComplete?: () => void; className?: string; }
type PagePreloaderVariant = (typeof PAGE_PRELOADER_VARIANTS)[number]
function Pagination(props: PaginationProps) => import("react").JSX.Element
type PaginationLabels = { nav: string; previous: string; next: string; page: (page: number) => string; }
type PaginationProps = { page: number; totalPages: number; onPageChange: (page: number) => void; siblings?: number; labels: PaginationLabels; className?: string; }
type PaletteCommand = { id: string; label: string; group?: string; keywords?: readonly string[]; shortcut?: ReactNode; icon?: ReactNode; disabled?: boolean; onSelect: () => void; }
function Panel(props: PanelProps) => import("react").JSX.Element
type PanelProps = ComponentProps<'div'> & { variant?: 'primary' | 'secondary' | 'tertiary'; }
type ParallaxDirection = 'vertical' | 'horizontal' | 'both'
interface ParallaxLayer { blur?: number; content: ReactNode; depth: number; id: string; opacity?: number; }
function ParallaxLayers(props: ParallaxLayersProps) => import("react").JSX.Element
interface ParallaxLayersProps { className?: string; container?: RefObject<HTMLElement | null>; direction?: ParallaxDirection; layers: ParallaxLayer[]; pointerParallax?: boolean; range?: number; }
type ParsedSymbolList = { entries: SymbolListEntry[]; unknown: string[]; }
function parseSymbolList(text: string) => ParsedSymbolList
function partLabelFor(platform: HotkeyPlatform) => (part: string) => string
function PasswordInput(props: PasswordInputProps) => import("react").JSX.Element
type PasswordInputLabels = { toggle: string; }
type PasswordInputProps = Omit<ComponentProps<'input'>, 'type' | 'size'> & { labels?: PasswordInputLabels; toggleLabel?: string; defaultVisible?: boolean; onVisibleChange?: (visible: boolean) => void; size?: 'sm' | 'md' | 'default'; }
type PersistedStateOptions<T> = { version: number; storage?: StorageLike; validate?: (value: unknown) => value is T; }
function PerspectiveText3D(props: PerspectiveText3DProps) => import("react").JSX.Element
type PerspectiveText3DProps = { children?: string; className?: string; container?: RefObject<HTMLElement | null>; depth?: number; driver?: PerspectiveTextDriver; perspective?: number; rotateX?: number; rotateY?: number; split?: PerspectiveTextSplit; text?: string; }
type PerspectiveTextDriver = 'scroll' | 'pointer' | 'static'
type PerspectiveTextSplit = 'lines' | 'words'
function Pill(props: PillProps) => import("react").JSX.Element
type PillProps = Omit<ComponentProps<'button'>, 'children'> & { children: ReactNode; icon?: ReactNode; selected?: boolean; onDismiss?: () => void; dismissLabel?: string; size?: PillSize; }
type PillSize = 'sm' | 'md'
function PinnedList(props: PinnedListProps) => import("react").JSX.Element
type PinnedListItem = { id: string; title: string; meta?: string; icon?: ReactNode; pinned?: boolean; }
type PinnedListLabels = { list: string; pin: (title: string) => string; unpin: (title: string) => string; emptyPinned: string; }
type PinnedListProps = { items: readonly PinnedListItem[]; labels: PinnedListLabels; pinnedIds?: readonly string[]; onPinnedChange?: (ids: string[]) => void; maxPinned?: number; showDivider?: boolean; renderItem?: (item: PinnedListItem, pinned: boolean) => ReactNode; className?: string; }
const PixelBrushCanvas: (props: PixelBrushCanvasProps) => import("react").JSX.Element
type PixelBrushCanvasBrush = 'pencil' | 'eraser' | 'fill' | 'line' | 'rect'
interface PixelBrushCanvasHandle { clear: () => void; getPixels: () => Uint8Array; toDataURL: () => string; undo: () => void; }
interface PixelBrushCanvasLabels { anchor: (column: number, row: number) => string; brushes: Record<PixelBrushCanvasBrush, string>; canvas: string; cell: (column: number, row: number, colorIndex: number | null) => string; color: (index: number) => string; palette: string; tools: string; }
interface PixelBrushCanvasProps { brush?: PixelBrushCanvasBrush; className?: string; color?: number; grid?: boolean; height?: number; initial?: number[][]; labels: PixelBrushCanvasLabels; onBrushChange?: (brush: PixelBrushCanvasBrush) => void; onChange?: (pixels: Uint8Array) => void; onColorChange?: (color: number) => void; palette?: string[]; pixelSize?: number; ref?: Ref<PixelBrushCanvasHandle>; showTools?: boolean; width?: number; }
const PixelFlowField: (props: PixelFlowFieldProps) => import("react").JSX.Element
interface PixelFlowFieldProps { cellSize?: number; children?: ReactNode; className?: string; colors?: string[]; gap?: number; paused?: boolean; pointerRadius?: number; pointerStrength?: number; scatter?: number; shape?: PixelFlowFieldShape; speed?: number; src?: string; text: string; weight?: number; }
type PixelFlowFieldShape = 'square' | 'circle' | 'cross'
const plainPrice: (value: number) => string
function planDomain(steps: readonly PlanStep[], now: number) => [ number, number ]
function planShift(steps: readonly PlanStep[], now: number) => { planned: number; projected: number; shift: number; }
type PlanStep = { id: string; name: string; plannedStart: number; plannedEnd: number; actualStart?: number; actualEnd?: number | null; }
function PlanVsActual(props: PlanVsActualProps) => import("react").JSX.Element
type PlanVsActualLabels = { state: Record<StepState, string>; planned: string; projected: string; shift: (shift: number) => string; steps: string; durations: (planned: string, actual: string | null) => string; empty: string; }
type PlanVsActualProps = { steps: readonly PlanStep[]; now: number; title: ReactNode; formatTime: (time: number) => string; formatDuration: (duration: number) => string; labels: PlanVsActualLabels; className?: string; }
function Popover(props: ComponentProps<typeof PopoverPrimitive.Root> & { closeOnScroll?: boolean; }) => import("react").JSX.Element
function PopoverAnchor(props: ComponentProps<typeof PopoverPrimitive.Anchor>) => import("react").JSX.Element
function PopoverClose(props: ComponentProps<typeof PopoverPrimitive.Close>) => import("react").JSX.Element
function PopoverContent(props: ComponentProps<typeof PopoverPrimitive.Content> & { variant?: keyof typeof skin; }) => import("react").JSX.Element
function PopoverDescription(props: ComponentProps<'p'>) => import("react").JSX.Element
function PopoverHeader(props: ComponentProps<'div'>) => import("react").JSX.Element
function PopoverTitle(props: ComponentProps<'div'>) => import("react").JSX.Element
function PopoverTrigger(props: ComponentProps<typeof PopoverPrimitive.Trigger>) => import("react").JSX.Element
type PortfolioRunFormat = { amount: (value: number) => string; quantity: (value: number) => string; percent: (value: number) => string; }
function PortfolioRunGrid(props: PortfolioRunGridProps) => import("react").JSX.Element
type PortfolioRunGridProps = { rows: readonly PortfolioRunRow[]; summary: PortfolioRunSummary; format: PortfolioRunFormat; labels: PortfolioRunLabels; onPause?: (row: PortfolioRunRow) => void; onResume?: (row: PortfolioRunRow) => void; onClose?: (row: PortfolioRunRow) => void; className?: string; }
type PortfolioRunLabels = { grid: string; summary: string; equity: string; availableFunds: string; buyingPower: string; drawdown: string; columns: { symbol: string; position: string; unrealizedPnl: string; realizedPnl: string; riskAmount: string; equityContribution: string; status: string; actions: string; }; status: Readonly<Record<RunStatus, string>>; pause: string; resume: string; closePosition: string; actionLabel?: (action: 'pause' | 'resume' | 'close', symbol: string) => string; empty?: string; }
type PortfolioRunRow = { id: string; symbol: string; position: number; unrealizedPnl: number; realizedPnl: number; riskAmount: number; equityContribution: number; status: RunStatus; }
type PortfolioRunSummary = { equity: number | null; availableFunds: number | null; buyingPower: number | null; drawdown: number | null; }
function PowerOffSlide(props: PowerOffSlideProps) => import("react").JSX.Element
type PowerOffSlideProps = { label: string; onConfirm: () => void; busyLabel: string; icon: ReactNode; duration?: number; disabled?: boolean; className?: string; }
function preloaderExitMs(variant: PagePreloaderVariant, columns: number) => number
function PriceTag(props: PriceTagProps) => import("react").JSX.Element
type PriceTagProps = { name?: string; last?: number; changePct?: number; formatPrice?: FormatPrice; price?: string; change?: string; tone?: QuoteTone; label?: string; className?: string; }
function Progress(props: Omit<ComponentProps<typeof ProgressRoot>, 'value'> & { tone?: Severity | 'default' | null; value?: number | null; }) => import("react").JSX.Element
const ProgressiveBlur: (props: ProgressiveBlurProps) => import("react").JSX.Element
type ProgressiveBlurDirection = 'top' | 'bottom' | 'left' | 'right' | 'radial'
interface ProgressiveBlurProps { blur?: number; children?: ReactNode; className?: string; direction?: ProgressiveBlurDirection; fadeIn?: boolean; intensity?: number; layers?: number; }
function projectPlan(steps: readonly PlanStep[], now: number) => StepProjection[]
function pushRecent(recent: readonly string[], id: string, limit?: number) => string[]
function QuoteCard(props: QuoteCardProps) => import("react").JSX.Element
type QuoteCardLabels = { spark: string; }
type QuoteCardProps = { name?: string; symbol?: string; last?: number; change?: number | string; changePct?: number; formatPrice?: FormatPrice; tone?: QuoteTone; price?: string; percent?: string; spark?: readonly number[]; labels?: QuoteCardLabels; sparkLabel?: string; footer?: ReactNode; size?: 'md' | 'sm'; onSelect?: () => void; className?: string; }
type QuoteGroup = { id: string; label: string; rows: readonly (QuoteTableRow | LegacyQuoteRow)[]; }
type QuoteRow = { id: string; symbol: string; name?: string; last: number; change: number; changePct: number; }
function QuoteStrip(props: QuoteStripProps) => import("react").JSX.Element
type QuoteStripProps = { label: string; items: readonly (QuoteCardProps & { id: string; })[]; className?: string; }
function QuoteTable(props: QuoteTableProps) => import("react").JSX.Element
type QuoteTableLabels = { columns: { name: string; trend: string; price: string; change: string; volume?: string; }; empty: string; list: string; }
type QuoteTableProps = { groups: readonly QuoteGroup[]; labels?: QuoteTableLabels; columns?: QuoteTableLabels['columns']; empty?: string; label?: string; formatPrice?: FormatPrice; locale?: string; volumeUnit?: string; value?: string; defaultValue?: string; onValueChange?: (id: string) => void; onSelect?: (row: QuoteTableRow | LegacyQuoteRow) => void; onRow?: (row: QuoteTableRow | LegacyQuoteRow) => void; className?: string; }
type QuoteTableRow = Omit<WatchlistRow, 'flagged'> & { spark?: readonly number[]; sparkLabel?: string; volume?: number; }
type QuoteTone = Tone
const quoteTone: (change: number | null | undefined) => QuoteTone
function RadioGroup(props: Omit<ComponentProps<typeof RadioGroupRoot>, 'onValueChange' | 'value' | 'defaultValue'> & { value?: string; defaultValue?: string; onValueChange?: (value: string) => void; orientation?: 'horizontal' | 'vertical'; }) => import("react").JSX.Element
function RadioGroupItem(props: ComponentProps<typeof Radio>) => import("react").JSX.Element
function RangeBar(props: RangeBarProps) => import("react").JSX.Element
type RangeBarProps = { low: number | null; high: number | null; value: number | null; format?: (value: number) => string; label: string; lowLabel?: string; highLabel?: string; marker?: 'bar' | 'triangle'; title?: string; loading?: boolean; missing?: string; className?: string; }
function RangeHistogramSlider(props: RangeHistogramSliderProps) => import("react").JSX.Element
type RangeHistogramSliderLabels = { low: string; high: string; }
type RangeHistogramSliderProps = { counts: readonly number[]; min: number; max: number; step?: number; value?: readonly [ number, number ]; defaultValue?: readonly [ number, number ]; onValueChange?: (value: [ number, number ]) => void; formatValue?: (value: number) => string; labels: RangeHistogramSliderLabels; label: string; describe?: (range: readonly [ number, number ]) => ReactNode; className?: string; }
type RangePreset = 'today' | 'week' | 'month' | 'ytd'
function rangeShare(low: number | null, high: number | null, value: number | null) => number | null
function RansomNote(props: RansomNoteProps) => import("react").JSX.Element
type RansomNoteAnimate = 'none' | 'assemble' | 'jitter'
type RansomNoteProps = { animate?: RansomNoteAnimate; className?: string; fonts?: readonly string[]; intensity?: number; palette?: readonly string[]; rotation?: number; seed?: number; stagger?: number; text: string; }
function ransomScraps(text: string, seed: number, intensity: number, rotation: number, fonts: readonly string[], palette: readonly string[]) => Scrap[]
const ratingAngle: (score: number) => number
function RatingGauge(props: RatingGaugeProps) => import("react").JSX.Element
type RatingGaugeProps = { score: number | null; zones: readonly [ string, string, string, string, string ]; label: string; children?: ReactNode; emptyText?: string; loading?: boolean; className?: string; }
function ratingZone(score: number) => number
function readPersisted(key: string, props: PersistedStateOptions<T>) => T | undefined
function readRendering(target?: HTMLElement) => RenderingSettingsValue
type RecapAction = 'primary' | 'review'
function recapBuckets(events: readonly RecapEvent[], since: number, until: number, buckets?: number) => number[]
function recapCounts(events: readonly RecapEvent[]) => Record<RecapKind, number>
type RecapEvent = { id: string; time: number; kind: RecapKind; title: string; detail?: string; count?: string; action?: string | null; doneLabel?: string; }
type RecapKind = 'needs' | 'failed' | 'done'
function recapLanes(events: readonly RecapEvent[]) => Record<RecapKind, RecapEvent[]>
function recapOrder(events: readonly RecapEvent[]) => RecapEvent[]
const recentCommands: (recent: readonly string[], commands: readonly PaletteCommand[], limit?: number) => PaletteCommand[]
type RecommendationOption = { id: string; label: string; reason?: string; signal: 0 | 1 | 2 | 3; source?: string; }
const reducedMotionOf: (value: MotionPreferenceValue) => 'never' | 'always' | 'user'
function Reel(props: ReelProps) => import("react").JSX.Element
type ReelProps = HTMLAttributes<HTMLElement> & { gap?: SpaceStep; as?: LayoutTag; }
function RefreshControl(props: RefreshControlProps) => import("react").JSX.Element
type RefreshControlLabels = { interval: string; refresh: string; last: string; next: string; never?: string; }
type RefreshControlProps = { options: readonly RefreshOption[]; interval: number; onIntervalChange: (interval: number) => void; lastRefreshed: number | null; onRefresh: () => void; refreshing?: boolean; labels: RefreshControlLabels; formatTime?: (time: number) => string; pauseWhenHidden?: boolean; className?: string; }
type RefreshOption = { value: number; label: string; }
const renderDoc: (text: string, resolveLink: (href: string) => string | null, labels?: MarkdownLabels) => string
const RENDERING_LABELS_ZH: RenderingSettingsLabels
function RenderingSettings(props: RenderingSettingsProps) => import("react").JSX.Element
type RenderingSettingsLabels = { smoothing: string; smoothingHint: string; grayscale: string; system: string; pixelSnap: string; pixelSnapHint: string; weight: string; weightHint: string; scale: string; scaleHint: string; zero: string; zeroHint: string; cjk: string; cjkHint: string; on?: string; off?: string; reset: string; fonts: string; fontRoles: Record<FontRole, { title: string; hint: string; }>; followUi: string; kinds: { system: string; web: string; local: string; }; }
type RenderingSettingsProps = { value: RenderingSettingsValue; onValueChange?: (next: RenderingSettingsValue) => void; onChange?: (next: RenderingSettingsValue) => void; labels?: RenderingSettingsLabels; }
type RenderingSettingsValue = { smoothing: 'grayscale' | 'system'; pixelSnap: boolean; weightAdjust: number; textScale: number; slashedZero: boolean; cjkAdjust: boolean; fonts: FontChoice; }
const renderMarkdown: (text: string, slots?: number, labels?: MarkdownLabels) => string
function ReplayTransport(props: ReplayTransportProps) => import("react").JSX.Element
type ReplayTransportLabels = { group: string; play: string; pause: string; step: string; speed: string; progress: string; time: string; jumpTo: string; jump: string; invalidTime: string; skipTicks: string; skip: string; synced: (panels: number) => string; }
type ReplayTransportProps = { time: number; start: number; end: number; playing: boolean; speed: number; speeds: readonly number[]; onPlay: () => void; onPause: () => void; onStep: () => void; onSpeedChange: (speed: number) => void; onSeek: (time: number) => void; onSkipTicks: (ticks: number) => void; defaultSkipTicks?: number; syncedPanels?: number; formatTime?: (time: number) => string | null; parseTime?: (text: string) => number | null; formatSpeed?: (speed: number) => string; labels: ReplayTransportLabels; disabled?: boolean; className?: string; }
function resetTextMeasure() => void
function RichPopover(props: RichPopoverProps) => import("react").JSX.Element
type RichPopoverProps = { trigger: ReactNode; title: string; href?: string; hrefLabel?: string; icon?: ReactNode; description?: ReactNode; meta?: ReactNode; actionLabel?: string; actionIcon?: ReactNode; onAction?: () => void; side?: 'top' | 'bottom' | 'left' | 'right'; align?: 'start' | 'center' | 'end'; className?: string; }
function RollingText(props: { text: string; value: number; animate: boolean; ramp?: number; stagger?: number; boxed?: boolean; resize?: boolean; }) => import("react").JSX.Element
function rollSlots(text: string, from: string, rolling: boolean) => { char: string; out?: string; }[]
function rollStrip(char: string, out: string, direction: 'up' | 'down', ramp?: number) => { strip: string; steps: number; }
type RowAction = { key: string; label: string; icon?: ReactNode; shortcut?: string; disabled?: boolean; onSelect: () => void; }
function RowActionMenuItems(props: { items: readonly RowAction[]; }) => import("react").JSX.Element
function RowActions(props: RowActionsProps) => import("react").JSX.Element | null
type RowActionsProps = { items: readonly RowAction[]; label: string; max?: number; focusable?: boolean; role?: string; pointerOnly?: boolean; className?: string; }
function RowContextMenu(props: RowContextMenuProps) => import("react").JSX.Element
type RowContextMenuProps = { actionsFor?: (key: string) => readonly RowAction[]; label: string; keyAttribute?: string; children: ReactNode; }
function rowTone(row: Pick<QuoteRow, 'change' | 'changePct'>) => Tone
function RulerSlider(props: RulerSliderProps) => import("react").JSX.Element
type RulerSliderProps = { label: string; min?: number; max?: number; step?: number; majorEvery?: number; value?: number; defaultValue?: number; onValueChange?: (value: number) => void; format?: (value: number) => string; showIndicator?: boolean; className?: string; }
type RunMode = 'paper' | 'replay' | 'forward' | 'live'
function RunModeBadge(props: RunModeBadgeProps) => import("react").JSX.Element
type RunModeBadgeProps = { mode: RunMode; labels: Readonly<Record<RunMode, string>>; detail?: string; className?: string; }
function runningCounts(tasks: readonly RunningTask[]) => Record<RunningTaskState, number>
function RunningNow(props: RunningNowProps) => import("react").JSX.Element
type RunningNowLabels = { summary: (counts: Record<RunningTaskState, number>) => string; short: (counts: Record<RunningTaskState, number>) => string; list: string; state: Record<RunningTaskState, string>; steps: (done: number, total: number) => string; pause: (title: string) => string; resume: (title: string) => string; open: (title: string) => string; openAll: string; live: (counts: Record<RunningTaskState, number>) => string; }
type RunningNowProps = { tasks: readonly RunningTask[]; onPause?: (task: RunningTask) => void; onResume?: (task: RunningTask) => void; onOpen?: (task: RunningTask) => void; onOpenAll?: () => void; defaultOpen?: boolean; open?: boolean; onOpenChange?: (open: boolean) => void; align?: 'start' | 'end'; labels: RunningNowLabels; className?: string; }
type RunningTask = { id: string; title: string; step?: string; done: number; total: number; state: RunningTaskState; }
type RunningTaskState = 'running' | 'paused' | 'needs' | 'done'
type RunStatus = 'running' | 'paused' | 'noNewEntries' | 'disconnected'
function sampleField(pattern: DotPattern, lattice: DotLattice, t: number, input: FieldInput, run: PatternRuntime, out?: Float32Array<ArrayBuffer>) => Float32Array
type SavedView<T> = { id: string; name: string; value: T; }
function scrambleFrame(original: string, progress: number, settle: ScrambleSettle, glyphs?: string) => string
type ScrambleSettle = 'together' | 'left-to-right'
function ScrambleText(props: ScrambleTextProps) => import("react").JSX.Element
type ScrambleTextProps = { children: string; className?: string; duration?: number; glyphs?: string; settle?: ScrambleSettle; speed?: number; trigger?: ScrambleTrigger; }
type ScrambleTrigger = 'hover' | 'change'
function ScrollArea(props: ComponentProps<typeof ScrollAreaRoot> & { viewportClassName?: string; }) => import("react").JSX.Element
function ScrollBar(props: ComponentProps<typeof ScrollAreaScrollbar>) => import("react").JSX.Element
function ScrollImageReveal(props: ScrollImageRevealProps) => import("react").JSX.Element
type ScrollImageRevealDirection = 'left' | 'right' | 'up' | 'down'
type ScrollImageRevealMask = 'wipe' | 'curtain' | 'circle' | 'blinds' | 'scale'
interface ScrollImageRevealProps { alt: string; className?: string; container?: RefObject<HTMLElement | null>; direction?: ScrollImageRevealDirection; mask?: ScrollImageRevealMask; offset?: ScrollOffset; once?: boolean; parallax?: number; rounded?: string; src: string; }
type ScrollOffsetTuple = UseScrollOptions['offset']
function ScrollProgress(props: ScrollProgressProps) => import("react").JSX.Element
type ScrollProgressProps = { label: string; variant?: 'bar' | 'ring' | 'number' | 'segments'; container?: RefObject<HTMLElement | null>; position?: 'top' | 'bottom' | 'inline'; thickness?: number; color?: string; size?: number; segments?: number; showValue?: boolean; smooth?: boolean; className?: string; }
function ScrollRevealParagraph(props: ScrollRevealParagraphProps) => import("react").JSX.Element
type ScrollRevealParagraphProps = { className?: string; container?: RefObject<HTMLElement | null>; offset?: UseScrollOptions['offset']; paragraph: string; }
function Scrubber(props: ScrubberProps) => import("react").JSX.Element
type ScrubberProps = { label: string; value?: number; defaultValue?: number; onValueChange?: (value: number) => void; min?: number; max?: number; step?: number; ticks?: number; format?: (value: number) => string; className?: string; }
function scrubSnap(value: number, min: number, max: number, step: number) => number
function scrubValueAt(x: number, width: number, min: number, max: number, step: number) => number | null
function SdfBlobTransition(props: SdfBlobTransitionProps) => import("react").JSX.Element
type SdfBlobTransitionProps = Omit<ShaderTransitionStageProps, 'spec' | 'variantIndex'> & { variant?: SdfBlobVariant; }
type SdfBlobVariant = 'circle' | 'warped' | 'merge' | 'radial' | 'final'
function Select(props: ComponentProps<typeof SelectPrimitive.Root>) => import("react").JSX.Element
function SelectArrow() => import("react").JSX.Element
function SelectContent(props: ComponentProps<typeof SelectPrimitive.Content>) => import("react").JSX.Element
function SelectItem(props: ComponentProps<typeof SelectPrimitive.Item> & { leading?: ReactNode; }) => import("react").JSX.Element
const selectItemClass: "k-text-caption relative flex cursor-pointer items-center gap-1.5 rounded-[var(--radius-inner)] px-2 py-1.5 leading-[1.4] whitespace-nowrap text-(color:--k-content-secondary-foreground) outline-0 transition-[background-color] duration-[80ms] select-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40 data-[highlighted]:data-[state=unchecked]:bg-(--k-selectable-background-hover) data-[state=checked]:bg-(--k-selectable-background-selected) data-[state=checked]:font-semibold data-[state=checked]:text-(color:--k-content-primary-foreground)"
function SelectTrigger(props: ComponentProps<typeof SelectPrimitive.Trigger>) => import("react").JSX.Element
const selectTriggerVariants: (props?: Props<T>) => string
function SelectValue(props: ComponentProps<typeof SelectPrimitive.Value>) => import("react").JSX.Element
function Separator(props: ComponentProps<typeof SeparatorRoot>) => import("react").JSX.Element
function setFlagIn(map: FlagMap, id: string, flag: string | null) => FlagMap
type Severity = 'neutral' | 'ok' | 'warn' | 'danger'
type SeverityExt = Severity | 'off' | 'accent'
function ShaderReveal(props: ShaderRevealProps) => import("react").JSX.Element
type ShaderRevealProps = Omit<ShaderTransitionStageProps, 'spec' | 'variantIndex'> & { variant?: ShaderRevealVariant; }
type ShaderRevealVariant = 'noise' | 'zoom' | 'circle' | 'wipe' | 'luma' | 'planetary' | 'stripes' | 'push'
function Sheet(props: ComponentProps<typeof SheetPrimitive.Root>) => import("react").JSX.Element
function SheetBody(props: ComponentProps<'div'>) => import("react").JSX.Element
function SheetClose(props: ComponentProps<typeof SheetPrimitive.Close>) => import("react").JSX.Element
function SheetContent(props: ComponentProps<typeof SheetPrimitive.Content> & VariantProps<typeof sheetVariants> & { closeLabel?: string; }) => import("react").JSX.Element
function SheetDescription(props: ComponentProps<typeof SheetPrimitive.Description>) => import("react").JSX.Element
function SheetFooter(props: ComponentProps<'div'>) => import("react").JSX.Element
function SheetHeader(props: ComponentProps<'div'>) => import("react").JSX.Element
function SheetOverlay(props: ComponentProps<typeof SheetPrimitive.Overlay>) => import("react").JSX.Element
function SheetPortal(props: ComponentProps<typeof SheetPrimitive.Portal>) => import("react").JSX.Element
function SheetTitle(props: ComponentProps<typeof SheetPrimitive.Title>) => import("react").JSX.Element
function SheetTrigger(props: ComponentProps<typeof SheetPrimitive.Trigger>) => import("react").JSX.Element
const sheetVariants: (props?: Props<T>) => string
function ShineText(props: ShineTextProps) => import("react").JSX.Element
type ShineTextProps = { baseColor?: string; children: string; className?: string; duration?: number; repeatDelay?: number; shineColor?: string; }
function ShortcutRecorder(props: ShortcutRecorderProps) => import("react").JSX.Element
type ShortcutRecorderLabels = { empty: string; recording: string; clear: string; conflict: (action: string) => string; needModifier: string; }
type ShortcutRecorderProps = { value: string | null; onValueChange?: (next: string | null) => void; onValue?: (next: string | null) => void; label: string; labels: ShortcutRecorderLabels; conflicts?: Readonly<Record<string, string>>; partLabel?: (part: string) => string; requireModifier?: boolean; disabled?: boolean; className?: string; }
function ShortcutSheet(props: ShortcutSheetProps) => import("react").JSX.Element
type ShortcutSheetLabels = { search: string; searchPlaceholder?: string; empty: string; or: string; conflict: (others: string) => string; scope?: (scope: string) => string; recorder?: ShortcutRecorderLabels; }
type ShortcutSheetProps = { labels: ShortcutSheetLabels; scopeOrder?: readonly string[]; defaultOpenScopes?: readonly string[]; registry?: HotkeyRegistry; onComboChange?: (id: string, combo: string | null) => void; className?: string; }
function Sidebar(props: SidebarProps) => import("react").JSX.Element
type SidebarProps = HTMLAttributes<HTMLElement> & { side?: 'start' | 'end'; sideWidth?: SpaceStep | number; contentMin?: number; gap?: SpaceStep; as?: LayoutTag; }
function SideNav(props: SideNavProps) => import("react").JSX.Element
type SideNavGroup = { id: string; title: string; icon?: ReactNode; items: readonly SideNavItem[]; }
type SideNavItem = { id: string; label: ReactNode; href: string; icon?: ReactNode; keywords?: string; title?: string; }
type SideNavLabels = { search?: string; empty?: string; }
type SideNavProps = { groups: readonly SideNavGroup[]; current?: string; header?: ReactNode; footer?: ReactNode; labels?: SideNavLabels; searchLabel?: string; emptyLabel?: string; searchHotkey?: string | null; 'aria-label'?: string; }
function Skeleton(props: { label: string; lines: number; rows?: boolean; }) => import("react").JSX.Element
function Slider(props: Omit<ComponentProps<typeof SliderPrimitive.Root>, 'value' | 'defaultValue' | 'orientation'> & { value: readonly number[]; thumbLabels?: readonly string[]; }) => import("react").JSX.Element
function SmartRecommendation(props: SmartRecommendationProps) => import("react").JSX.Element | null
type SmartRecommendationLabels = { signal: (signal: 0 | 1 | 2 | 3) => string; recommended: string; alternatives: string; accept: string; undo: string; accepted: (label: string) => string; }
type SmartRecommendationProps = { options: readonly RecommendationOption[]; onAccept?: (option: RecommendationOption) => void; onUndo?: (option: RecommendationOption) => void; defaultOpen?: boolean; title: ReactNode; labels: SmartRecommendationLabels; className?: string; }
function snapSplitRatio(ratio: number, span: number, thresholdPx: number, points?: readonly number[]) => number
type SpaceStep = (typeof SPACE_STEPS)[number]
type SparkAxis = { price?: boolean | number; time?: boolean | number; formatPrice?: (value: number) => string; formatTick?: (time: number) => string; }
function Sparkline(props: SparklineProps) => import("react").JSX.Element
type SparklineProps = ChartStatusProps & { gaps?: GapMode; values: readonly SparkValue[]; label: string; tone?: QuoteTone; variant?: SparklineVariant; baseline?: number; showLast?: boolean; lastLabel?: string; showExtremes?: boolean; extremeLabels?: readonly [ string, string ]; interactive?: boolean; format?: (value: number, index: number) => string; times?: readonly string[] | readonly number[]; domain?: readonly [ start: number, end: number ]; sessions?: readonly (readonly [ start: number, end: number ])[]; formatTime?: (time: number) => { date: string; time: string; }; axis?: SparkAxis; lastTag?: boolean; onHover?: (index: number | null) => void; volumes?: readonly SparkValue[]; volumeTone?: 'neutral' | 'updown'; curve?: SparkCurve; width?: number; height?: number; className?: string; emptyClassName?: string; look?: SparklineLook; signal?: string; projection?: boolean; projectionMode?: 'kde' | 'histogram'; annotation?: { index: number; text: string; }; meta?: { id?: string; source?: string; }; reticle?: boolean; glyphs?: 'blocks' | 'braille'; font?: 'mono' | 'dot'; rows?: number; }
type SparklineVariant = 'area' | 'line' | 'baseline' | 'bars' | 'winloss'
function sparkPoints(values: readonly number[], width?: number, height?: number, extent?: readonly [ number, number ]) => string
const sparkTone: (values: readonly number[]) => QuoteTone
function SplitButton(props: SplitButtonProps) => import("react").JSX.Element
type SplitButtonAction = { key: string; label: string; onSelect: () => void; icon?: ReactNode; shortcut?: string; disabled?: boolean; danger?: boolean; }
type SplitButtonLabels = { menu: string; }
type SplitButtonProps = { children: ReactNode; onClick: () => void; actions: readonly SplitButtonAction[]; labels: SplitButtonLabels; variant?: 'default' | 'primary' | 'danger'; size?: 'sm' | 'md'; disabled?: boolean; className?: string; }
function splitDepthSegments(content: string, split: PerspectiveTextSplit) => string[]
function splitKeyRatio(key: string, options: { axis: 'row' | 'column'; ratio: number; span: number; shift: boolean; stepPx: number; fastStepPx: number; defaultRatio: number; }) => number | null
function Splitter(props: SplitterProps) => import("react").JSX.Element
type SplitterProps = { axis: 'row' | 'column'; ratio: number; defaultRatio?: number; minFirst?: number; minSecond?: number; snapPoints?: readonly number[]; snapThresholdPx?: number; keyStepPx?: number; fastStepPx?: number; onPreview?: (ratio: number) => void; onChange: (ratio: number) => void; onDraggingChange?: (dragging: boolean) => void; label: string; valueText?: (ratio: number) => string; className?: string; gripClassName?: string; style?: CSSProperties; }
function Squircle(props: SquircleProps) => import("react").JSX.Element
function squirclePath(width: number, height: number, radius?: number, smoothing?: number) => string
type SquircleProps = { as?: ElementType; children?: ReactNode; radius?: number; smoothing?: number; border?: boolean; className?: string; style?: CSSProperties; }
function Stack(props: StackProps) => import("react").JSX.Element
type StackProps = HTMLAttributes<HTMLElement> & { gap?: SpaceStep; as?: LayoutTag; }
function StatusIcon(props: { tone?: StatusIconTone; status?: StatusIconStatus; label: string; className?: string; }) => import("react").JSX.Element
type StatusIconStatus = 'success' | 'error' | 'warning' | 'info' | 'pending'
type StatusIconTone = Severity | 'info' | 'pending'
function StepPlayer(props: StepPlayerProps) => import("react").JSX.Element
type StepPlayerLabels = { play: string; pause: string; replay: string; group: (index: number, count: number) => string; step: (index: number, count: number) => string; }
type StepPlayerProps = { steps?: number | readonly StepPlayerStep[]; value?: number; defaultValue?: number; onValueChange?: (index: number) => void; playing?: boolean; defaultPlaying?: boolean; onPlayingChange?: (playing: boolean) => void; duration?: number; loop?: boolean; onComplete?: () => void; size?: StepPlayerSize | number; seekable?: boolean; labels: StepPlayerLabels; className?: string; }
type StepPlayerSize = 'sm' | 'md'
type StepPlayerStep = { duration?: number; label?: string; }
type StepProjection = { step: PlanStep; state: StepState; start: number; end: number; overrun: number; }
type StepState = 'pending' | 'running' | 'late' | 'done' | 'overrun'
type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>
function SvgClipMask(props: SvgClipMaskProps) => import("react").JSX.Element
type SvgClipMaskAnimate = 'none' | 'morph' | 'scroll' | 'hover'
interface SvgClipMaskProps { animate?: SvgClipMaskAnimate; children: ReactNode; className?: string; container?: RefObject<HTMLElement | null>; duration?: number; morphPaths?: string[]; path?: string; shape?: SvgClipMaskShape; }
type SvgClipMaskShape = 'blob' | 'arch' | 'diamond' | 'wave' | 'custom'
function SvgDrawOnScroll(props: SvgDrawOnScrollProps) => import("react").JSX.Element
interface SvgDrawOnScrollProps { className?: string; container?: RefObject<HTMLElement | null>; marker?: ReactNode; offset?: ScrollOffset; once?: boolean; path?: string; paths?: string[]; stroke?: string; strokeWidth?: number; viewBox?: string; }
function Switch(props: ComponentProps<typeof SwitchRoot>) => import("react").JSX.Element
function SwitchboardCard(props: SwitchboardCardProps) => import("react").JSX.Element
type SwitchboardCardProps = { title: string; subtitle?: ReactNode; columns?: number; rows?: number; lit?: readonly number[] | readonly (readonly number[])[]; random?: boolean; seed?: number; paused?: boolean; onClick?: () => void; className?: string; }
type SwitchboardLight = 'off' | 'medium' | 'high'
function Switcher(props: SwitcherProps) => import("react").JSX.Element
type SwitcherProps = HTMLAttributes<HTMLElement> & { threshold?: number; gap?: SpaceStep; as?: LayoutTag; }
type SymbolListEntry = { kind: 'symbol'; exchange: string; symbol: string; } | { kind: 'section'; name: string; }
function SymbolMark(props: SymbolMarkProps) => import("react").JSX.Element
function symbolMarkLetters(code: string, name?: string) => string
type SymbolMarkProps = { symbol?: string; code?: string; name?: string; src?: string; venue?: string; assetClass?: AssetClass; size?: 'sm' | 'md' | number; className?: string; }
function symbolMenu(input: SymbolMenuInput) => RowAction[]
type SymbolMenuInput = { openChart?: SymbolSlot; addToWatchlist?: SymbolSlot; newAlert?: SymbolSlot; copyCode?: SymbolSlot; extra?: readonly RowAction[]; }
function SystemStatus(props: SystemStatusProps) => import("react").JSX.Element
type SystemStatusProps = Omit<ComponentProps<'div'>, 'title'> & { tone?: SystemStatusTone; title?: ReactNode; actions?: ReactNode; icon?: ReactNode; onDismiss?: () => void; dismissLabel?: string; }
type SystemStatusTone = Severity | 'info'
function Tabs(props: Omit<ComponentProps<typeof TabsRoot>, 'activation' | 'value' | 'defaultValue' | 'onValueChange'> & { bare?: boolean; value?: string; defaultValue?: string; onValueChange?: (value: string) => void; activationMode?: 'automatic' | 'manual'; } & SlotOverride) => import("react").JSX.Element
function TabsContent(props: ComponentProps<typeof TabsPanel> & { forceMount?: true; }) => import("react").JSX.Element
function TabsList(props: Omit<ComponentProps<typeof TabsListRoot>, 'children'> & VariantProps<typeof tabsListVariants> & SlotOverride & { children?: ReactNode; }) => import("react").JSX.Element
const tabsListVariants: (props?: Props<T>) => string
function TabsTrigger(props: ComponentProps<typeof TabsTab> & SlotOverride & { bare?: boolean; }) => import("react").JSX.Element
function Tag(props: TagProps) => import("react").JSX.Element
function TagCombobox(props: TagComboboxProps) => import("react").JSX.Element
type TagComboboxLabels = { remove: (label: string) => string; empty: string; list?: string; toggle?: string; added?: (label: string) => string; removed?: (label: string) => string; picked?: (label: string) => string; }
type TagComboboxOption = { id: string; label: string; description?: string; prefix?: ReactNode; keywords?: readonly string[]; }
type TagComboboxProps = { label: string; options: readonly TagComboboxOption[]; value?: readonly string[]; defaultValue?: readonly string[]; onValueChange?: (value: string[]) => void; placeholder?: string; labels: TagComboboxLabels; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void; disabled?: boolean; id?: string; className?: string; contentClassName?: string; ref?: Ref<HTMLInputElement>; }
function TagInput(props: TagInputProps) => import("react").JSX.Element
type TagInputLabels = { remove: (tag: string) => string; duplicate: (tag: string) => string; added?: (tags: string[]) => string; removed?: (tag: string) => string; picked?: (tag: string) => string; full?: string; }
type TagInputProps = { label: string; value?: readonly string[]; defaultValue?: readonly string[]; onValueChange?: (value: string[]) => void; placeholder?: string; normalize?: TagCommitOptions['normalize']; validate?: TagCommitOptions['validate']; max?: number; size?: 'sm' | 'md'; disabled?: boolean; id?: string; labels: TagInputLabels; className?: string; }
type TagProps = ComponentProps<'span'> & { tone?: Severity; size?: TagSize; outlined?: boolean; }
type TagSize = 'sm' | 'md'
type Task = { id: string; label: string; done?: boolean; }
function TaskList(props: TaskListProps) => import("react").JSX.Element
type TaskListLabels = { completed: (label: string) => string; reopened: (label: string) => string; }
type TaskListProps = { value?: readonly Task[]; defaultValue?: readonly Task[]; onValueChange?: (tasks: Task[]) => void; tasks?: readonly Task[]; defaultTasks?: readonly Task[]; onTasksChange?: (tasks: Task[]) => void; labels: TaskListLabels; label?: string; className?: string; }
type TerminalLine = { id: string; text: string; type: TerminalLineType; delay?: number; }
type TerminalLineType = 'command' | 'output' | 'error' | 'success' | 'comment'
const TEXT_REVEAL_EASES: { readonly out: readonly [0.22, 1, 0.36, 1]; readonly steep: readonly [0.18, 1, 0.32, 1]; readonly tv: readonly [0.2, 0.8, 0.2, 1]; readonly calm: readonly [0.16, 1, 0.3, 1]; readonly soft: readonly [0.32, 0.72, 0, 1]; readonly overshoot: readonly [0.34, 1.56, 0.64, 1]; }
const TEXT_REVEAL_PRESETS: { readonly 'blur-out-up': { readonly by: "word"; readonly from: "bottom"; readonly distance: 10; readonly blur: 6; readonly stagger: 28; readonly duration: 560; }; readonly 'bottom-up-letters': { readonly by: "char"; readonly from: "bottom"; readonly distance: 46; readonly stagger: 88; readonly duration: 400; readonly ease: readonly [0.18, 1, 0.32, 1]; }; readonly 'top-down-letters': { readonly by: "char"; readonly from: "top"; readonly distance: 46; readonly stagger: 88; readonly duration: 400; readonly ease: readonly [0.18, 1, 0.32, 1]; }; readonly 'per-character-rise': { readonly by: "char"; readonly from: "bottom"; readonly distance: 32; readonly stagger: 24; readonly duration: 700; readonly ease: readonly [0.2, 0.8, 0.2, 1]; }; readonly 'soft-blur-in': { readonly by: "char"; readonly from: "bottom"; readonly distance: 16; readonly blur: 12; readonly stagger: 25; readonly duration: 900; }; readonly 'per-word-crossfade': { readonly by: "word"; readonly from: "bottom"; readonly distance: 8; readonly stagger: 70; readonly duration: 700; readonly ease: readonly [0.16, 1, 0.3, 1]; }; readonly 'depth-parallax-words': { readonly by: "word"; readonly from: "bottom"; readonly distance: 18; readonly blur: 3; readonly scale: 0.92; readonly stagger: 70; readonly duration: 700; }; readonly 'spring-scale-in': { readonly by: "word"; readonly from: "none"; readonly scale: 0.7; readonly stagger: 95; readonly duration: 360; readonly ease: readonly [0.34, 1.56, 0.64, 1]; }; readonly 'stagger-from-center': { readonly by: "char"; readonly from: "bottom"; readonly distance: 12; readonly blur: 3; readonly order: "center"; readonly stagger: 22; readonly duration: 620; }; readonly 'stagger-from-edges': { readonly by: "char"; readonly from: "bottom"; readonly distance: 12; readonly blur: 3; readonly order: "edges"; readonly stagger: 22; readonly duration: 620; }; readonly 'reveal-text': { readonly by: "all"; readonly from: "bottom"; readonly distance: 24; readonly duration: 250; }; readonly 'micro-scale-fade': { readonly by: "all"; readonly from: "none"; readonly scale: 0.96; readonly duration: 600; readonly ease: readonly [0.32, 0.72, 0, 1]; }; readonly 'scale-down-fade': { readonly by: "all"; readonly from: "bottom"; readonly distance: 8; readonly scale: 1.04; readonly duration: 520; }; readonly 'focus-blur-resolve': { readonly by: "all"; readonly from: "bottom"; readonly distance: 14; readonly blur: 14; readonly scale: 1.01; readonly duration: 760; }; readonly 'shimmer-sweep': { readonly by: "all"; readonly from: "left"; readonly distance: 22; readonly blur: 8; readonly duration: 850; }; readonly 'line-by-line-slide': { readonly by: "line"; readonly from: "left"; readonly distance: 48; readonly stagger: 120; readonly duration: 900; }; readonly 'mask-reveal-up': { readonly by: "line"; readonly from: "bottom"; readonly distance: 30; readonly blur: 6; readonly mask: true; readonly stagger: 90; readonly duration: 760; }; }
function Textarea(props: Omit<ComponentProps<'textarea'>, 'size'> & { size?: InputSize | 'default'; }) => import("react").JSX.Element
function textHeight(text: string, font: string, maxWidth: number, lineHeight: number) => number
function TextMorph(props: TextMorphProps) => import("react").JSX.Element
type TextMorphAlign = 'start' | 'center' | 'end'
type TextMorphMode = 'characters' | 'words'
type TextMorphProps = { align?: TextMorphAlign; as?: TextMorphTag; className?: string; duration?: number; mode?: TextMorphMode; stagger?: number; text: string; }
type TextMorphTag = 'span' | 'div' | 'p' | 'h1' | 'h2' | 'h3' | 'h4'
function TextReveal(props: TextRevealProps) => import("react").JSX.Element
type TextRevealBy = 'all' | 'line' | 'word' | 'char'
type TextRevealEase = readonly [ number, number, number, number ]
type TextRevealFrom = 'bottom' | 'top' | 'left' | 'right' | 'none'
type TextRevealOrder = StaggerOrder
type TextRevealPreset = keyof typeof TEXT_REVEAL_PRESETS
type TextRevealProps = { children?: string; className?: string; delay?: number; distance?: number; duration?: number; ease?: TextRevealEase; from?: TextRevealFrom; lines?: readonly string[]; mask?: boolean; blur?: number; order?: TextRevealOrder; preset?: TextRevealPreset; replayKey?: string | number; scale?: number; stagger?: number; by?: TextRevealBy; triggerOnView?: boolean; }
function TextSwap(props: TextSwapProps) => import("react").JSX.Element
type TextSwapProps = { className?: string; index?: number; interval?: number; onIndexChange?: (index: number) => void; phrases: readonly string[]; variant?: TextSwapVariant; }
type TextSwapVariant = 'fade-through' | 'axis-x' | 'axis-z' | 'word-cut' | 'slide-right'
type ThemeOption = { value: string; label: string; colors: ThemePalette; }
type ThemePalette = { rail: string; panel: string; line: string; strong: string; muted: string; tile: string; }
function ThemeSelector(props: ThemeSelectorProps) => import("react").JSX.Element
type ThemeSelectorProps = { themes: readonly ThemeOption[]; value?: string | null; defaultValue?: string; onValueChange?: (value: string) => void; onChange?: (value: string) => void; label: string; showLabels?: boolean; disabled?: boolean; className?: string; }
type TickerItem = QuoteRow & { logo?: string; currency?: string; series?: readonly number[]; }
function TickerTape(props: TickerTapeProps) => import("react").JSX.Element
type TickerTapeLabels = { region: string; pause: string; resume: string; trend?: (item: TickerItem) => string; }
type TickerTapeProps = { items: readonly TickerItem[]; labels: TickerTapeLabels; formatPrice?: FormatPrice | ((value: number, item: TickerItem) => string); layout?: 'stacked' | 'inline'; mode?: 'scroll' | 'static'; speed?: number; paused?: boolean; onPausedChange?: (paused: boolean) => void; onSelect?: (item: TickerItem) => void; className?: string; }
function TiltCard(props: TiltCardProps) => import("react").JSX.Element
type TiltCardProps = { children: ReactNode; glare?: boolean; glareOpacity?: number; maxTilt?: number; parallax?: boolean; perspective?: number; scale?: number; className?: string; }
function TimeMachineStack(props: TimeMachineStackProps) => import("react").JSX.Element
type TimeMachineStackItem = { id: string; content: ReactNode; }
type TimeMachineStackProps = { items: readonly TimeMachineStackItem[]; label: string; status: (index: number, total: number) => string; index?: number; onIndexChange?: (index: number) => void; depth?: number; offsetY?: number; scaleStep?: number; visibleCount?: number; perspective?: number; className?: string; }
const TOAST_EXIT_MS: 333
function Toast(props: ComponentProps<'div'> & { tone?: Severity; phase?: ToastPhase; }) => import("react").JSX.Element
function ToastAction(props: ComponentProps<typeof Button>) => import("react").JSX.Element
function ToastClear(props: ComponentProps<'button'>) => import("react").JSX.Element
function ToastClose(props: Omit<ComponentProps<typeof Button>, 'aria-label'> & { label: string; }) => import("react").JSX.Element
function ToastContent(props: ComponentProps<'div'>) => import("react").JSX.Element
function ToastCountdown(props: Omit<ComponentProps<'svg'>, 'children'> & { remaining: number; }) => import("react").JSX.Element
function ToastDescription(props: ComponentProps<'p'>) => import("react").JSX.Element
function ToastIcon(props: ComponentProps<'span'>) => import("react").JSX.Element
type ToastPhase = 'entering' | 'open' | 'closing'
type ToastPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
function ToastText(props: ComponentProps<'div'>) => import("react").JSX.Element
function ToastTitle(props: ComponentProps<'p'>) => import("react").JSX.Element
function ToastViewport(props: ComponentProps<'div'> & { position?: ToastPosition; }) => import("react").JSX.Element
function Toggle(props: ComponentProps<typeof ToggleRoot> & { size?: ButtonSize | 'default'; }) => import("react").JSX.Element
function ToggleGroup(props: Omit<ComponentProps<typeof ToggleGroupPrimitive.Root>, 'type' | 'value' | 'defaultValue' | 'onValueChange'> & { size?: ToggleGroupSize; variant?: 'default' | 'sm'; fullWidth?: boolean; split?: boolean; pillClassName?: string; textClassName?: string; value: string | null; onValueChange: (value: string) => void; }) => import("react").JSX.Element
function ToggleGroupItem(props: Omit<ComponentProps<typeof ToggleGroupPrimitive.Item>, 'value'> & { value: string; tone?: 'up' | 'down'; }) => import("react").JSX.Element
type ToggleGroupSize = 'sm' | 'md'
const toggleGroupVariants: (props?: Props<T>) => string
const toggleItemVariants: (props?: Props<T>) => string
function Tooltip(props: ComponentProps<typeof TooltipPrimitive.Root>) => import("react").JSX.Element
function TooltipContent(props: ComponentProps<typeof TooltipPrimitive.Content>) => import("react").JSX.Element
const tooltipContentClass: string
function TooltipProvider(props: ComponentProps<typeof TooltipPrimitive.Provider>) => import("react").JSX.Element
function TooltipTrigger(props: ComponentProps<typeof TooltipPrimitive.Trigger>) => import("react").JSX.Element
const TREEMAP_H: 600
const TREEMAP_W: 1000
function Treemap(props: TreemapProps<T>) => import("react").JSX.Element
type TreemapBlock<T> = { name: string; x0: number; y0: number; x1: number; y1: number; cells: TreemapCell<T>[]; }
type TreemapCell<T> = { data: T; x0: number; y0: number; x1: number; y1: number; }
type TreemapClasses = Partial<Record<'root' | 'bar' | 'plot' | 'group' | 'head' | 'cell' | 'name' | 'value' | 'legend', string>>
type TreemapItem<T> = { data: T; size: number; group: string; }
type TreemapLayoutOptions = { width?: number; height?: number; head?: number; }
type TreemapProps<T> = ChartStatusProps & { blocks: readonly TreemapBlock<T>[]; heads?: boolean; describe: (data: T) => { name: string; text: string; change: number | null; }; limit?: number; legendText: (step: number) => string; toolbar?: ReactNode; cellKey?: (data: T) => string; onGroup?: (name: string) => void; onSelect?: (data: T) => void; onItem?: (data: T) => void; classes?: TreemapClasses; }
type TreeNode = { id: string; label: string; icon?: ReactNode; count?: number; disabled?: boolean; children?: readonly TreeNode[]; }
function TreeView(props: TreeViewProps) => import("react").JSX.Element
type TreeViewProps = { items: readonly TreeNode[]; label: string; selectionMode?: 'none' | 'single' | 'multiple'; value?: readonly string[]; defaultValue?: readonly string[]; onValueChange?: (value: string[]) => void; selectedKeys?: readonly string[]; defaultSelectedKeys?: readonly string[]; onSelectionChange?: (keys: string[]) => void; expandedKeys?: readonly string[]; defaultExpandedKeys?: readonly string[]; onExpandedChange?: (keys: string[]) => void; onAction?: (id: string) => void; className?: string; }
function truncateText(text: string, font: string, maxWidth: number, ellipsis?: string) => string
function typeToSearchKey(event: Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'metaKey' | 'altKey' | 'isComposing' | 'defaultPrevented' | 'target' | 'repeat'>) => string | null
type TypeToSearchOptions = { onOpen: (initial: string) => void; enabled?: boolean; accept?: (key: string, event: KeyboardEvent) => boolean; }
function TypewriterText(props: TypewriterTextProps) => import("react").JSX.Element
type TypewriterTextProps = { caret?: boolean; children: string; className?: string; loop?: boolean; onComplete?: () => void; speed?: number; }
function undoBack(state: UndoState<T>) => UndoState<T>
type UndoEntry<T> = { value: T; kind?: string; at: number; sealed?: boolean; }
function undoForward(state: UndoState<T>) => UndoState<T>
function undoHotkeyBindings(stack: Pick<UndoStack<unknown>, 'undo' | 'redo'>, props: UndoHotkeysOptions, platform: HotkeyPlatform) => HotkeyBinding[]
type UndoHotkeysOptions = { labels: { undo: string; redo: string; }; scope?: string; enabled?: boolean; id?: string; }
const undoInit: (value: T, at?: number) => UndoState<T>
function undoKeyOf(event: Pick<KeyboardEvent, 'key' | 'code' | 'ctrlKey' | 'metaKey' | 'shiftKey' | 'altKey'>, isMac: boolean) => 'undo' | 'redo' | null
function undoPush(state: UndoState<T>, value: T, props?: UndoPushOptions, props?: Pick<UndoStackOptions, 'limit' | 'mergeMs'>) => UndoState<T>
type UndoPushOptions = { kind?: string; at?: number; }
type UndoStack<T> = { value: T; push: (value: T, options?: UndoPushOptions) => void; undo: () => void; redo: () => void; canUndo: boolean; canRedo: boolean; undoCount: number; redoCount: number; undoKind: string | undefined; redoKind: string | undefined; reset: (value: T) => void; }
type UndoStackOptions = { limit?: number; mergeMs?: number; hotkeys?: boolean | RefObject<HTMLElement | null>; }
type UndoState<T> = { past: readonly UndoEntry<T>[]; present: UndoEntry<T>; future: readonly UndoEntry<T>[]; }
function UnitValue(props: { children: ReactNode; unit?: string; className?: string; }) => string | number | bigint | boolean | import("react").JSX.Element | Iterable<ReactNode> | Promise<string | number | bigint | boolean | import("react").ReactPortal | import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined
function UptimeBars(props: UptimeBarsProps) => import("react").JSX.Element
type UptimeBarsProps = ChartViewProps & ChartStatusProps & { cells: readonly UptimeCell[]; label: string; idle?: ReactNode; statusLabels?: Readonly<Record<UptimeStatus, string>>; availability?: ChartValueText; range?: readonly [ string, string ]; onSelect?: (cell: UptimeCell) => void; className?: string; }
type UptimeCell = { id: string; status: UptimeStatus; label: string; }
function uptimeShare(cells: readonly UptimeCell[]) => number | null
type UptimeStatus = 'up' | 'degraded' | 'down' | 'none'
function useAutoRefresh(props: UseAutoRefreshOptions) => number | null
type UseAutoRefreshOptions = { interval: number; lastRefreshed: number | null; onRefresh: () => void; refreshing?: boolean; pauseWhenHidden?: boolean; }
const useAvatarSize: () => AvatarSize
function useCopyFeedback(props?: { duration?: number; }) => { toast: CopyToastItem | null; report: (result: CopyResult | Promise<CopyResult>) => Promise<CopyResult>; dismiss: () => void; pause: () => void; resume: () => void; }
function useEmphasis() => Emphasis
function useEnterMarks(ids: readonly string[]) => ReadonlySet<string>
function useFieldControl() => {}
function useFlags(props: UseFlagsOptions) => Flags
type UseFlagsOptions = { flags: readonly FlagDef[]; value?: FlagMap; defaultValue?: FlagMap; onValueChange?: (next: FlagMap) => void; filter?: string | null; defaultFilter?: string | null; onFilterChange?: (next: string | null) => void; }
function useFlipList(containerRef: RefObject<HTMLElement | null>, ids: readonly string[]) => void
function useHotkeyEntries(registry?: HotkeyRegistry) => { entries: readonly HotkeyEntry[]; conflicts: readonly HotkeyConflict[]; platform: HotkeyPlatform; }
const useHotkeyRegistry: () => HotkeyRegistry
function useHotkeys(bindings: readonly HotkeyBinding[]) => void
function useHoverIntent(openDelay?: number, closeDelay?: number) => { active: boolean; set: (next: boolean, delay: number) => void; hover: { onPointerEnter: (event: { pointerType: string; }) => void; onPointerLeave: (event: { pointerType: string; }) => void; }; }
function useHoverOpen(props: { openDelay: number; closeDelay: number; }) => { open: boolean; onOpenChange: (next: boolean) => void; byHover: import("react").RefObject<boolean>; onCloseAutoFocus: (event: Event) => void; hover: { onPointerEnter: (event: PointerEvent) => void; onPointerLeave: (event: PointerEvent) => void; }; }
function useLinkGroup(group: string | null, props?: { fields?: readonly LinkField[]; initial?: LinkGroupState; }) => [ LinkGroupState, (patch: Partial<LinkGroupState>) => void ]
const useLinkHub: () => LinkHub
function useMenuParts() => typeof dropdown | typeof context
function useMotionReduced() => boolean
function usePersistedState(key: string, initial: T, options: PersistedStateOptions<T>) => readonly [ T, (next: T | ((previous: T) => T)) => void, () => void ]
function useSavedViews(props: UseSavedViewsOptions) => { views: SavedView<T>[]; defaultView: SavedView<T> | undefined; defaultId: string | null; recent: SavedView<T>[]; saveAs: (name: string, value: T) => string; save: (id: string, value: T, name?: string) => void; remove: (id: string) => void; setDefault: (id: string | null) => void; use: (id: string) => T | undefined; exportJson: () => string; importJson: (text: string) => number | null; }
type UseSavedViewsOptions = { key: string; version: number; storage?: StorageLike; recentLimit?: number; }
function useScrubber(props: UseScrubberOptions) => { index: number | null; set: (next: number | null) => void; pointer: { onPointerMove: (event: PointerEvent<Element>) => void; onPointerLeave: () => void; }; keys: { tabIndex: number; onKeyDown: (event: KeyboardEvent<Element>) => void; onBlur: () => void; }; props: { tabIndex: number; onKeyDown: (event: KeyboardEvent<Element>) => void; onBlur: () => void; onPointerMove: (event: PointerEvent<Element>) => void; onPointerLeave: () => void; }; }
type UseScrubberOptions = { count: number; mode?: ScrubMode; index?: number | null; onIndexChange?: (index: number | null) => void; }
function useStatusFlash(status: string | null | undefined) => { flash: boolean; key: number; }
function useTypeToSearch(ref: RefObject<HTMLElement | null>, options: TypeToSearchOptions) => void
function useUndoHotkeys(stack: Pick<UndoStack<unknown>, 'undo' | 'redo'>, options: UndoHotkeysOptions) => void
function useUndoStack(initial: T, options?: UndoStackOptions) => UndoStack<T>
function useValueFlash(value: number | null | undefined, props?: { enabled?: boolean; gapMs?: number; }) => ValueFlash
type ValueFlash = { flash: FlashDirection | null; key: number; }
type ViewOption = { key: string; label: string; }
function ViewSwitcher(props: ViewSwitcherProps) => import("react").JSX.Element
type ViewSwitcherLabels = { trigger: string; save?: string; }
type ViewSwitcherProps = { views: readonly ViewOption[]; value: string; onValueChange: (key: string) => void; onSave?: () => void; labels: ViewSwitcherLabels; children?: ReactNode; className?: string; }
function WaveText(props: WaveTextProps) => import("react").JSX.Element
type WaveTextProps = { amplitude?: number; children: string; className?: string; duration?: number; staggerDelay?: number; }
function WebSearch(props: WebSearchProps) => import("react").JSX.Element
function WebSearchCitation(props: WebSearchCitationProps) => import("react").JSX.Element
type WebSearchCitationProps = { source: WebSource; index?: number; className?: string; }
type WebSearchLabels = { more: (count: number) => string; less: string; }
type WebSearchProps = { sources: readonly WebSource[]; status?: WebSearchStatus; label: string; progress?: number; labels?: WebSearchLabels; moreLabel?: (count: number) => string; lessLabel?: string; open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void; onOpen?: (source: WebSource) => void; className?: string; }
type WebSearchStatus = 'searching' | 'done'
type WebSource = { id: string; site: string; title: string; snippet?: string; }
type WeekStart = 'mon' | 'sun'
function WordBuild(props: WordBuildProps) => import("react").JSX.Element
type WordBuildFrom = 'right' | 'top'
type WordBuildProps = { className?: string; from?: WordBuildFrom; hold?: number; phrases: readonly string[]; wordInterval?: number; }
function wrapText(text: string, font: string, maxWidth: number, lineHeight: number, maxLines?: number) => { lines: { text: string; width: number; }[]; height: number; }
```
