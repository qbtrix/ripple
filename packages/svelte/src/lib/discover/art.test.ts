// discover/art.test.ts — the agent art rules: which exchange the chat preview
// shows (sample first, then a starter, then what it does) and the generic
// glyph a connector name gets (never a brand mark).
import { describe, expect, it } from 'vitest';
import { agentPreview, connectorGlyph } from './art.js';
import type { DiscoverAgent } from './types.js';

const info = (p: Partial<DiscoverAgent>): DiscoverAgent => ({ does: '', starters: [], needs: [], sample: [], ...p });

describe('agentPreview', () => {
  it('takes the first user line and the agent reply after it', () => {
    const sample = [
      { role: 'agent' as const, text: 'Hi, I sort mail.' },
      { role: 'user' as const, text: 'What needs me?' },
      { role: 'agent' as const, text: 'Two replies.' },
      { role: 'user' as const, text: 'Thanks' },
    ];
    expect(agentPreview(info({ sample }))).toEqual({ ask: 'What needs me?', reply: 'Two replies.' });
  });

  it('a sample with only agent lines shows the first as the reply', () => {
    expect(agentPreview(info({ sample: [{ role: 'agent', text: 'Hello there' }] }))).toEqual({ ask: null, reply: 'Hello there' });
  });

  it('a user line with no reply after it falls back to what it does', () => {
    expect(agentPreview(info({ does: 'Plans trips.', sample: [{ role: 'user', text: 'Plan Lisbon' }] }))).toEqual({ ask: 'Plan Lisbon', reply: 'Plans trips.' });
  });

  it('no sample: the first starter asks and what it does replies', () => {
    expect(agentPreview(info({ does: 'Plans trips.', starters: ['A weekend in Porto'] }))).toEqual({ ask: 'A weekend in Porto', reply: 'Plans trips.' });
  });

  it('only what it does: a reply alone', () => {
    expect(agentPreview(info({ does: 'Plans trips.' }))).toEqual({ ask: null, reply: 'Plans trips.' });
  });

  it('nothing to say: null, so the art keeps the plain avatar', () => {
    expect(agentPreview(info({ needs: ['Gmail'] }))).toBeNull();
    expect(agentPreview(null)).toBeNull();
  });
});

describe('connectorGlyph', () => {
  it.each([
    ['Gmail', 'mail'],
    ['Outlook mail', 'mail'],
    ['Google Calendar', 'calendar'],
    ['Google Drive', 'folder'],
    ['Google Docs', 'doc'],
    ['Notion', 'doc'],
    ['Google Sheets', 'table'],
    ['Airtable', 'table'],
    ['Slack', 'chat'],
    ['WhatsApp', 'chat'],
    ['GitHub', 'code'],
    ['Linear', 'board'],
    ['Jira', 'board'],
    ['Shopify', 'shop'],
    ['Stripe', 'payment'],
    ['HubSpot CRM', 'people'],
    ['Postgres', 'data'],
    ['Acme thing', 'plug'],
    ['', 'plug'],
  ])('%s → %s', (name, glyph) => {
    expect(connectorGlyph(name)).toBe(glyph);
  });
});
