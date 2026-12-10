<!-- discover/AgentArt.svelte — an agent's tile and hero art, drawn from its
     own listing instead of an uploaded picture: one chat exchange (the
     visitor's line on the right in the accent colour, the agent's reply on the
     left beside its avatar or monogram) and a row of generic connector glyphs
     for what it needs, "+N" past four. agentPreview picks the exchange and
     connectorGlyph the glyphs (art.ts); never a brand logo or brand colour.
     Everything is sized in container units off the frame, so a phone tile and
     the detail hero are the same drawing at two sizes, and a narrow frame
     clamps each bubble to one line. Static: no motion to opt out of. To
     assistive tech it is one image named "Sample chat with <title>" (or the
     maker's alt); the bubble text is decoration, the real text sits in the
     tile and on the page. Only an http(s) avatar reaches src; one that fails
     drops to the monogram. -->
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
    ask,
    reply,
    needs,
    imageUrl,
    title,
    alt = null,
    tint,
    initial,
    class: className,
  }: {
    /** The visitor's line, or null to show the reply alone. */
    ask: string | null;
    /** The agent's line, or null to show the ask alone. */
    reply: string | null;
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
  const bubble = 'm-0 max-w-full rounded-[1.1em] px-[0.85em] py-[0.42em] [overflow-wrap:anywhere]';
</script>

<div
  class={cn('@container/art relative aspect-video w-full overflow-hidden rounded-[10px] border border-border bg-muted', className)}
  style={wash}
  role="img"
  aria-label={alt?.trim() || `Sample chat with ${title}`}
  data-testid="discover-agent-art"
>
  <div class="absolute inset-0 flex flex-col justify-center gap-[0.55em] p-[1.4em] text-[clamp(9px,3.6cqw,19px)] leading-[1.3] select-none @max-[15rem]/art:gap-[0.4em] @max-[15rem]/art:px-[0.9em] @max-[15rem]/art:py-[0.6em]" aria-hidden="true">
    {#if ask}
      <p class={cn(bubble, 'ml-auto max-w-[78%] rounded-br-[0.3em] bg-ripple-accent text-ripple-accent-foreground')} data-testid="discover-agent-art-ask"><span class="line-clamp-1">{ask}</span></p>
    {/if}
    {#if reply}
      <div class="flex max-w-[88%] items-end gap-[0.45em]">
        {#if showImage}
          <img
            class="size-[2.2em] shrink-0 rounded-full border border-border object-cover"
            src={safeUrl(src, { kind: 'resource' })}
            alt=""
            loading="lazy"
            decoding="async"
            data-testid="discover-agent-avatar"
            onerror={() => (failedSrc = src)}
          />
        {:else}
          <span class="grid size-[2.2em] shrink-0 place-items-center rounded-full border border-border bg-background text-[0.9em] font-semibold text-muted-foreground" data-testid="discover-agent-monogram">{initial}</span>
        {/if}
        <p class={cn(bubble, 'rounded-bl-[0.3em] border border-border bg-background text-foreground shadow-xs')} data-testid="discover-agent-art-reply"><span class="line-clamp-2 @max-[15rem]/art:line-clamp-1">{reply}</span></p>
      </div>
    {/if}
    {#if glyphs.length}
      <div class="mt-[0.15em] flex items-center gap-[0.35em] text-muted-foreground">
        {#each glyphs as glyph, i (i)}
          {@const Icon = ICONS[glyph]}
          <span class="grid size-[2em] place-items-center rounded-[0.55em] border border-border bg-background/90 text-foreground/70 @max-[15rem]/art:size-[1.8em]" data-glyph={glyph}>
            <Icon class="size-[1.1em]" />
          </span>
        {/each}
        {#if more}<span class="pl-[0.15em] text-[0.85em] font-medium tabular-nums">+{more}</span>{/if}
      </div>
    {/if}
  </div>
</div>
