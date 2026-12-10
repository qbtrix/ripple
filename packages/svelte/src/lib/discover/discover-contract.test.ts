/**
 * @file discover/discover-contract.test.ts
 * @description The contract behind the `./discover` export subpath: an exact
 *   list of what it exports and what shape each name has, in the mould of
 *   `primitives-contract.test.ts`. Not a mount test; the SSR behaviour lives in
 *   `discover.ssr.test.ts`. The list is asserted with `toEqual` so a stray
 *   export or a renamed helper fails here rather than shipping. Types are
 *   absent because they do not exist at runtime.
 */
import { describe, expect, it } from 'vitest';
import * as discover from './index.js';
import pkg from '../../../package.json' with { type: 'json' };

/** Every runtime name on the surface, sorted. */
const EXPECTED = [
	'CARD_PALETTE',
	'DISCOVER_AUDIENCES',
	'DISCOVER_TYPES',
	'DISCOVER_VIEWS',
	'DetailMedia',
	'DiscoverChips',
	'DiscoverEmpty',
	'DiscoverFilters',
	'DiscoverGrid',
	'DiscoverHeader',
	'DiscoverPublish',
	'DiscoverRow',
	'DiscoverSearch',
	'DiscoverSection',
	'DiscoverSkeleton',
	'DiscoverTile',
	'ItemArt',
	'ItemDetail',
	'LEGACY_ITEM_PREFIXES',
	'LIVE_FRAME_TRUSTED_HOST_SUFFIX',
	'LiveFrame',
	'WhatsAppQrCard',
	'agentConnectors',
	'creatorInitials',
	'discoverSections',
	'formatDiscoverDate',
	'frameSandbox',
	'groupSections',
	'httpUrl',
	'initialFor',
	'isPlainClick',
	'isStudioKind',
	'isTrustedFrameHost',
	'itemHref',
	'lengthLabel',
	'mediaFor',
	'primaryFor',
	'publishedDate',
	'relatedHeading',
	'remixLabel',
	'rendererFor',
	'sectionFilter',
	'showUsage',
	'tintFor',
	'updatedDate',
	'usageLabel',
	'usedLabel',
];

const COMPONENTS = [
	'DetailMedia',
	'DiscoverChips',
	'DiscoverEmpty',
	'DiscoverFilters',
	'DiscoverGrid',
	'DiscoverHeader',
	'DiscoverPublish',
	'DiscoverRow',
	'DiscoverSearch',
	'DiscoverSection',
	'DiscoverSkeleton',
	'DiscoverTile',
	'ItemArt',
	'ItemDetail',
	'LiveFrame',
	'WhatsAppQrCard',
];
const HELPERS = [
	'agentConnectors',
	'creatorInitials',
	'discoverSections',
	'formatDiscoverDate',
	'frameSandbox',
	'groupSections',
	'httpUrl',
	'initialFor',
	'isPlainClick',
	'isStudioKind',
	'isTrustedFrameHost',
	'itemHref',
	'lengthLabel',
	'mediaFor',
	'primaryFor',
	'publishedDate',
	'relatedHeading',
	'remixLabel',
	'rendererFor',
	'sectionFilter',
	'showUsage',
	'tintFor',
	'updatedDate',
	'usageLabel',
	'usedLabel',
];

const surface = discover as unknown as Record<string, unknown>;

describe('the ./discover surface', () => {
	it('exports exactly the expected names', () => {
		expect(Object.keys(surface).sort()).toEqual(EXPECTED);
	});

	it.each(COMPONENTS)('%s is a component', (name) => {
		expect(typeof surface[name]).toBe('function');
	});

	it.each(HELPERS)('%s is a pure helper', (name) => {
		expect(typeof surface[name]).toBe('function');
	});

	it('CARD_PALETTE is a non-empty list of theme tokens', () => {
		const palette = surface.CARD_PALETTE as readonly string[];
		expect(palette.length).toBeGreaterThan(0);
		for (const tint of palette) expect(tint).toMatch(/^var\(--ripple-/);
	});

	it('DISCOVER_VIEWS lists the three views in toggle order', () => {
		expect(surface.DISCOVER_VIEWS).toEqual(['grid', 'shelves', 'list']);
	});

	it('LEGACY_ITEM_PREFIXES names the old per-kind folders', () => {
		expect(surface.LEGACY_ITEM_PREFIXES).toEqual({ tool: '/free-tools/', game: '/play/', site: '/templates/' });
	});

	it('DISCOVER_TYPES and DISCOVER_AUDIENCES list the tabs and chips in display order', () => {
		expect((surface.DISCOVER_TYPES as { value: string }[]).map((t) => t.value)).toEqual(['all', 'tool', 'game', 'site', 'agent', 'image', 'video', 'motion', 'music']);
		expect((surface.DISCOVER_AUDIENCES as { value: string }[]).map((a) => a.value)).toEqual(['shop', 'design', 'everyone', 'fun']);
	});

	it('is reachable as a subpath, not just as a file', () => {
		const exports = (pkg as { exports: Record<string, unknown> }).exports;
		expect(exports['./discover']).toBeDefined();
	});
});
