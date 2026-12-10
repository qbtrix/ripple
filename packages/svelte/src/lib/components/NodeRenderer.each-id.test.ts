// NodeRenderer.each-id.test.ts: an `id` with a placeholder resolves per row
// inside `each`, so ids stay unique, and `remove` with `index: "{index}"`
// deletes the clicked row even when two rows are equal.
import { render, fireEvent } from '@testing-library/svelte';
import { tick } from 'svelte';
import { expect, test } from 'vitest';
import Ripple from '$lib/Ripple.svelte';

test('ids resolve per row and remove by {index} hits the clicked row', async () => {
  const { container } = render(Ripple, {
    props: {
      spec: {
        state: { rows: ['', 'b', ''] },
        ui: {
          type: 'each',
          items: '{state.rows}',
          children: [
            {
              type: 'button',
              id: 'del-{index}',
              props: { label: 'Remove {index}:{item}' },
              on_click: { action: 'remove', target: 'rows', index: '{index}' },
            },
          ],
        },
      },
    },
  });
  const ids = () => [...container.querySelectorAll('button')].map((b) => b.id);
  expect(ids()).toEqual(['del-0', 'del-1', 'del-2']);
  await fireEvent.click(container.querySelector('#del-2')!);
  await tick();
  const labels = [...container.querySelectorAll('button')].map((b) => b.textContent?.trim());
  expect(labels).toEqual(['Remove 0:', 'Remove 1:b']);
});
