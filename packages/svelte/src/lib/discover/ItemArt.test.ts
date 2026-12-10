// discover/ItemArt.test.ts — the client half of ItemArt: a picture that fails
// to load drops to the tinted placeholder, and a new url gets its own try.
// The server markup is covered in discover.ssr.test.ts; this runs in the
// `client` vitest project because it needs a mounted <img> to fire error on.
// Also the motion loop: it starts muted after mount, never for a visitor who
// asks for reduced motion.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import { tick } from 'svelte';
import ItemArt from './ItemArt.svelte';

const base = { title: 'Alpha', tint: 'var(--ripple-accent)', initial: 'A' };

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('ItemArt onerror fallback', () => {
  it('drops to the placeholder when the picture fails, keeping the video badge', async () => {
    const { container } = render(ItemArt, { ...base, imageUrl: 'https://cdn.example.com/a.png', mediaKind: 'video' });
    const img = container.querySelector('img');
    expect(img).not.toBeNull();
    await fireEvent.error(img!);
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('[role="img"]')?.getAttribute('aria-label')).toBe('Preview of Alpha');
    expect(container.textContent).toContain('A');
    expect(container.querySelector('[data-testid="discover-video-badge"]')).not.toBeNull();
  });

  it('tries again when the url changes after a failure', async () => {
    const { container, rerender } = render(ItemArt, { ...base, imageUrl: 'https://cdn.example.com/a.png' });
    await fireEvent.error(container.querySelector('img')!);
    expect(container.querySelector('img')).toBeNull();
    await rerender({ ...base, imageUrl: 'https://cdn.example.com/b.png' });
    expect(container.querySelector('img')?.getAttribute('src')).toBe('https://cdn.example.com/b.png');
  });
});

type Observed = { cb: IntersectionObserverCallback; disconnect: ReturnType<typeof vi.fn> };
let observers: Observed[] = [];

/** Stubs matchMedia, IntersectionObserver (unless `io` is false) and the media calls, which fire play/pause events. */
function stubMedia({ reduce = false, io = true } = {}) {
  vi.stubGlobal('matchMedia', (q: string) => ({ matches: reduce && q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} }));
  observers = [];
  if (io) {
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        disconnect = vi.fn();
        constructor(cb: IntersectionObserverCallback) {
          observers.push({ cb, disconnect: this.disconnect });
        }
        observe() {}
      },
    );
  } else {
    vi.stubGlobal('IntersectionObserver', undefined);
  }
  const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(function (this: HTMLMediaElement) {
    this.dispatchEvent(new Event('play'));
    return Promise.resolve();
  });
  const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(function (this: HTMLMediaElement) {
    this.dispatchEvent(new Event('pause'));
  });
  return { play, pause };
}

const inView = (isIntersecting: boolean) => {
  for (const o of observers) o.cb([{ isIntersecting } as IntersectionObserverEntry], {} as IntersectionObserver);
};

const toggle = (c: HTMLElement) => c.querySelector<HTMLButtonElement>('[data-testid="discover-loop-toggle"]')!;

describe('ItemArt motion loop', () => {
  const motion = { ...base, imageUrl: 'https://cdn.example.com/p.jpg', mediaKind: 'video' as const, kind: 'motion' as const, mediaUrl: 'https://cdn.example.com/m.mp4', alt: 'Waves at dusk' };

  it('plays muted only while on screen', async () => {
    const { play, pause } = stubMedia();
    const { container } = render(ItemArt, motion);
    const v = container.querySelector('video')!;
    expect(v.loop).toBe(true);
    expect(v.getAttribute('aria-label')).toBe('Waves at dusk');
    expect(play).not.toHaveBeenCalled();
    inView(true);
    expect(v.muted).toBe(true);
    expect(play).toHaveBeenCalledTimes(1);
    await tick();
    expect(toggle(container).getAttribute('aria-label')).toBe('Pause loop');
    inView(false);
    expect(pause).toHaveBeenCalled();
  });

  it('the toggle pauses and plays the loop', async () => {
    const { play, pause } = stubMedia();
    const { container } = render(ItemArt, motion);
    inView(true);
    await tick();
    await fireEvent.click(toggle(container));
    expect(pause).toHaveBeenCalled();
    expect(toggle(container).getAttribute('aria-label')).toBe('Play loop');
    play.mockClear();
    await fireEvent.click(toggle(container));
    expect(play).toHaveBeenCalledTimes(1);
    expect(toggle(container).getAttribute('aria-label')).toBe('Pause loop');
  });

  it('stays on the poster for reduced motion until the visitor presses play', async () => {
    const { play } = stubMedia({ reduce: true });
    const { container } = render(ItemArt, motion);
    inView(true);
    expect(container.querySelector('video')?.getAttribute('poster')).toBe('https://cdn.example.com/p.jpg');
    expect(play).not.toHaveBeenCalled();
    expect(toggle(container).getAttribute('aria-label')).toBe('Play loop');
    await fireEvent.click(toggle(container));
    expect(play).toHaveBeenCalledTimes(1);
  });

  it('without IntersectionObserver it leaves the poster', () => {
    const { play } = stubMedia({ io: false });
    render(ItemArt, motion);
    expect(play).not.toHaveBeenCalled();
  });

  it('restarts when the same element gets a new loop, and disconnects on destroy', async () => {
    const { play } = stubMedia();
    const { container, rerender, unmount } = render(ItemArt, motion);
    inView(true);
    play.mockClear();
    await rerender({ ...motion, mediaUrl: 'https://cdn.example.com/n.mp4' });
    expect(container.querySelector('video')?.getAttribute('src')).toBe('https://cdn.example.com/n.mp4');
    expect(play).toHaveBeenCalledTimes(1);
    unmount();
    expect(observers[0].disconnect).toHaveBeenCalled();
  });
});

describe('ItemArt agent chat art', () => {
  const agent = { does: 'Sorts mail.', starters: [], needs: ['Gmail'], sample: [{ role: 'user' as const, text: 'Hi' }, { role: 'agent' as const, text: 'Hello' }] };

  it('a broken avatar inside the art drops to the monogram, and the art stays one named image', async () => {
    const { container } = render(ItemArt, { ...base, kind: 'agent', imageUrl: 'https://cdn.example.com/a.png', agent });
    const art = container.querySelector('[data-testid="discover-agent-art"]');
    expect(art?.getAttribute('role')).toBe('img');
    expect(art?.getAttribute('aria-label')).toBe('Sample chat with Alpha');
    await fireEvent.error(container.querySelector('img')!);
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('[data-testid="discover-agent-monogram"]')?.textContent).toBe('A');
  });

  it("the maker's alt names the art", () => {
    const { container } = render(ItemArt, { ...base, kind: 'agent', imageUrl: null, agent, alt: 'A robot sorting letters' });
    expect(container.querySelector('[data-testid="discover-agent-art"]')?.getAttribute('aria-label')).toBe('A robot sorting letters');
  });
});
