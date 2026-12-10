/**
 * @file kit-gaps.test.ts
 * @description Node-level behaviour a host renderer on the headless runtime
 * relies on: the `aria` field, expression ids inside `each`, and `each` over
 * an outer loop variable. Each case pins what `resolveTree` hands a renderer.
 */

import { describe, it, expect } from 'vitest';
import { resolveTree } from './resolve-tree.js';
import { UINode } from '../schema/ui-spec.js';

const node = (n: unknown) => n as UINode;

describe('node-level aria', () => {
	it('survives schema parsing', () => {
		const parsed = UINode.parse({
			type: 'input',
			aria: { label: 'Item name', hidden: false, invalid: '{state.bad}' }
		});
		expect(parsed.aria).toEqual({ label: 'Item name', hidden: false, invalid: '{state.bad}' });
	});

	it('is resolved against state and loop context', () => {
		const tree = resolveTree(
			node({
				type: 'each',
				items: '{state.rows}',
				item_as: 'row',
				children: [
					{
						type: 'input',
						aria: { label: 'Name for row {index}', invalid: '{row.bad}', hidden: '{state.quiet}' }
					}
				]
			}),
			{ state: { quiet: true, rows: [{ bad: true }, { bad: false }] } }
		);
		expect(tree.nodes.map((n) => n.aria)).toEqual([
			{ label: 'Name for row 0', invalid: true, hidden: true },
			{ label: 'Name for row 1', invalid: false, hidden: true }
		]);
	});

	it('is absent when the node has none', () => {
		const tree = resolveTree(node({ type: 'text', props: { text: 'x' } }), { state: {} });
		expect(tree.nodes[0]).not.toHaveProperty('aria');
	});
});
