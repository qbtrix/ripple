// discover/discover.ssr.test.ts — static-safety contract for the Discover card
// set: every component renders its picture, media source and links through
// `svelte/server` with no hydration, the path a prerendered public catalogue
// page takes, and that only http(s) urls reach a src or an action href. Runs in
// the `ssr` vitest project. Also pins the pure item rules: itemHref's routes,
// isPlainClick, primaryFor, rendererFor, the usage labels and the placeholder
// palette.
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import DetailMedia from './DetailMedia.svelte';
import DiscoverRow from './DiscoverRow.svelte';
import DiscoverTile from './DiscoverTile.svelte';
import ItemArt from './ItemArt.svelte';
import { CARD_PALETTE, tintFor } from './art.js';
import { isPlainClick, itemHref, LEGACY_ITEM_PREFIXES } from './href.js';
import { primaryFor, remixLabel, rendererFor, showUsage, usageLabel, usedLabel } from './item.js';
import type { DiscoverItem } from './types.js';

const tool: DiscoverItem = {
  id: 'tool-1',
  slug: 'invoice-maker',
  kind: 'tool',
  mediaKind: null,
  title: 'Invoice maker',
  desc: 'Bill a client in a minute.',
  imageUrl: 'https://cdn.example.com/invoice.png',
  liveUrl: 'https://invoice.example.com',
  remixCount: 1200,
  featured: true,
};

const video: DiscoverItem = {
  id: 'vid-1',
  kind: 'video',
  mediaKind: 'video',
  title: 'Sunset loop',
  desc: 'Eight seconds of sky.',
  imageUrl: 'https://cdn.example.com/sunset.jpg',
  mediaUrl: 'https://cdn.example.com/sunset.mp4',
  remixCount: 3,
  featured: false,
};

const song: DiscoverItem = { ...video, id: 'song-1', kind: 'music', mediaKind: 'audio', title: 'Lo-fi walk', imageUrl: null, mediaUrl: 'https://cdn.example.com/walk.mp3' };

describe('discover card set — SSR static safety', () => {
  it('DiscoverTile bakes the image, the links and the labels into server markup', () => {
    const { body } = render(DiscoverTile, { props: { item: tool, href: '/free-tools/invoice-maker' } });
    expect(body).toContain('<img');
    expect(body).toContain('src="https://cdn.example.com/invoice.png"');
    expect(body).toContain('loading="lazy"');
    expect(body).toContain('href="/free-tools/invoice-maker"');
    expect(body).toContain('href="https://invoice.example.com/"');
    expect(body).toMatch(/<a [^>]*href="https:\/\/invoice\.example\.com\/"[^>]*rel="nofollow ugc noopener noreferrer"/);
    expect(body).toMatch(/<a [^>]*href="https:\/\/invoice\.example\.com\/"[^>]*target="_blank"/);
    expect(body).not.toMatch(/<a [^>]*href="\/free-tools\/invoice-maker"[^>]*rel=/);
    expect(body).not.toMatch(/<a [^>]*href="\/free-tools\/invoice-maker"[^>]*target=/);
    expect(body).toContain('Invoice maker');
    expect(body).toContain('Staff pick');
    expect(body).toContain('1.2k remixes');
    expect(body).toContain('>Use<');
  });

  it.each([DiscoverTile, DiscoverRow])('target and rel pass through to the art and title links', (Component) => {
    const { body } = render(Component, { props: { item: { ...tool, liveUrl: null }, href: 'https://pocketpaw.xyz/free-tools/invoice-maker', target: '_blank', rel: 'noopener' } });
    const links = body.match(/<a [^>]*>/g) ?? [];
    expect(links).toHaveLength(2);
    for (const a of links) {
      expect(a).toContain('href="https://pocketpaw.xyz/free-tools/invoice-maker"');
      expect(a).toContain('target="_blank"');
      expect(a).toContain('rel="noopener"');
    }
  });

  it('DiscoverTile without href renders no page link, and without callbacks no buttons', () => {
    const { body } = render(DiscoverTile, { props: { item: { ...tool, liveUrl: null, featured: false } } });
    expect(body).not.toContain('<a ');
    expect(body).not.toContain('<button');
    expect(body).toContain('Invoice maker');
  });

  it('DiscoverTile draws the tinted initial when there is no picture', () => {
    const { body } = render(DiscoverTile, { props: { item: { ...tool, imageUrl: null } } });
    expect(body).not.toContain('<img');
    expect(body).toContain('>I<');
    expect(body).toContain('--art-tint: var(--ripple-');
  });

  it('DiscoverRow bakes the image and the links into server markup', () => {
    const { body } = render(DiscoverRow, { props: { item: video, href: '/discover/vid-1' } });
    expect(body).toContain('src="https://cdn.example.com/sunset.jpg"');
    expect(body).toContain('href="/discover/vid-1"');
    expect(body).toContain('discover-video-badge');
    expect(body).toContain('3 used');
    expect(body).toContain('role="listitem"');
  });

  it('ItemArt prints a lazy <img> or the music cover', () => {
    const img = render(ItemArt, { props: { imageUrl: 'https://cdn.example.com/a.png', title: 'A', tint: 'var(--ripple-accent)', initial: 'A' } }).body;
    expect(img).toContain('<img');
    expect(img).toContain('alt="Preview of A"');
    const cover = render(ItemArt, { props: { imageUrl: null, title: 'S', mediaKind: 'audio', tint: 'var(--ripple-accent)', initial: 'S' } }).body;
    expect(cover).toContain('discover-music-cover');
    expect(cover).toContain('<svg');
  });

  it('ItemArt keeps the play badge on a video with no poster and does not claim one', () => {
    const { body } = render(ItemArt, { props: { imageUrl: null, title: 'Clip', mediaKind: 'video', tint: 'var(--ripple-accent)', initial: 'C' } });
    expect(body).toContain('discover-video-badge');
    expect(body).not.toContain('<img');
    expect(body).toContain('aria-label="Preview of Clip"');
    expect(body).not.toContain('Video poster');
  });

  it.each(['javascript:alert(1)', 'data:image/png;base64,AAAA', '//evil.example.com/a.png', '/relative.png'])('a non-http preview %s renders the placeholder, not an <img>', (imageUrl) => {
    const { body } = render(DiscoverTile, { props: { item: { ...tool, imageUrl } } });
    expect(body).not.toContain('<img');
    expect(body).not.toContain(imageUrl);
    expect(body).toContain('>I<');
  });

  it('DetailMedia drops a non-http poster but keeps the video', () => {
    const { body } = render(DetailMedia, { props: { item: { ...video, imageUrl: 'data:image/png;base64,AAAA' } } });
    expect(body).toContain('<video');
    expect(body).not.toContain('poster=');
  });

  it('DetailMedia renders video, audio and image with src in the markup', () => {
    const v = render(DetailMedia, { props: { item: video } }).body;
    expect(v).toContain('<video');
    expect(v).toContain('src="https://cdn.example.com/sunset.mp4"');
    expect(v).toContain('poster="https://cdn.example.com/sunset.jpg"');
    expect(v).toContain('controls');
    const a = render(DetailMedia, { props: { item: song } }).body;
    expect(a).toContain('<audio');
    expect(a).toContain('src="https://cdn.example.com/walk.mp3"');
    expect(a).toContain('discover-music-cover');
    const i = render(DetailMedia, { props: { item: { ...video, kind: 'image', mediaKind: 'image', mediaUrl: 'https://cdn.example.com/full.png' } } }).body;
    expect(i).toContain('<img');
    expect(i).toContain('src="https://cdn.example.com/full.png"');
    expect(render(DetailMedia, { props: { item: tool } }).body).not.toMatch(/<(img|video|audio)/);
  });

  it('DetailMedia drops a non-http media url', () => {
    const { body } = render(DetailMedia, { props: { item: { ...video, mediaUrl: 'javascript:alert(1)' } } });
    expect(body).not.toContain('<video');
  });
});

const motion: DiscoverItem = {
  ...video,
  id: 'motion-1',
  kind: 'motion',
  title: 'Rain on glass',
  imageUrl: 'https://cdn.example.com/rain.jpg',
  mediaUrl: 'https://cdn.example.com/rain.mp4',
  durationS: 12,
  width: 1080,
  height: 1920,
  alt: 'Raindrops sliding down a window at night',
};

describe('motion, length, size and alt text', () => {
  it('DiscoverTile draws a motion item as a silent loop with its badges and alt text', () => {
    const { body } = render(DiscoverTile, { props: { item: motion, href: '/discover/motion-1' } });
    expect(body).toMatch(/<video[^>]*src="https:\/\/cdn\.example\.com\/rain\.mp4"/);
    expect(body).toMatch(/<video[^>]*\smuted(?=[\s=>])/);
    expect(body).toMatch(/<video[^>]*\sloop(?=[\s=>])/);
    expect(body).toMatch(/<video[^>]*\splaysinline(?=[\s=>])/);
    expect(body).toContain('poster="https://cdn.example.com/rain.jpg"');
    // Autoplay starts after hydration, so reduced-motion visitors never get it from the HTML.
    expect(body).not.toMatch(/<video[^>]*\sautoplay(?=[\s=>])/);
    expect(body).toContain('Raindrops sliding down a window at night');
    expect(body).toContain('discover-motion-badge');
    expect(body).toContain('>Motion<');
    expect(body).toContain('>0:12<');
    expect(body).toContain('aspect-ratio: 1080 / 1920');
  });

  it('DetailMedia plays a motion item muted, looped and inline, with controls', () => {
    const { body } = render(DetailMedia, { props: { item: motion } });
    expect(body).toMatch(/<video[^>]*\smuted(?=[\s=>])/);
    expect(body).toMatch(/<video[^>]*\sloop(?=[\s=>])/);
    expect(body).toMatch(/<video[^>]*\splaysinline(?=[\s=>])/);
    expect(body).toMatch(/<video[^>]*\scontrols(?=[\s=>])/);
    expect(body).not.toMatch(/<video[^>]*\sautoplay(?=[\s=>])/);
    expect(body).toContain('poster="https://cdn.example.com/rain.jpg"');
    expect(body).toContain('aria-label="Raindrops sliding down a window at night"');
  });

  it('DetailMedia keeps a plain video unlooped and unmuted', () => {
    const { body } = render(DetailMedia, { props: { item: video } });
    expect(body).not.toMatch(/<video[^>]*\sloop(?=[\s=>])/);
    expect(body).not.toMatch(/<video[^>]*\smuted(?=[\s=>])/);
  });

  it('a video shows its length beside the play badge; unknown length shows none', () => {
    const withLength = render(DiscoverTile, { props: { item: { ...video, durationS: 72 } } }).body;
    expect(withLength).toContain('>1:12<');
    expect(withLength).toContain('discover-video-badge');
    expect(withLength).not.toContain('discover-motion-badge');
    expect(render(DiscoverTile, { props: { item: video } }).body).not.toContain('discover-length-badge');
  });

  it('the maker alt text wins over the built one; without it the old alt stays', () => {
    expect(render(DiscoverTile, { props: { item: { ...video, alt: 'An orange sky over the sea' } } }).body).toContain('alt="An orange sky over the sea"');
    expect(render(DiscoverTile, { props: { item: video } }).body).toContain('alt="Video poster for Sunset loop"');
    expect(render(DetailMedia, { props: { item: { ...video, kind: 'image', mediaKind: 'image', mediaUrl: 'https://cdn.example.com/full.png', alt: 'A red kite' } } }).body).toContain('alt="A red kite"');
  });

  it('a tile keeps 16:9 unless both sides are known', () => {
    expect(render(DiscoverTile, { props: { item: { ...video, width: 800 } } }).body).not.toContain('aspect-ratio:');
    expect(render(DiscoverTile, { props: { item: { ...video, width: 800, height: 0 } } }).body).not.toContain('aspect-ratio:');
    expect(render(DiscoverTile, { props: { item: { ...video, width: 800, height: 600 } } }).body).toContain('aspect-ratio: 800 / 600');
  });

  it('a motion tile has a pause/play button outside the art link', () => {
    const { body } = render(DiscoverTile, { props: { item: motion, href: '/discover/motion-1' } });
    expect(body).toMatch(/<button[^>]*aria-label="Play loop"/);
    // The art link is an empty overlay, so the button is never inside it.
    expect(body).toMatch(/<a [^>]*href="\/discover\/motion-1"[^>]*aria-hidden="true"[^>]*><\/a>/);
    expect(render(DiscoverTile, { props: { item: video } }).body).not.toContain('discover-loop-toggle');
  });

  it('clamps an extreme size to 1:3 .. 3:1', () => {
    expect(render(DiscoverTile, { props: { item: { ...video, width: 100, height: 1000 } } }).body).toContain('aspect-ratio: 1 / 3');
    expect(render(DiscoverTile, { props: { item: { ...video, width: 4000, height: 500 } } }).body).toContain('aspect-ratio: 3 / 1');
  });

  it('a motion item with a non-http media url falls back to the poster', () => {
    const { body } = render(DiscoverTile, { props: { item: { ...motion, mediaUrl: 'javascript:alert(1)' } } });
    expect(body).not.toContain('<video');
    expect(body).toContain('<img');
    expect(body).toContain('discover-motion-badge');
  });

  it('an agent with a sample chat draws it as art: the exchange, the avatar and generic connector marks', () => {
    const agent: DiscoverItem = {
      ...tool,
      kind: 'agent',
      liveUrl: null,
      imageUrl: 'https://cdn.example.com/avatar.png',
      agent: {
        does: 'Sorts the inbox.',
        starters: ['Sort today'],
        needs: ['Gmail', 'Google Calendar', 'Slack', 'Notion', 'Linear'],
        sample: [
          { role: 'user', text: 'What needs me <today>?' },
          { role: 'agent', text: 'Three emails need a reply.' },
        ],
      },
    };
    const { body } = render(DiscoverTile, { props: { item: agent, remixHref: '/app/add/x' } });
    // The art runs from its frame to the tile's title.
    const art = body.slice(body.indexOf('data-testid="discover-agent-art"'), body.indexOf('<h3'));
    expect(art.length).toBeGreaterThan(100);
    // One image to assistive tech, named for the agent; the bubble text is decoration (the real text is in the tile and page).
    expect(body).toMatch(/role="img"[^>]*aria-label="Sample chat with Invoice maker"[^>]*data-testid="discover-agent-art"/);
    expect(art).toContain('aria-hidden="true"');
    expect(art).toContain('What needs me &lt;today>?');
    expect(art).toContain('Three emails need a reply.');
    expect(art).toContain('data-glyph="mail"');
    expect(art).toContain('data-glyph="calendar"');
    expect(art).toContain('data-glyph="chat"');
    expect(art).toContain('data-glyph="doc"');
    expect(art).toContain('+1');
    // The avatar inside is decoration, and no brand mark or colour is drawn.
    expect(art).toMatch(/<img[^>]*alt=""/);
    expect(art).not.toMatch(/#[0-9a-f]{6}/i);
    expect(body).not.toContain('discover-agent-monogram');
  });

  it('an agent with only what it does still gets the art; one with nothing keeps the plain avatar', () => {
    const base: DiscoverItem = { ...tool, kind: 'agent', liveUrl: null, imageUrl: null };
    const doesOnly = render(DiscoverTile, { props: { item: { ...base, agent: { does: 'Plans trips.', starters: [], needs: [], sample: [] } } } }).body;
    expect(doesOnly).toContain('data-testid="discover-agent-art"');
    expect(doesOnly).toContain('Plans trips.');
    expect(doesOnly).not.toContain('data-glyph=');
    const empty = render(DiscoverTile, { props: { item: { ...base, agent: null } } }).body;
    expect(empty).not.toContain('discover-agent-art');
    expect(empty).toContain('discover-agent-monogram');
  });

  it('a list row keeps the small avatar, not the chat art', () => {
    const item: DiscoverItem = { ...tool, kind: 'agent', liveUrl: null, agent: { does: 'Plans trips.', starters: [], needs: [], sample: [] } };
    expect(render(DiscoverRow, { props: { item } }).body).not.toContain('discover-agent-art');
  });

  it('an agent tile shows its avatar, its line and up to four connectors', () => {
    const agent: DiscoverItem = {
      ...tool,
      kind: 'agent',
      liveUrl: null,
      imageUrl: 'https://cdn.example.com/avatar.png',
      agent: { does: 'Sorts the inbox.', starters: [], needs: ['Gmail', 'Slack', 'Notion', 'Drive', 'Calendar', 'Linear'], sample: [] },
    };
    const { body } = render(DiscoverTile, { props: { item: agent, remixHref: '/app/add/x' } });
    expect(body).toContain('discover-agent-avatar');
    expect(body).toContain('src="https://cdn.example.com/avatar.png"');
    expect(body).toContain('Bill a client in a minute.');
    expect(body).toContain('Gmail · Slack · Notion · Drive');
    expect(body).toContain('+2');
    expect(body).not.toContain('Calendar');
    expect(body).toContain('Chat with this agent');
    // A narrow tile shows the short word; the accessible name stays whole.
    expect(body).toMatch(/aria-label="Chat with this agent Invoice maker"/);
    expect(body).toMatch(/@max-\[10rem\]\/tile:hidden[^>]*>Chat with this agent</);
    expect(body).toMatch(/@max-\[10rem\]\/tile:inline[^>]*>Chat</);
    expect(body).not.toContain('aria-label="Remix ');
    const row = render(DiscoverRow, { props: { item: agent } }).body;
    expect(row).toContain('Gmail · Slack · Notion · Drive');
  });

  it('an agent with no picture gets a neutral monogram; a bad avatar url never reaches src', () => {
    const agent: DiscoverItem = { ...tool, kind: 'agent', liveUrl: null, imageUrl: null };
    const blank = render(DiscoverTile, { props: { item: agent } }).body;
    expect(blank).toContain('discover-agent-monogram');
    expect(blank).not.toContain('<img');
    const bad = render(DiscoverTile, { props: { item: { ...agent, imageUrl: 'javascript:alert(1)' } } }).body;
    expect(bad).not.toContain('javascript:');
    expect(bad).toContain('discover-agent-monogram');
  });
});

describe('DiscoverTile for a song', () => {
  it('draws the music cover and the used label', () => {
    const { body } = render(DiscoverTile, { props: { item: { ...song, remixCount: 1 } } });
    expect(body).toContain('discover-music-cover');
    expect(body).toContain('aria-label="Song cover for Lo-fi walk"');
    expect(body).toContain('1 used');
    expect(body).not.toContain('<img');
  });
});

describe('item rules', () => {
  it('primaryFor drops a liveUrl that is not http(s)', () => {
    for (const liveUrl of ['javascript:alert(1)', '//evil.example.com', 'data:text/html,hi', '/relative']) {
      expect(primaryFor({ ...tool, liveUrl })).toBeNull();
    }
    expect(primaryFor(tool)).toEqual({ label: 'Use', href: 'https://invoice.example.com/', needsAccount: false });
    expect(primaryFor({ ...tool, kind: 'game' })?.label).toBe('Play');
  });

  it('labels read right at 0 and 1', () => {
    expect(remixLabel(0)).toBe('No remixes yet');
    expect(remixLabel(1)).toBe('1 remix');
    expect(remixLabel(2)).toBe('2 remixes');
    expect(usedLabel(0)).toBe('Not used yet');
    expect(usedLabel(1)).toBe('1 used');
    expect(usedLabel(1500)).toBe('1.5k used');
    expect(usageLabel({ ...song, remixCount: 0 })).toBe('Not used yet');
    expect(usageLabel({ ...tool, remixCount: 1 })).toBe('1 remix');
  });

  it('tintFor is stable, coloured and never neutral', () => {
    expect(tintFor('abc')).toBe(tintFor('abc'));
    expect(CARD_PALETTE).not.toContain('var(--ripple-muted-foreground)');
    for (const id of ['a', 'b', 'c', 'd', 'e', 'f', 'tool-1', 'vid-1']) expect(CARD_PALETTE).toContain(tintFor(id));
  });
});

describe('itemHref', () => {
  it('routes every kind to /discover/<slug>', () => {
    expect(itemHref('tool', 'invoice-maker')).toBe('/discover/invoice-maker');
    expect(itemHref('game', 'snake')).toBe('/discover/snake');
    expect(itemHref('site', 'dentist')).toBe('/discover/dentist');
    expect(itemHref('video', 'vid-1')).toBe('/discover/vid-1');
    expect(itemHref('music', 'a b')).toBe('/discover/a%20b');
    expect(itemHref('tool', '../x?y')).toBe('/discover/..%2Fx%3Fy');
  });

  it('keeps the old folders for redirects', () => {
    expect(LEGACY_ITEM_PREFIXES).toEqual({ tool: '/free-tools/', game: '/play/', site: '/templates/' });
  });
});

describe('isPlainClick', () => {
  const click = { button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, defaultPrevented: false };
  it('takes a plain left click only', () => {
    expect(isPlainClick(click)).toBe(true);
    for (const patch of [{ button: 1 }, { metaKey: true }, { ctrlKey: true }, { shiftKey: true }, { altKey: true }, { defaultPrevented: true }]) {
      expect(isPlainClick({ ...click, ...patch })).toBe(false);
    }
  });
});

describe('rendererFor and showUsage', () => {
  it('picks media for playable studio items, frame for live pages, art otherwise', () => {
    expect(rendererFor(video)).toBe('media');
    expect(rendererFor(song)).toBe('media');
    expect(rendererFor({ ...video, mediaUrl: null })).toBe('art');
    expect(rendererFor({ ...video, mediaUrl: 'javascript:alert(1)' })).toBe('art');
    expect(rendererFor(tool)).toBe('frame');
    expect(rendererFor({ ...tool, kind: 'game' })).toBe('frame');
    expect(rendererFor({ ...tool, kind: 'site' })).toBe('frame');
    expect(rendererFor({ ...tool, liveUrl: null })).toBe('art');
    expect(rendererFor({ ...tool, liveUrl: 'data:text/html,hi' })).toBe('art');
    expect(rendererFor({ ...tool, kind: 'podcast' as DiscoverItem['kind'] })).toBe('art');
  });

  it('showUsage is false at zero and for junk counts', () => {
    expect(showUsage({ ...tool, remixCount: 0 })).toBe(false);
    expect(showUsage({ ...tool, remixCount: Number.NaN })).toBe(false);
    expect(showUsage({ ...tool, remixCount: 1 })).toBe(true);
  });

  it('cards drop the usage line at zero', () => {
    for (const C of [DiscoverTile, DiscoverRow]) {
      const { body } = render(C, { props: { item: { ...tool, remixCount: 0 } } });
      expect(body).not.toContain('No remixes yet');
    }
  });
});

describe('remixHref — Remix as a link (the website)', () => {
  const site: DiscoverItem = { ...tool, id: 'site-1', slug: 'bright-smile', kind: 'site', title: 'Bright Smile', liveUrl: 'https://bright.pawsites.workers.dev' };
  const remixHref = 'https://app.example.com/remix/bright-smile';

  it.each([DiscoverTile, DiscoverRow])('a site card gets Claim as a link with only remixHref', (C) => {
    const { body } = render(C, { props: { item: site, remixHref } });
    expect(body).toMatch(/<a [^>]*href="https:\/\/app\.example\.com\/remix\/bright-smile"[^>]*>(<!---->)?Claim(<!---->)?<\/a>/);
    expect(body).not.toMatch(/<button[^>]*>Claim/);
  });

  it.each([DiscoverTile, DiscoverRow])('a studio card gets Use this recipe as a link', (C) => {
    const { body } = render(C, { props: { item: video, remixHref: 'https://app.example.com/remix/vid-1' } });
    expect(body).toMatch(/<a [^>]*href="https:\/\/app\.example\.com\/remix\/vid-1"[^>]*>(<!---->)?Use this recipe(<!---->)?<\/a>/);
  });

  it('remixHref wins over onremix for the primary', () => {
    const { body } = render(DiscoverTile, { props: { item: site, remixHref, onremix: () => {} } });
    expect(body).toMatch(/<a [^>]*>(<!---->)?Claim(<!---->)?<\/a>/);
    expect(body).not.toMatch(/<button[^>]*>Claim/);
  });

  it('a tool keeps its live Use link and gets the Remix icon as a link', () => {
    const { body } = render(DiscoverTile, { props: { item: tool, remixHref: 'https://app.example.com/remix/invoice-maker' } });
    expect(body).toContain('>Use<');
    expect(body).toMatch(/<a [^>]*href="https:\/\/app\.example\.com\/remix\/invoice-maker"[^>]*aria-label="Remix Invoice maker"|<a [^>]*aria-label="Remix Invoice maker"[^>]*href="https:\/\/app\.example\.com\/remix\/invoice-maker"/);
  });

  it('an unsafe remixHref renders no remix link and no Claim without onremix', () => {
    const { body } = render(DiscoverTile, { props: { item: site, remixHref: 'javascript:alert(1)' } });
    expect(body).not.toContain('javascript:');
    expect(body).not.toContain('Claim');
  });
});
