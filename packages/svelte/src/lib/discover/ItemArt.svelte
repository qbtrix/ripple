<!-- discover/ItemArt.svelte — the picture for one Discover item, 16:9 unless
     both `width` and `height` are known (then the box keeps the media's
     shape, clamped to 1:3 .. 3:1). It draws one of: the image; a tinted
     placeholder with the title's initial; a music cover for a song with no
     picture; a motion item's silent loop over its poster; or, for an agent,
     its chat art (AgentArt: one exchange and its connector glyphs) when
     `agent` has something to say, else its avatar in a circle, with a neutral
     monogram (sized off the frame's width, so it shrinks in a row) when there
     is no picture or it fails. A list row passes no `agent`, so it keeps the
     small avatar. Badges sit
     bottom-right: a play badge on every video, a "Motion" badge on a loop,
     and the length ("0:12") on either when known. Props in, markup out: the
     <img> and the loop's <video> are in the server HTML. The loop carries
     `muted loop playsinline` but no `autoplay`; after mount it plays while on
     screen, unless the visitor asks for reduced motion (autoplay.ts). A
     pause/play button (top-right, z-2) stops or starts it; a card that links
     its art must keep that link a sibling under the button, not a wrapper.
     Only http(s) urls reach src or poster; a picture that fails to load
     drops to its fallback after hydration, and the server frame is
     unchanged. The maker's `alt` labels the picture, the loop and the music
     cover; without it the labels come from the title. The placeholder always
     reads "Preview of <title>", so it never claims a picture that is not
     there. -->
<script lang="ts">
  import { safeUrl } from '@ripple-ui/core';
  import Music from '@lucide/svelte/icons/music';
  import Pause from '@lucide/svelte/icons/pause';
  import Play from '@lucide/svelte/icons/play';
  import { cn } from '$lib/utils.js';
  import AgentArt from './AgentArt.svelte';
  import { agentPreview } from './art.js';
  import { autoplayLoop } from './autoplay.js';
  import { httpUrl, lengthLabel } from './item.js';
  import type { DiscoverAgent, DiscoverKind, DiscoverMediaKind } from './types.js';

  let {
    imageUrl,
    title,
    mediaKind = null,
    kind,
    mediaUrl = null,
    alt = null,
    durationS = null,
    width = null,
    height = null,
    tint,
    initial,
    agent = null,
    class: className,
  }: {
    imageUrl: string | null;
    /** The item's title; the alt text and placeholder label are built from it. */
    title: string;
    mediaKind?: DiscoverMediaKind | null;
    /** The item's kind. 'motion' with an http(s) `mediaUrl` draws the silent loop. */
    kind?: DiscoverKind;
    mediaUrl?: string | null;
    /** The maker's alt text; wins over the one built from the title. */
    alt?: string | null;
    /** Length in seconds, shown as a badge on a video or motion loop. */
    durationS?: number | null;
    /** The media's size; with both, the box keeps its shape instead of 16:9. */
    width?: number | null;
    height?: number | null;
    /** The placeholder's colour, from tintFor(). A CSS colour or var(). */
    tint: string;
    /** The placeholder's glyph, from initialFor(). */
    initial: string;
    /** An agent's cleaned block (agentInfo); with something to say it draws the chat art. */
    agent?: DiscoverAgent | null;
    class?: string;
  } = $props();

  const src = $derived(httpUrl(imageUrl));
  const preview = $derived(kind === 'agent' ? agentPreview(agent) : null);
  // Keyed on the url, so a new picture gets its own try without an effect.
  let failedSrc = $state<string | null>(null);
  const showImage = $derived(src !== null && failedSrc !== src);
  const isMotion = $derived(kind === 'motion');
  const loopSrc = $derived(isMotion ? httpUrl(mediaUrl) : null);
  const length = $derived(isMotion || mediaKind === 'video' ? lengthLabel(durationS) : null);
  const label = $derived(alt?.trim() || null);
  const imgAlt = $derived(label ?? (mediaKind === 'video' ? `Video poster for ${title}` : mediaKind === 'audio' ? `Song cover for ${title}` : `Preview of ${title}`));

  const sized = (n: number | null | undefined): n is number => typeof n === 'number' && Number.isFinite(n) && n > 0;
  // Clamped to 1:3 .. 3:1, so a sliver or a banner cannot wreck a grid row.
  const ratio = $derived.by(() => {
    if (!sized(width) || !sized(height)) return '';
    const r = width / height;
    return `aspect-ratio: ${r < 1 / 3 ? '1 / 3' : r > 3 ? '3 / 1' : `${width} / ${height}`};`;
  });
  // The visitor's pause/play choice (null: play unless reduced motion), and what the video is doing.
  let want = $state<boolean | null>(null);
  let playing = $state(false);
  const frameClass = $derived(cn('w-full overflow-hidden rounded-[10px] border border-border bg-muted', !ratio && 'aspect-video'));
  // Two washes mixed off the tint, anchored top-left so it reads as artwork.
  const blankWash =
    'background-image: radial-gradient(118% 118% at 18% 0%, color-mix(in srgb, var(--art-tint) 30%, transparent), transparent 62%), linear-gradient(158deg, color-mix(in srgb, var(--art-tint) 14%, transparent), transparent 70%)';
  const pill = 'rounded-full bg-background/80 px-2 py-0.5 text-caption-2 font-medium text-foreground tabular-nums';
</script>

{#snippet badge()}
  {#if isMotion || mediaKind === 'video'}
    <span class="absolute right-2 bottom-2 flex items-center gap-1" aria-hidden="true">
      {#if isMotion}<span class={pill} data-testid="discover-motion-badge">Motion</span>{/if}
      {#if length}<span class={pill} data-testid="discover-length-badge">{length}</span>{/if}
      {#if !isMotion}
        <span class="grid size-7 place-items-center rounded-full bg-background/80 text-foreground" data-testid="discover-video-badge">
          <Play class="size-3.5" />
        </span>
      {/if}
    </span>
  {/if}
{/snippet}

{#if preview}
  <AgentArt ask={preview.ask} reply={preview.reply} needs={agent?.needs ?? []} {imageUrl} {title} {alt} {tint} {initial} class={className} />
{:else if kind === 'agent'}
  <!-- An agent: its avatar in a circle, or a neutral monogram (no tint, it is a someone, not a picture). -->
  <div class={cn(frameClass, '@container grid place-items-center bg-muted', className)} style={ratio}>
    {#if showImage}
      <img
        class="aspect-square h-3/5 rounded-full border border-border object-cover"
        src={safeUrl(src, { kind: 'resource' })}
        alt={label ?? `Avatar for ${title}`}
        loading="lazy"
        decoding="async"
        data-testid="discover-agent-avatar"
        onerror={() => (failedSrc = src)}
      />
    {:else}
      <span
        class="grid aspect-square h-3/5 place-items-center rounded-full border border-border bg-background text-[16cqw] leading-none font-semibold text-muted-foreground select-none"
        role="img"
        aria-label={`Avatar for ${title}`}
        data-testid="discover-agent-monogram">{initial}</span
      >
    {/if}
  </div>
{:else if loopSrc}
  <div class={cn(frameClass, 'relative', className)} style={ratio}>
    <!-- A silent loop: no speech, so no caption track. -->
    <!-- svelte-ignore a11y_media_has_caption -->
    <video
      class="block h-full w-full object-cover object-top"
      src={safeUrl(loopSrc, { kind: 'resource' })}
      poster={safeUrl(src ?? undefined, { kind: 'resource' })}
      muted
      loop
      playsinline
      preload={src ? 'none' : 'metadata'}
      aria-label={label ?? `Motion: ${title}`}
      data-testid="discover-motion-loop"
      onplay={() => (playing = true)}
      onpause={() => (playing = false)}
      use:autoplayLoop={{ src: loopSrc, want }}
    ></video>
    <button
      type="button"
      class="absolute top-2 right-2 z-[2] grid size-7 place-items-center rounded-full bg-background/80 text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      aria-label={playing ? 'Pause loop' : 'Play loop'}
      title={playing ? 'Pause loop' : 'Play loop'}
      data-testid="discover-loop-toggle"
      onclick={() => (want = !playing)}
    >
      {#if playing}<Pause class="size-3.5" aria-hidden="true" />{:else}<Play class="size-3.5" aria-hidden="true" />{/if}
    </button>
    {@render badge()}
  </div>
{:else if mediaKind === 'audio' && !showImage}
  <div
    class={cn(frameClass, 'grid place-items-center bg-linear-to-br from-primary/25 via-muted to-muted', className)}
    style={ratio}
    role="img"
    aria-label={label ?? `Song cover for ${title}`}
    data-testid="discover-music-cover"
  >
    <Music class="size-8 text-primary" aria-hidden="true" />
  </div>
{:else if showImage}
  <div class={cn(frameClass, 'relative', className)} style={ratio}>
    <img class="block h-full w-full object-cover object-top" src={safeUrl(src, { kind: 'resource' })} alt={imgAlt} loading="lazy" decoding="async" onerror={() => (failedSrc = src)} />
    {@render badge()}
  </div>
{:else}
  <div class={cn(frameClass, 'relative grid place-items-center', className)} style={`--art-tint: ${tint}; ${ratio} ${blankWash}`} role="img" aria-label={`Preview of ${title}`}>
    <span
      class="text-4xl leading-none font-semibold tracking-tight opacity-90 select-none"
      style="color: color-mix(in srgb, var(--art-tint) 55%, var(--foreground))"
      aria-hidden="true">{initial}</span
    >
    {@render badge()}
  </div>
{/if}
