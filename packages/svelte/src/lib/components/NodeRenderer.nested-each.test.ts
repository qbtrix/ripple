// NodeRenderer.nested-each.test.ts: a nested `each` reads its items from an
// outer loop variable (`{section.items}`), with both loops in scope, binds
// write into the nested array, and pushing into it adds an inner row live.
import { render, fireEvent } from '@testing-library/svelte';
import { tick } from 'svelte';
import { expect, test, vi } from 'vitest';
import Ripple from '$lib/Ripple.svelte';

const spec = () => ({
  state: {
    sections: [
      { title: 'Starters', items: [{ name: 'Soup' }] },
      { title: 'Mains', items: [{ name: 'Pie' }, { name: 'Stew' }] },
    ],
  },
  ui: {
    type: 'each',
    items: '{state.sections}',
    item_as: 'section',
    index_as: 's',
    children: [
      {
        type: 'container',
        children: [
          {
            type: 'each',
            items: '{section.items}',
            item_as: 'dish',
            index_as: 'i',
            children: [
              { type: 'input', bind: 'sections.{s}.items.{i}.name', props: { label: '{section.title} {i}' } },
            ],
          },
          {
            type: 'button',
            id: 'add-{s}',
            props: { label: 'Add to {section.title}' },
            on_click: { action: 'push', target: 'sections.{s}.items', value: { name: '' } },
          },
        ],
      },
    ],
  },
});

test('inner rows come from the outer item, and grow when pushed into', async () => {
  const { container } = render(Ripple, { props: { spec: spec() } });
  const values = () => [...container.querySelectorAll('input')].map((i) => i.value);
  expect(values()).toEqual(['Soup', 'Pie', 'Stew']);
  await fireEvent.click(container.querySelector('#add-0')!);
  await tick();
  expect(values()).toEqual(['Soup', '', 'Pie', 'Stew']);
});

test('a bind inside the inner loop writes into the nested array', async () => {
  const onStateChange = vi.fn();
  const { container } = render(Ripple, { props: { spec: spec(), onStateChange } });
  const input = container.querySelectorAll('input')[2];
  input.value = 'Hotpot';
  await fireEvent.input(input);
  await fireEvent.change(input);
  await tick();
  const state = onStateChange.mock.calls.at(-1)?.at(-1) as { sections: { items: { name: string }[] }[] };
  expect(state.sections[1].items[1].name).toBe('Hotpot');
});
