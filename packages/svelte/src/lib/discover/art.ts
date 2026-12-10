// discover/art.ts — art rules for Discover items. A picture-less item gets a
// stable tint picked from the id and the title's initial; both are total, and
// every tint is a coloured theme token (no neutral, which would read as a
// loading frame), so the placeholder re-themes with the page. An agent's art is
// drawn from its own listing: agentPreview picks the one exchange to show
// (sample, else a starter, else what it does) and connectorGlyph maps a
// connector name to a generic glyph. Never a brand logo or brand colour: the
// glyph says what kind of thing it connects to, the tile text names it.

import type { DiscoverAgent } from './types.js';

export const CARD_PALETTE = [
  'var(--ripple-success)',
  'var(--ripple-accent)',
  'var(--ripple-warning)',
  'var(--ripple-error)',
  'var(--ripple-info)',
  'var(--ripple-info-text)',
] as const;

export function tintFor(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) | 0;
  return CARD_PALETTE[Math.abs(hash) % CARD_PALETTE.length];
}

export function initialFor(title: string): string {
  return (title.trim().charAt(0) || '?').toUpperCase();
}


/** The one exchange an agent's art shows, or null when there is nothing to say. */
export function agentPreview(info: DiscoverAgent | null): { ask: string | null; reply: string | null } | null {
  if (!info) return null;
  const firstUser = info.sample.findIndex((m) => m.role === 'user');
  const ask = firstUser >= 0 ? info.sample[firstUser].text : (info.sample.length ? null : (info.starters[0] ?? null));
  const after = firstUser >= 0 ? info.sample.slice(firstUser + 1) : info.sample;
  const reply = after.find((m) => m.role === 'agent')?.text ?? (info.does || null);
  return ask || reply ? { ask, reply } : null;
}

export type ConnectorGlyph = 'mail' | 'calendar' | 'folder' | 'doc' | 'table' | 'chat' | 'code' | 'board' | 'shop' | 'payment' | 'people' | 'data' | 'plug';

// First match wins, so the specific words come before the broad ones ("sheet" before "doc").
const GLYPH_WORDS: [ConnectorGlyph, RegExp][] = [
  ['mail', /mail|outlook|inbox|imap/],
  ['calendar', /calendar|cal\b|schedul|meeting/],
  ['table', /sheet|airtable|excel|table/],
  ['folder', /drive|dropbox|box\b|onedrive|files?\b|folder/],
  ['doc', /docs?\b|notion|confluence|word|notes?\b|wiki/],
  ['chat', /slack|teams|discord|whatsapp|telegram|chat|sms|messag/],
  ['code', /github|gitlab|bitbucket|git\b|code/],
  ['board', /linear|jira|asana|trello|clickup|monday|task|ticket|issue/],
  ['shop', /shopify|woo|etsy|shop|store|commerce/],
  ['payment', /stripe|paypal|pay|invoice|billing|quickbooks|xero/],
  ['people', /crm|hubspot|salesforce|pipedrive|contacts?|people|lead/],
  ['data', /postgres|mysql|mongo|sql|database|bigquery|snowflake|data/],
];

/** A generic glyph for a connector name; 'plug' when nothing matches. */
export function connectorGlyph(name: string): ConnectorGlyph {
  const n = name.toLowerCase().slice(0, 60);
  return GLYPH_WORDS.find(([, re]) => re.test(n))?.[0] ?? 'plug';
}
