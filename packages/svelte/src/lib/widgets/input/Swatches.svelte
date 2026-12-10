<!-- src/lib/widgets/input/Swatches.svelte
     Inline labelled colour swatches: pick one named colour ("Teal", "Plum")
     from a row of round tiles, with no popover. `options` are
     `{ value, label, color }`; the bound `value` is the option's value, not
     its hex. For a free colour pick use `color-picker`.
     - A radiogroup of radios, named by `label` (aria-labelledby); each tile is
       named by its option label and painted with its `color` through
       safeStyle. The checked tile shows a tick and a ring.
     - An empty value checks nothing (no auto-select: "not chosen yet" is real).
     - Keyboard: one tab stop, the checked tile or else the first enabled one.
       Arrows move focus and select, wrapping; Home/End jump; disabled tiles
       are skipped. Same model as Segmented's single mode. -->
<script lang="ts">
  import { safeStyle } from '@ripple-ui/core';
  import Check from '@lucide/svelte/icons/check';
  import { cn } from '$lib/utils.js';
  import { canonicalOptions } from '$lib/utils/safe-props.js';

  type Option = { value: string | number; label?: string; color: string; disabled?: boolean };

  interface Props {
    id?: string;
    class?: string;
    style?: Record<string, string>;
    label?: string;
    options?: Option[];
    value?: string | number | null;
    size?: 'sm' | 'md';
    disabled?: boolean;
    onchange?: (value: string | number) => void;
    'aria-label'?: string;
  }

  let {
    id,
    class: className,
    style,
    label,
    options = [],
    value = null,
    size = 'md',
    disabled = false,
    onchange,
    'aria-label': ariaLabel,
  }: Props = $props();

  const uid = $props.id();
  const labelId = $derived(`${id ?? `ripple-swatches-${uid}`}-label`);
  const styleString = $derived(
    style ? Object.entries(style).map(([k, v]) => `${k}:${v}`).join(';') : undefined
  );
  const normalized = $derived(canonicalOptions(options, { widget: 'swatches', key: 'options' }));
  const off = (o: unknown) => !!(o as { disabled?: boolean }).disabled;
  const tabStop = $derived.by(() => {
    const i = normalized.findIndex((o) => o.value === value && !off(o));
    return i >= 0 ? i : normalized.findIndex((o) => !off(o));
  });

  let track = $state<HTMLDivElement | null>(null);
  const ARROW: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

  function pick(v: string | number) {
    if (!disabled) onchange?.(v);
  }

  function onkeydown(e: KeyboardEvent, from: number) {
    if (disabled) return;
    const n = normalized.length;
    const step = ARROW[e.key];
    let to = -1;
    if (step) {
      for (let k = 1; k < n && to < 0; k++) {
        const i = (((from + step * k) % n) + n) % n;
        if (!off(normalized[i])) to = i;
      }
    } else if (e.key === 'Home') to = normalized.findIndex((o) => !off(o));
    else if (e.key === 'End') to = normalized.findLastIndex((o) => !off(o));
    else return;
    e.preventDefault();
    if (to < 0) return;
    pick(normalized[to].value);
    track?.querySelectorAll<HTMLElement>('[role="radio"]')[to]?.focus();
  }

  const tileSize = $derived(size === 'sm' ? 'size-6' : 'size-7');
</script>

<div class={cn('flex flex-col gap-1.5', className)} style={styleString}>
  {#if label}
    <span id={labelId} class="text-sm font-medium">{label}</span>
  {/if}
  <div
    bind:this={track}
    {id}
    role="radiogroup"
    aria-labelledby={label ? labelId : undefined}
    aria-label={label ? undefined : ariaLabel}
    aria-disabled={disabled || undefined}
    class={cn('flex flex-wrap items-center gap-2', disabled && 'opacity-50 cursor-not-allowed')}
  >
    {#each normalized as opt, i (opt.value)}
      {@const checked = opt.value === value}
      <button
        type="button"
        role="radio"
        aria-checked={checked}
        aria-label={opt.label}
        title={opt.label}
        disabled={disabled || off(opt)}
        tabindex={i === tabStop ? 0 : -1}
        onclick={() => pick(opt.value)}
        onkeydown={(e) => onkeydown(e, i)}
        data-swatch={opt.value}
        class={cn(
          'relative inline-flex shrink-0 items-center justify-center rounded-full ring-1 ring-inset ring-ripple-surface-foreground/15',
          'outline-none transition-transform duration-150 ease-ripple-out hover:scale-110 motion-reduce:transition-none',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
          checked && 'ring-2 ring-offset-2 ring-offset-ripple-surface ring-ripple-accent',
          off(opt) && 'opacity-50 cursor-not-allowed',
          tileSize
        )}
        style={safeStyle(`background:${String((opt as { color?: unknown }).color ?? '')}`)}
      >
        {#if checked}
          <Check size={size === 'sm' ? 12 : 14} strokeWidth={3} class="text-white drop-shadow-[0_0_1px_rgba(0,0,0,0.8)]" aria-hidden="true" />
        {/if}
      </button>
    {/each}
  </div>
</div>
