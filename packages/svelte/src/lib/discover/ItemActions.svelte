<!-- discover/ItemActions.svelte — the action cluster a tile and a row share: the
     primary pill (a link when the item has a live page, a button otherwise),
     Play / View for studio media, a Remix icon for tools and games, then a ⋯
     overflow holding Remix (tools and games, with `remixHref` or `onremix`),
     Copy link (with a `pageHref` and `oncopylink`) and Report. With
     `remixHref` (the website, sending people to the app), Claim / Use this
     recipe, the Remix icon and the Remix menu item are links to it; it wins
     over `onremix`. In a compact tile (under 15rem, the tile's container
     query) the Remix icon hides, the ⋯ copy covers it, and the primary pill
     narrows; under 10rem an agent's pill says just "Chat" (its
     accessible name stays whole).
     Site and agent cards get no Remix icon: their primary (Claim, Chat with
     this agent) already copies. Each
     control renders only when its callback is passed, so a static page gets
     just the links. The live link points at user-submitted content, so it
     carries rel="nofollow ugc noopener noreferrer": no rank, no window handle,
     no catalogue url in the Referer. Item-page links (the href prop on the
     tile and row) carry whatever rel the consumer passes. -->
<script lang="ts">
  import { safeUrl } from '@ripple-ui/core';
  import GitFork from '@lucide/svelte/icons/git-fork';
  import Maximize2 from '@lucide/svelte/icons/maximize-2';
  import Play from '@lucide/svelte/icons/play';
  import { Button } from '../components/ui/button/index.js';
  import { cn } from '$lib/utils.js';
  import ItemMenu from './ItemMenu.svelte';
  import { isStudioKind, mediaFor, primaryFor, type DiscoverPrimary } from './item.js';
  import type { DiscoverItem } from './types.js';

  let {
    item,
    pageHref,
    remixHref,
    onremix,
    onreport,
    onopen,
    oncopylink,
    busy = false,
    class: className,
  }: {
    item: DiscoverItem;
    /** The item's own page; Copy link shows only with this and `oncopylink`. */
    pageHref?: string;
    /** Remix as a link (Claim / Use this recipe, the Remix icon and menu item). Wins over `onremix`. */
    remixHref?: string;
    onremix?: (item: DiscoverItem) => void;
    onreport?: (item: DiscoverItem) => void;
    onopen?: (item: DiscoverItem) => void;
    oncopylink?: (item: DiscoverItem, href: string) => void;
    busy?: boolean;
    class?: string;
  } = $props();

  const primary = $derived(primaryFor(item));
  const media = $derived(mediaFor(item));
  // Site, studio and agent primaries (Claim, Use this recipe, Chat with this agent) already are the copy.
  const remixIcon = $derived(!isStudioKind(item.kind) && item.kind !== 'site' && item.kind !== 'agent');
  const hasRemixLink = $derived(Boolean(remixHref && safeUrl(remixHref)));
</script>

<!-- A primary with a `short` word (an agent) swaps to it on a very narrow tile. The other
     kinds keep their plain label, so their markup is unchanged for consumers. -->
{#snippet shortText(p: DiscoverPrimary, short: string)}<span class="@max-[10rem]/tile:hidden">{p.label}</span><span class="hidden @max-[10rem]/tile:inline">{short}</span>{/snippet}

<div class={cn('flex shrink-0 items-center gap-0.5', className)}>
  {#if primary?.href}
    <Button size="sm" class="rounded-full px-4 @max-[15rem]/tile:px-3" href={safeUrl(primary.href)} target="_blank" rel="nofollow ugc noopener noreferrer" aria-label={`${primary.label} ${item.title} (opens in a new tab)`}>{primary.label}</Button>
  {:else if primary?.short && hasRemixLink}
    <Button size="sm" class="rounded-full px-4 @max-[15rem]/tile:px-3" href={safeUrl(remixHref)} aria-label={`${primary.label} ${item.title}`}>{@render shortText(primary, primary.short)}</Button>
  {:else if primary && hasRemixLink}
    <Button size="sm" class="rounded-full px-4 @max-[15rem]/tile:px-3" href={safeUrl(remixHref)}>{primary.label}</Button>
  {:else if primary?.short && onremix}
    <Button size="sm" class="rounded-full px-4 @max-[15rem]/tile:px-3" disabled={busy} aria-label={`${primary.label} ${item.title}`} onclick={() => onremix(item)}>{@render shortText(primary, primary.short)}</Button>
  {:else if primary && onremix}
    <Button size="sm" class="rounded-full px-4 @max-[15rem]/tile:px-3" disabled={busy} onclick={() => onremix(item)}>{primary.label}</Button>
  {/if}
  {#if media && onopen}
    {@const playable = media.kind !== 'image'}
    <Button size="icon-sm" variant="ghost" aria-label={`${playable ? 'Play' : 'View'} ${item.title}`} title={playable ? 'Play' : 'View'} onclick={() => onopen(item)}>
      {#if playable}<Play class="size-4" />{:else}<Maximize2 class="size-4" />{/if}
    </Button>
  {/if}
  {#if remixIcon && hasRemixLink}
    <Button size="icon-sm" variant="ghost" class="@max-[15rem]/tile:hidden" aria-label={`Remix ${item.title}`} title="Remix" href={safeUrl(remixHref)}>
      <GitFork class="size-4" />
    </Button>
  {:else if remixIcon && onremix}
    <Button size="icon-sm" variant="ghost" class="@max-[15rem]/tile:hidden" aria-label={`Remix ${item.title}`} title="Remix" disabled={busy} onclick={() => onremix(item)}>
      <GitFork class="size-4" />
    </Button>
  {/if}
  <ItemMenu
    title={item.title}
    remixHref={remixIcon && hasRemixLink ? remixHref : undefined}
    onremix={remixIcon && !hasRemixLink && onremix && !busy ? () => onremix(item) : undefined}
    oncopy={pageHref && oncopylink ? () => oncopylink(item, pageHref) : undefined}
    onreport={onreport ? () => onreport(item) : undefined}
  />
</div>
