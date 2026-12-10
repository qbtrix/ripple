// discover/item.ts — what a tile, a row or the detail view derives from a
// DiscoverItem: the studio flag, the usage line (and whether to show it), the
// playable media, the primary action, which renderer the detail uses, and a
// video or loop's length (lengthLabel: "0:12"). Pure functions, so the
// components stay props-in markup-out and the rules are testable without a
// DOM. Only http(s) urls survive into an href or a src.

import type { DiscoverItem, DiscoverMediaKind } from './types.js';

export interface DiscoverPrimary {
  label: 'Use' | 'Play' | 'Claim' | 'Use this recipe' | 'Add to Paw OS';
  /** Opens in a new tab when set. */
  href: string | null;
  needsAccount: boolean;
}

export const isStudioKind = (kind: DiscoverItem['kind']): boolean =>
  kind === 'image' || kind === 'video' || kind === 'motion' || kind === 'music';

export function httpUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  try {
    const u = new URL(raw);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : null;
  } catch {
    return null;
  }
}

const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });

export function remixLabel(count: number): string {
  if (!Number.isFinite(count) || count <= 0) return 'No remixes yet';
  if (count === 1) return '1 remix';
  return `${compact.format(count).toLowerCase()} remixes`;
}

/** Studio listings count recipe opens, not copies. */
export function usedLabel(count: number): string {
  if (!Number.isFinite(count) || count <= 0) return 'Not used yet';
  return `${compact.format(count).toLowerCase()} used`;
}

export const usageLabel = (item: DiscoverItem): string =>
  isStudioKind(item.kind) ? usedLabel(item.remixCount) : remixLabel(item.remixCount);

/** False at zero, so a card can drop "No remixes yet" instead of printing it. */
export const showUsage = (item: DiscoverItem): boolean => Number.isFinite(item.remixCount) && item.remixCount > 0;

export function mediaFor(item: DiscoverItem): { kind: DiscoverMediaKind; url: string } | null {
  const url = isStudioKind(item.kind) ? httpUrl(item.mediaUrl) : null;
  return url && item.mediaKind ? { kind: item.mediaKind, url } : null;
}

export function primaryFor(item: DiscoverItem): DiscoverPrimary | null {
  if (isStudioKind(item.kind)) return { label: 'Use this recipe', href: null, needsAccount: true };
  if (item.kind === 'site') return { label: 'Claim', href: null, needsAccount: true };
  if (item.kind === 'agent') return { label: 'Add to Paw OS', href: null, needsAccount: true };
  const href = httpUrl(item.liveUrl);
  if (!href) return null;
  return { label: item.kind === 'game' ? 'Play' : 'Use', href, needsAccount: false };
}

/** How the detail view shows an item: the studio player, the live page in a
 *  frame, an agent (its avatar and its block), or the picture. Unknown kinds
 *  and items with nothing to play get the art. */
export type DiscoverRenderer = 'media' | 'frame' | 'agent' | 'art';

export function rendererFor(item: DiscoverItem): DiscoverRenderer {
  if (isStudioKind(item.kind)) return mediaFor(item) ? 'media' : 'art';
  if (item.kind === 'agent') return 'agent';
  if (item.kind === 'site' || item.kind === 'game' || item.kind === 'tool') return httpUrl(item.liveUrl) ? 'frame' : 'art';
  return 'art';
}

/** Up to `max` connector names for a card, and how many more there are. */
export function agentConnectors(item: DiscoverItem, max = 4): { names: string[]; more: number } {
  const all = (item.agent?.needs ?? []).map((n) => n.trim()).filter(Boolean);
  return { names: all.slice(0, max), more: Math.max(0, all.length - max) };
}

/** "0:12", "1:05:03": a video or motion loop's length; null when unknown or junk. */
export function lengthLabel(seconds: number | null | undefined): string | null {
  if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds <= 0) return null;
  const total = Math.max(1, Math.round(seconds));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const ss = String(total % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}

const dateFormat = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

function toTime(iso: string | null | undefined): number | null {
  if (!iso) return null;
  const t = Date.parse(iso);
  return Number.isFinite(t) ? t : null;
}

/** "Oct 22, 2026" for an ISO timestamp, the same on every machine; null when absent or unparseable. */
export function formatDiscoverDate(iso: string | null | undefined): string | null {
  const t = toTime(iso);
  return t === null ? null : dateFormat.format(t);
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** When the item was first published: `createdAt`, else the last publish. */
export const publishedDate = (item: DiscoverItem): string | null => formatDiscoverDate(item.createdAt ?? item.updatedAt);

/** The update date, only when it is more than a day after the first publish. */
export function updatedDate(item: DiscoverItem): string | null {
  const created = toTime(item.createdAt);
  const updated = toTime(item.updatedAt);
  if (created === null || updated === null || updated - created <= DAY_MS) return null;
  return formatDiscoverDate(item.updatedAt);
}

/** Up to two initials for an avatar fallback: "Asha Rao" -> "AR", "asha" -> "A". */
export function creatorInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? [parts[0], parts[parts.length - 1]] : parts;
  return letters.map((p) => Array.from(p)[0]?.toUpperCase() ?? '').join('');
}
