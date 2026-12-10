<!-- discover/DetailMedia.svelte — the media block of a Discover detail view: the
     video with its player and poster, a motion loop, the song cover with an
     audio player, or the image at full size. No dialog. A video or song loads
     nothing until asked. A motion loop is `muted loop playsinline` with
     controls; after mount it plays while on screen (autoplay.ts), except for a
     visitor who asks for reduced motion, who gets the poster and the controls. The src
     and poster sit in the markup so the server HTML is complete, and only
     http(s) urls reach either. The maker's alt text labels the media when set. -->
<script lang="ts">
  import { safeUrl } from '@ripple-ui/core';
  import { cn } from '$lib/utils.js';
  import ItemArt from './ItemArt.svelte';
  import { initialFor, tintFor } from './art.js';
  import { autoplayLoop } from './autoplay.js';
  import { httpUrl, mediaFor } from './item.js';
  import type { DiscoverItem } from './types.js';

  let { item, class: className }: { item: DiscoverItem; class?: string } = $props();
  const media = $derived(mediaFor(item));
  const label = $derived(item.alt?.trim() || null);
  const posterUrl = $derived(httpUrl(item.imageUrl) ?? undefined);
</script>

{#if media?.kind === 'video' && item.kind === 'motion'}
  <!-- A silent loop: no speech, so no caption track. -->
  <!-- svelte-ignore a11y_media_has_caption -->
  <video
    class={cn('aspect-video w-full rounded-xl bg-muted', className)}
    src={safeUrl(media.url, { kind: 'resource' })}
    poster={safeUrl(posterUrl, { kind: 'resource' })}
    muted
    loop
    playsinline
    controls
    preload="metadata"
    aria-label={label ?? `Motion: ${item.title}`}
    data-testid="discover-detail-motion"
    use:autoplayLoop={{ src: media.url, want: null }}
  ></video>
{:else if media?.kind === 'video'}
  <!-- Generated clips carry no caption track. -->
  <!-- svelte-ignore a11y_media_has_caption -->
  <video
    class={cn('aspect-video w-full rounded-xl bg-muted', className)}
    src={safeUrl(media.url, { kind: 'resource' })}
    poster={safeUrl(posterUrl, { kind: 'resource' })}
    controls
    preload="none"
    aria-label={label ?? `Video: ${item.title}`}
    data-testid="discover-detail-video"
  ></video>
{:else if media?.kind === 'audio'}
  <div class={cn('flex flex-col gap-3', className)}>
    <ItemArt imageUrl={item.imageUrl} title={item.title} mediaKind="audio" alt={item.alt} tint={tintFor(item.id)} initial={initialFor(item.title)} />
    <audio class="w-full" src={safeUrl(media.url, { kind: 'resource' })} controls preload="none" aria-label={`Song: ${item.title}`} data-testid="discover-detail-audio"></audio>
  </div>
{:else if media}
  <img class={cn('max-h-[70vh] w-full rounded-xl bg-muted object-contain', className)} src={safeUrl(media.url, { kind: 'resource' })} alt={label ?? item.title} data-testid="discover-detail-image" />
{/if}
