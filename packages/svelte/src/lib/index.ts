// Public entry for `@ripple-ui/svelte`: the `<Ripple>` component, the widget
// registry, the rune-based state store, and the engine functions from
// `@ripple-ui/core` that a Svelte host needs, re-exported so a host imports
// from one package. Hosts import these names directly; removing or renaming
// an export is a breaking change for them.

// Main component
export { default as Ripple } from './Ripple.svelte';

// Core engine
export { StateManager, createStateManager } from './core/state-manager.svelte.js';
export {
  EventDispatcher,
  createEventDispatcher,
  FlowAbortError,
  MAX_FLOW_DEPTH,
  CONFIRM_STATE_KEY,
  FLOW_ERROR_STATE_KEY,
  type PendingConfirm
} from '@ripple-ui/core';
export { WidgetRegistry, createWidgetRegistry, type WidgetMethod } from '@ripple-ui/core';
export {
  evaluateExpression,
  resolveString,
  resolveObject,
  resolveValue,
  evaluateCondition,
  hasExpressions,
  withFlowContext,
  type ResolverContext
} from '@ripple-ui/core';
export { normalizeSpec } from '@ripple-ui/core';
export { themeToCssVars, themeToStyleString } from '@ripple-ui/core';
// Bound to this renderer's widget registry — the engine's own
// `validateCatalog` takes the catalog as an argument so @ripple-ui/core
// stays free of any renderer dependency. Callers see no difference.
export {
  validateCatalog,
  specIssues,
  type SpecIssue,
  type UnknownNode,
  type ValidateCatalogOptions
} from './widgets/validate-catalog-bound.js';
export { formatSpecIssues } from '@ripple-ui/core';
export { newNodeId, isValidNodeId, ensureNodeIds } from '@ripple-ui/core';

// Widget capability bridge (invoke_tool/v1): the wire a sandboxed
// `mode=srcdoc` embed speaks to its host. The protocol and the in-frame shim
// are framework-free and live in @ripple-ui/core; they are re-exported here
// because hosts import them next to `Ripple`. Host contract: docs/widget-bridge.md.
export {
  INVOKE_TOOL_CALL_V1,
  INVOKE_TOOL_RESULT_V1,
  INSTINCT_PENDING_STATUS,
  INSTINCT_PENDING_CODE,
  WIDGET_BRIDGE_CONTEXT_KEY,
  isInvokeToolCallV1,
  isInvokeToolResultV1,
  classifyInvokeToolResult,
  buildWidgetBridgeShimScript,
  widgetBridgeShim,
  WIDGET_BRIDGE_DEFAULT_TIMEOUT_MS,
  type InvokeToolCallV1,
  type InvokeToolResultV1,
  type InvokeToolOutcomeKind,
  type WidgetBridgeHandle,
  type WidgetBridgeHost,
  type PawBridgeApi,
  type PawToolOutcome,
  type PawToolOk,
  type PawToolPending,
  type PawToolError,
  type WidgetBridgeShimConfig
} from '@ripple-ui/core';
export {
  findById,
  findParent,
  applyAddNode,
  applyReplaceNode,
  applySetNodeProp,
  applyMoveNode,
  applyRemoveNode,
  applySetPropArrayItem,
  applyAppendPropArrayItem,
  applyRemovePropArrayItem,
  applyOp,
  type AddNodeOp,
  type ReplaceNodeOp,
  type SetNodePropOp,
  type MoveNodeOp,
  type RemoveNodeOp,
  type SetPropArrayItemOp,
  type AppendPropArrayItemOp,
  type RemovePropArrayItemOp
} from '@ripple-ui/core';
export {
  getStatePath,
  setStatePath,
  appendStatePath,
  removeStatePath,
  patchState,
  applyStateOp
} from '@ripple-ui/core';

// The `illustration` widget's SVG policy check and rebuild, for host card policies.
export {
  checkIllustrationSvg,
  checkIllustrationAnnotations,
  sanitizeIllustrationSvg,
  type IllustrationCheck
} from './security/illustration-svg.js';

// The `model-viewer` widget's built-in model library contract and asset base.
export {
  setModelAssetBase,
  getModelAssetBase,
  resolveModelAsset,
  type ModelAnchor,
  type ModelAsset,
  type ModelCatalog,
  type ResolvedModelAsset
} from './widgets/media/model-asset-types.js';

// The `map` widget's tile preset when a map sets none (a CSP that only allows OSM sets 'osm').
export { setMapDefaultTiles, type TilePreset as MapTilePreset } from './widgets/data/Map.svelte';

// Widget registry
export {
  getWidget,
  registerWidget,
  unregisterWidget,
  hasWidget,
  getWidgetTypes,
  resetRegistry
} from './widgets/index.js';

// Schema
export {
	UISpec,
	UINode,
	ThemeOverrides,
	parseUISpec,
	safeParseUISpec,
	CURRENT_SPEC_VERSION,
	isCompatibleUISpecVersion,
	// Deprecated alias of isCompatibleUISpecVersion (Gen-1 only — see schema).
	isCompatibleSpecVersion
} from '@ripple-ui/core';
export { UniversalSpec, IntentType, LifecycleType, FlowAction, parseUniversalSpec, safeParseUniversalSpec } from '@ripple-ui/core';
export { EventHandler, EventAction, EventHandlerOrArray } from '@ripple-ui/core';

// Chain Flow primitive (RFC 13) — the client-side, zero-roundtrip multi-step
// flow runtime. `ChainExecutor` walks a nested chain/chain_map tree; `FlowRunner`
// hosts it over `<Ripple>` so a flow renders in a Pocket (or any surface).
export {
  ChainExecutor,
  MAX_HISTORY_DEPTH,
  FlowRunner,
  buildOnboardingWizard,
  type ChainState,
  type TerminalResult
} from './intent/index.js';
export { WidgetType, WIDGET_CATEGORIES } from '@ripple-ui/core';

// Actions
export { reorderable, type ReorderableOptions } from './actions/reorderable.js';
export { withMotion } from './actions/index.js';

// Motion primitives (Fluid Functionalism) — reusable by host apps for
// shared-layout sliding indicators (animated tabs/segmented nav) and FF timing.
export {
  movingIndicator,
  type MovingIndicatorOptions,
  type IndicatorRect,
  type ActiveSource,
} from './motion/moving-indicator.js';
export { FF_SPRING_TOKENS } from '@ripple-ui/core';

// Sound cues — host apps can play a cue or offer their own mute button.
export { playCue, setSoundEnabled, soundEnabled, type CueName } from './sound/index.js';

// Fluid Functionalism systems layer (MIT)
export {
  wghtStyle, animateWght,
  proximity, proximityHover,
  nextElevation, surfaceVar, currentElevation, provideElevation, ELEVATION_MAX,
} from './systems/index.js';

// Types
export type { RippleEvent, RippleEventResult } from '@ripple-ui/core';
export type { OnEventCallback } from '@ripple-ui/core';
