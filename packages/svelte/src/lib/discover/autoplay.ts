// discover/autoplay.ts — the action that plays a motion loop. The server HTML
// carries `muted loop playsinline` but never `autoplay`, so nothing moves
// before this runs. After mount the loop plays only while it is on screen
// (IntersectionObserver) and pauses when it scrolls away. `want` is the
// visitor's own choice from a pause/play toggle: null means "decide for me",
// which plays unless the visitor asks for reduced motion. Without
// IntersectionObserver nothing autoplays (the poster stays); an explicit
// `want: true` still plays. A new `src` on the same element restarts the
// loop. A refused play() (an autoplay policy) is ignored: the poster stays.

export interface LoopOptions {
  /** The loop's url; a change restarts playback. */
  src: string | null;
  /** The visitor's choice: true play, false pause, null play unless reduced motion. */
  want: boolean | null;
}

const reducedMotion = (): boolean => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false;

export function autoplayLoop(video: HTMLVideoElement, options: LoopOptions) {
  let opts = options;
  let visible = false;
  const Observer = globalThis.IntersectionObserver;

  function sync() {
    const on = Observer ? visible && (opts.want ?? !reducedMotion()) : opts.want === true;
    if (on) {
      video.muted = true;
      void video.play()?.catch(() => {});
    } else {
      video.pause();
    }
  }

  const observer = Observer
    ? new Observer((entries) => {
        visible = entries.at(-1)?.isIntersecting ?? false;
        sync();
      })
    : null;
  observer?.observe(video);
  if (!observer) sync();

  return {
    update(next: LoopOptions) {
      opts = next;
      sync();
    },
    destroy() {
      observer?.disconnect();
    },
  };
}
