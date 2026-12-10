// discover/autoplay.ts — the action that starts a motion loop. The server
// HTML carries `muted loop playsinline` but never `autoplay`, so nothing moves
// before this runs; here, after mount, the video plays only when the visitor
// has not asked for reduced motion. Those visitors keep the poster (and the
// detail view's controls). A refused play() (a browser autoplay policy) is
// ignored: the poster stays.

export function autoplayLoop(video: HTMLVideoElement): void {
  if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return;
  video.muted = true;
  void video.play()?.catch(() => {});
}
