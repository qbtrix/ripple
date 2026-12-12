<!-- discover/AgentArt.svelte — an agent's tile and hero art: its profile
     picture, large and round, centred on a wash of its tint, with a small row
     of generic connector glyphs bottom-left ("+N" past four; connectorGlyph in
     art.ts, never a brand logo or colour). Sized in container units off the
     frame (the picture is 62% of the frame height, written in cqw because the frame only measures its width), so a phone tile and the
     detail hero are the same drawing at two sizes. Only an http(s) avatar
     reaches src; none, or one that fails, shows the monogram in the same
     circle. Static: no motion. To assistive tech it is one image named
     "Picture of <title>" (or the maker's alt); the inner parts are hidden. -->
<script lang="ts">
  import { safeUrl } from '@ripple-ui/core';
  import Calendar from '@lucide/svelte/icons/calendar';
  import CreditCard from '@lucide/svelte/icons/credit-card';
  import Database from '@lucide/svelte/icons/database';
  import FileText from '@lucide/svelte/icons/file-text';
  import Folder from '@lucide/svelte/icons/folder';
  import GitBranch from '@lucide/svelte/icons/git-branch';
  import Mail from '@lucide/svelte/icons/mail';
  import MessageSquare from '@lucide/svelte/icons/message-square';
  import Plug from '@lucide/svelte/icons/plug';
  import ShoppingBag from '@lucide/svelte/icons/shopping-bag';
  import SquareKanban from '@lucide/svelte/icons/square-kanban';
  import Table from '@lucide/svelte/icons/table';
  import Users from '@lucide/svelte/icons/users';
  import { cn } from '$lib/utils.js';
  import { connectorGlyph, type ConnectorGlyph } from './art.js';
  import { httpUrl } from './item.js';

  let {
    needs,
    imageUrl,
    title,
    alt = null,
    tint,
    initial,
    class: className,
  }: {
    /** Connector names; drawn as generic glyphs, four at most. */
    needs: string[];
    imageUrl: string | null;
    title: string;
    alt?: string | null;
    tint: string;
    initial: string;
    class?: string;
  } = $props();

  const ICONS: Record<ConnectorGlyph, typeof Mail> = {
    mail: Mail,
    calendar: Calendar,
    folder: Folder,
    doc: FileText,
    table: Table,
    chat: MessageSquare,
    code: GitBranch,
    board: SquareKanban,
    shop: ShoppingBag,
    payment: CreditCard,
    people: Users,
    data: Database,
    plug: Plug,
  };

  const src = $derived(httpUrl(imageUrl));
  let failedSrc = $state<string | null>(null);
  const showImage = $derived(src !== null && failedSrc !== src);
  const glyphs = $derived(needs.slice(0, 4).map((n) => connectorGlyph(n)));
  const more = $derived(Math.max(0, needs.length - 4));
  const wash = $derived(
    `--art-tint: ${tint}; background-image: radial-gradient(120% 120% at 100% 0%, color-mix(in srgb, var(--art-tint) 26%, transparent), transparent 60%), linear-gradient(200deg, color-mix(in srgb, var(--art-tint) 12%, transparent), transparent 70%)`,
  );
  const disc = 'aspect-square h-[35cqw] rounded-full border border-border shadow-[0_0.34cqw_1.35cqw_rgb(0_0_0/0.18)]';
</script>

<div
  class={cn('@container/art relative aspect-video w-full overflow-hidden rounded-[10px] border border-border bg-muted', className)}
  style={wash}
  role="img"
  aria-label={alt?.trim() || `Picture of ${title}`}
  data-testid="discover-agent-art"
>
  <div class="absolute inset-0 grid place-items-center select-none" aria-hidden="true">
    {#if showImage}
      <img
        class={cn(disc, 'object-cover')}
        src={safeUrl(src, { kind: 'resource' })}
        alt=""
        loading="lazy"
        decoding="async"
        data-testid="discover-agent-avatar"
        onerror={() => (failedSrc = src)}
      />
    {:else}
      <span class={cn(disc, 'grid place-items-center bg-background text-[17cqw] leading-none font-semibold text-muted-foreground')} data-testid="discover-agent-monogram">{initial}</span>
    {/if}
    {#if glyphs.length}
      <div class="absolute bottom-[3.4cqw] left-[4cqw] flex items-center gap-[0.35em] text-[clamp(8px,2.6cqw,15px)] text-muted-foreground">
        {#each glyphs as glyph, i (i)}
          {@const Icon = ICONS[glyph]}
          <span class="grid size-[1.9em] place-items-center rounded-[0.55em] border border-border bg-background/90 text-foreground/70" data-glyph={glyph}>
            <Icon class="size-[1.05em]" />
          </span>
        {/each}
        {#if more}<span class="pl-[0.15em] text-[0.9em] font-medium tabular-nums">+{more}</span>{/if}
      </div>
    {/if}
  </div>
</div>
