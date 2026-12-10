// Input.keyboard.test.ts: inputmode, autocapitalize and spellcheck reach the
// <input>, so a price field gets a decimal keypad without type="number" and an
// address field gets no auto-capitals or spellcheck.
import { render } from '@testing-library/svelte';
import { expect, test } from 'vitest';
import Ripple from '$lib/Ripple.svelte';

test('input: keyboard hints reach the control', () => {
  const { container } = render(Ripple, {
    props: {
      spec: {
        state: {},
        ui: {
          type: 'input',
          props: { placeholder: 'p', inputmode: 'decimal', autocapitalize: 'off', spellcheck: false },
        },
      },
    },
  });
  const input = container.querySelector('input')!;
  expect(input.getAttribute('inputmode')).toBe('decimal');
  expect(input.getAttribute('autocapitalize')).toBe('off');
  expect(input.getAttribute('spellcheck')).toBe('false');
});

test('input: no hints, no attributes', () => {
  const { container } = render(Ripple, { props: { spec: { state: {}, ui: { type: 'input', props: { placeholder: 'q' } } } } });
  const input = container.querySelector('input')!;
  expect(input.hasAttribute('inputmode')).toBe(false);
  expect(input.hasAttribute('autocapitalize')).toBe(false);
  expect(input.hasAttribute('spellcheck')).toBe(false);
});
