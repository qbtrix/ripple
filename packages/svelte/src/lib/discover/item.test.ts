// discover/item.test.ts — the date and creator helpers in item.ts: absolute,
// fixed-locale UTC dates (the server and any browser print the same text, so
// hydration never rewrites a card), the "updated" rule (only when it is more
// than a day after the first publish), and avatar initials.
import { describe, expect, it } from 'vitest';
import { addedLabel, agentConnectors, agentInfo, creatorInitials, formatDiscoverDate, isStudioKind, lengthLabel, mediaFor, primaryFor, publishedDate, rendererFor, updatedDate, usageLabel } from './item.js';
import type { DiscoverItem } from './types.js';

const base: DiscoverItem = { id: 'a', kind: 'tool', mediaKind: null, title: 'A', desc: '', imageUrl: null, remixCount: 0, featured: false };

describe('formatDiscoverDate', () => {
  it('prints a short English date in UTC', () => {
    expect(formatDiscoverDate('2026-10-22T10:00:00Z')).toBe('Oct 22, 2026');
    // 23:30 UTC is the next day in IST and the previous evening in PST; UTC wins.
    expect(formatDiscoverDate('2026-10-22T23:30:00Z')).toBe('Oct 22, 2026');
    expect(formatDiscoverDate('2026-10-23T01:00:00+05:30')).toBe('Oct 22, 2026');
  });

  it('returns null for missing or unparseable input', () => {
    expect(formatDiscoverDate(null)).toBeNull();
    expect(formatDiscoverDate(undefined)).toBeNull();
    expect(formatDiscoverDate('')).toBeNull();
    expect(formatDiscoverDate('not a date')).toBeNull();
  });
});

describe('publishedDate and updatedDate', () => {
  it('publishes from createdAt, falling back to updatedAt', () => {
    expect(publishedDate({ ...base, createdAt: '2026-01-02T00:00:00Z', updatedAt: '2026-03-04T00:00:00Z' })).toBe('Jan 2, 2026');
    expect(publishedDate({ ...base, updatedAt: '2026-03-04T00:00:00Z' })).toBe('Mar 4, 2026');
    expect(publishedDate(base)).toBeNull();
  });

  it('shows an update only more than a day after the first publish', () => {
    const created = '2026-10-01T00:00:00Z';
    expect(updatedDate({ ...base, createdAt: created, updatedAt: '2026-10-01T20:00:00Z' })).toBeNull();
    expect(updatedDate({ ...base, createdAt: created, updatedAt: '2026-10-02T00:00:00Z' })).toBeNull();
    expect(updatedDate({ ...base, createdAt: created, updatedAt: '2026-10-02T00:00:01Z' })).toBe('Oct 2, 2026');
    expect(updatedDate({ ...base, updatedAt: '2026-10-09T00:00:00Z' })).toBeNull();
    expect(updatedDate({ ...base, createdAt: created, updatedAt: 'garbage' })).toBeNull();
  });
});

describe('creatorInitials', () => {
  it.each([
    ['Asha Rao', 'AR'],
    ['asha', 'A'],
    ['  Mary Ann  Lee ', 'ML'],
    ['', ''],
  ])('%s -> %s', (name, want) => {
    expect(creatorInitials(name)).toBe(want);
  });
});

describe('lengthLabel', () => {
  it('prints m:ss, and h:mm:ss past an hour', () => {
    expect(lengthLabel(12)).toBe('0:12');
    expect(lengthLabel(65.6)).toBe('1:06');
    expect(lengthLabel(600)).toBe('10:00');
    expect(lengthLabel(3725)).toBe('1:02:05');
  });

  it('is null when the length is unknown or junk', () => {
    for (const d of [undefined, null, 0, -3, Number.NaN, Number.POSITIVE_INFINITY]) expect(lengthLabel(d)).toBeNull();
  });
});

describe('motion and agent kinds', () => {
  const motion: DiscoverItem = { ...base, kind: 'motion', mediaKind: 'video', mediaUrl: 'https://cdn.example.com/loop.mp4' };
  const agent: DiscoverItem = { ...base, kind: 'agent' };

  it('motion is studio work and plays like a video', () => {
    expect(isStudioKind('motion')).toBe(true);
    expect(primaryFor(motion)).toEqual({ label: 'Use this recipe', href: null, needsAccount: true });
    expect(mediaFor(motion)).toEqual({ kind: 'video', url: 'https://cdn.example.com/loop.mp4' });
    expect(rendererFor(motion)).toBe('media');
  });

  it('an agent is not studio work: Chat with this agent through the remix path, its own renderer', () => {
    expect(isStudioKind('agent')).toBe(false);
    expect(primaryFor(agent)).toEqual({ label: 'Chat with this agent', short: 'Chat', href: null, needsAccount: true });
    expect(primaryFor({ ...agent, liveUrl: 'https://agent.example.com' })).toEqual({ label: 'Chat with this agent', short: 'Chat', href: null, needsAccount: true });
    expect(rendererFor(agent)).toBe('agent');
    expect(rendererFor({ ...agent, liveUrl: 'https://agent.example.com' })).toBe('agent');
  });
});

describe('agent helpers', () => {
  const agent: DiscoverItem = { ...base, kind: 'agent', remixCount: 3 };
  const withNeeds = (needs: unknown) => ({ ...agent, agent: { does: '', starters: [], sample: [], needs } as unknown as DiscoverItem['agent'] });

  it('agents count adds', () => {
    expect(addedLabel(0)).toBe('Not added yet');
    expect(addedLabel(1)).toBe('1 added');
    expect(addedLabel(1500)).toBe('1.5k added');
    expect(usageLabel(agent)).toBe('3 added');
    expect(usageLabel({ ...agent, kind: 'tool' })).toBe('3 remixes');
  });

  it('agentConnectors trims, drops blanks, caps at max and counts the rest', () => {
    expect(agentConnectors(withNeeds([' Gmail ', '', '  ', 'Slack']))).toEqual({ names: ['Gmail', 'Slack'], more: 0 });
    expect(agentConnectors(withNeeds(['a', 'b', 'c', 'd', 'e', 'f']))).toEqual({ names: ['a', 'b', 'c', 'd'], more: 2 });
    expect(agentConnectors(withNeeds(['a', 'b', 'c']), 2)).toEqual({ names: ['a', 'b'], more: 1 });
    expect(agentConnectors(withNeeds([]))).toEqual({ names: [], more: 0 });
    expect(agentConnectors(agent)).toEqual({ names: [], more: 0 });
  });

  it('agentConnectors is empty for any kind but agent', () => {
    expect(agentConnectors({ ...withNeeds(['Gmail']), kind: 'tool' })).toEqual({ names: [], more: 0 });
  });

  it('agentInfo fills a partial payload and drops an empty one', () => {
    const partial = { ...agent, agent: { does: null, needs: null, sample: [{ role: 'bot', text: ' Hi ' }, { role: 'user', text: null }, null] } as unknown as DiscoverItem['agent'] };
    expect(agentInfo(partial)).toEqual({ does: '', needs: [], starters: [], sample: [{ role: 'agent', text: 'Hi' }] });
    expect(agentInfo({ ...agent, agent: {} as DiscoverItem['agent'] })).toBeNull();
    expect(agentInfo(agent)).toBeNull();
    expect(agentInfo({ ...partial, kind: 'tool' })).toBeNull();
  });
});
