/**
 * @file kit-gaps.test.ts
 * @description Node-level behaviour a host renderer on the headless runtime
 * relies on: the `aria` field, expression ids inside `each`, and `each` over
 * an outer loop variable. Each case pins what `resolveTree` hands a renderer.
 */

import { describe, it, expect, vi } from 'vitest';
import { resolveTree } from './resolve-tree.js';
import { UINode } from '../schema/ui-spec.js';
import { createSlimHeadlessRuntime } from './slim.js';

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

describe('ids and remove inside each', () => {
	const rows = () =>
		node({
			type: 'each',
			items: '{state.rows}',
			children: [
				{
					type: 'button',
					id: 'del-{index}',
					on_click: { action: 'remove', target: 'rows', index: '{index}' }
				}
			]
		});

	it('resolves an expression id per row', () => {
		const tree = resolveTree(rows(), { state: { rows: ['', '', ''] } });
		expect(tree.nodes.map((n) => n.id)).toEqual(['del-0', 'del-1', 'del-2']);
	});

	it('keeps a plain id as written', () => {
		const tree = resolveTree(node({ type: 'text', id: 'title' }), { state: {} });
		expect(tree.nodes[0].id).toBe('title');
	});

	it('remove by {index} deletes that row even when rows are equal', async () => {
		const rt = createSlimHeadlessRuntime({ spec: rows(), state: { rows: ['', 'b', ''] } });
		await rt.dispatch(rt.findById('del-2')!, 'onclick');
		expect(rt.state.get('rows')).toEqual(['', 'b']);
		await rt.dispatch(rt.findById('del-0')!, 'onclick');
		expect(rt.state.get('rows')).toEqual(['b']);
	});

	it('an index that is not a whole number removes nothing', async () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		for (const index of ['{state.nope}', '{1.5}', '{-1}', 'x']) {
			const rt = createSlimHeadlessRuntime({
				spec: node({ type: 'button', id: 'b', on_click: { action: 'remove', target: 'rows', index } }),
				state: { rows: ['a', 'b'] }
			});
			await rt.dispatch(rt.findById('b')!, 'onclick');
			expect(rt.state.get('rows'), index).toEqual(['a', 'b']);
		}
		expect(warn).toHaveBeenCalled();
	});
});
