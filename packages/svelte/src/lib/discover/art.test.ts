// discover/art.test.ts — the generic glyph a connector name gets on an
// agent's art (never a brand mark).
import { describe, expect, it } from 'vitest';
import { connectorGlyph } from './art.js';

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
