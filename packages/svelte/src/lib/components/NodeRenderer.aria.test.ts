// NodeRenderer.aria.test.ts: the node-level `aria` field reaches the rendered
// control as aria-* attributes, resolved against state and loop context.
// Covers the widgets that carry it: input, button, container, flex.
import { render } from '@testing-library/svelte';
import { expect, test } from 'vitest';
import Ripple from '$lib/Ripple.svelte';

test('input: aria.label names the control and aria.invalid resolves per row', () => {
  const { container } = render(Ripple, {
    props: {
      spec: {
        state: { rows: [{ bad: false }, { bad: true }] },
        ui: {
          type: 'each',
          items: '{state.rows}',
          item_as: 'row',
          children: [{ type: 'input', aria: { label: 'Item {index} name', invalid: '{row.bad}' } }],
        },
      },
    },
  });
  const inputs = [...container.querySelectorAll('input')];
  expect(inputs.map((i) => i.getAttribute('aria-label'))).toEqual(['Item 0 name', 'Item 1 name']);
  expect(inputs.map((i) => i.getAttribute('aria-invalid'))).toEqual([null, 'true']);
});

test('button: aria.label names an icon-only button', () => {
  const { container } = render(Ripple, {
    props: { spec: { state: {}, ui: { type: 'button', props: { label: '+' }, aria: { label: 'Add item' } } } },
  });
  expect(container.querySelector('button')?.getAttribute('aria-label')).toBe('Add item');
});

test('container: aria.label makes a named group', () => {
  const { container } = render(Ripple, {
    props: {
      spec: {
        state: {},
        ui: { type: 'container', aria: { label: 'Starters' }, children: [{ type: 'text', props: { text: 'x' } }] },
      },
    },
  });
  const group = container.querySelector('[role="group"]');
  expect(group?.getAttribute('aria-label')).toBe('Starters');
});

test('flex: aria.hidden hides a decorative block', () => {
  const { container } = render(Ripple, {
    props: {
      spec: {
        state: {},
        ui: { type: 'flex', aria: { hidden: true }, children: [{ type: 'text', props: { text: 'deco' } }] },
      },
    },
  });
  expect(container.querySelector('[aria-hidden="true"]')).not.toBeNull();
});
