<!-- discover/DiscoverRow.svelte — one Discover item in a list: a small copy of
     the same picture, title, one line, an agent's first four connector names,
     the creator line (only with a creator), the usage count and published
     date, then the actions.
     Built for scanning many items at once. With `href`, the art and the title are
     links; the art link is decorative. `target` and `rel` pass through to
     both, for consumers whose item pages are off-site; with `onopen` too, a
     plain click opens the item in place. The meta column (usage, left out at
     zero, over the published date) stays, empty if need be, so rows align. Renders fully on the server. Type scale as in the
     app's own list rows: text-body title, text-footnote line, text-caption-1
     usage. -->
<script lang="ts">
  import { safeUrl } from '@ripple-ui/core';
  import GitFork from '@lucide/svelte/icons/git-fork';
  import Plus from '@lucide/svelte/icons/plus';
  import Chip from '../widgets/display/Chip.svelte';
  import { cn } from '$lib/utils.js';
  import ItemActions from './ItemActions.svelte';
  import ItemArt from './ItemArt.svelte';
  import { initialFor, tintFor } from './art.js';
  import { isPlainClick } from './href.js';
  import { agentConnectors, publishedDate, showUsage, usageLabel } from './item.js';
  import CreatorLine from './CreatorLine.svelte';
  import type { DiscoverItem } from './types.js';

  let {
    item,
    href,
    target,
    rel,
    remixHref,
    onremix,
    onreport,
    onopen,
    oncopylink,
    busy = false,
    class: className,
  }: {
    item: DiscoverItem;
    /** The item's own page. When set, the art and title link to it. */
    href?: string;
    /** Passed to both links. Off-site consumers pass target="_blank" rel="noopener". */
    target?: string;
    rel?: string;
    /** Claim / Use this recipe and Remix as links (the website, to the app). Wins over `onremix`. */
    remixHref?: string;
    onremix?: (item: DiscoverItem) => void;
    onreport?: (item: DiscoverItem) => void;
    /** Opens the item in place. With `href`, a plain click on the art or title calls
     *  it instead of following the link; modified clicks and JS-off still navigate.
     *  For studio items it also drives the Play / View button. */
    onopen?: (item: DiscoverItem) => void;
    /** Copy link in the ⋯ menu, shown with `href`. Gets the item and that href. */
    oncopylink?: (item: DiscoverItem, href: string) => void;
    busy?: boolean;
    class?: string;
  } = $props();

  const published = $derived(publishedDate(item));
  const connectors = $derived(agentConnectors(item));

  function openInPlace(e: MouseEvent) {
    if (!onopen || !isPlainClick(e)) return;
    e.preventDefault();
    onopen(item);
  }
</script>

<div class={cn('flex items-center gap-4 px-3 py-2.5', className)} role="listitem" data-testid={`discover-item-${item.id}`}>
  <div class="w-24 shrink-0" aria-hidden="true">
    {#snippet art()}
      <ItemArt imageUrl={item.imageUrl} title={item.title} mediaKind={item.mediaKind} kind={item.kind} alt={item.alt} durationS={item.durationS} tint={tintFor(item.id)} initial={initialFor(item.title)} />
    {/snippet}
    {#if href}
      <a href={safeUrl(href)} {target} {rel} onclick={openInPlace} tabindex="-1" class="block">{@render art()}</a>
    {:else}
      {@render art()}
    {/if}
  </div>
  <div class="flex min-w-0 flex-1 flex-col">
    <span class="flex min-w-0 items-center gap-2">
      {#if href}
        <a href={safeUrl(href)} {target} {rel} onclick={openInPlace} class="truncate text-body font-semibold text-foreground hover:underline">{item.title}</a>
      {:else}
        <span class="truncate text-body font-semibold text-foreground">{item.title}</span>
      {/if}
      {#if item.featured}<Chip size="sm" variant="warning" label="Staff pick" />{/if}
    </span>
    <span class="truncate text-footnote text-muted-foreground">{item.desc}</span>
    {#if connectors.names.length}
      <p class="m-0 mt-0.5 truncate text-caption-1 text-muted-foreground" data-testid="discover-agent-connectors">
        <span class="sr-only">Connects to </span>{connectors.names.join(' · ')}{#if connectors.more}<span class="tabular-nums"> +{connectors.more}</span>{/if}
      </p>
    {/if}
    <CreatorLine creator={item.creator} class="mt-0.5" />
  </div>
  <div class="hidden w-40 shrink-0 flex-col gap-0.5 text-caption-1 text-muted-foreground md:flex" data-testid="discover-meta">
    {#if showUsage(item)}
      <span class="inline-flex items-center gap-1 tabular-nums">{#if item.kind === 'agent'}<Plus class="size-3" aria-hidden="true" />{:else}<GitFork class="size-3" aria-hidden="true" />{/if}{usageLabel(item)}</span>
    {/if}
    {#if published}<span class="tabular-nums">{published}</span>{/if}
  </div>
  <ItemActions {item} pageHref={href} {remixHref} {onremix} {onreport} {onopen} {oncopylink} {busy} />
</div>
