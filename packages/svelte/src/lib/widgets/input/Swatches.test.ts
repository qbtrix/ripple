// Swatches.test.ts: inline labelled colour swatches. One radio per option,
// named by its label and painted with its colour; the bound value's swatch is
// checked; a click or an arrow key writes the option's value to state.
import { render, fireEvent } from '@testing-library/svelte';
import { tick } from 'svelte';
import { expect, test, vi } from 'vitest';
import Ripple from '$lib/Ripple.svelte';

const options = [
  { value: 'teal', label: 'Teal', color: '#14b8a6' },
  { value: 'plum', label: 'Plum', color: '#8e4585' },
  { value: 'sand', label: 'Sand', color: '#d6c29a' },
];

const mount = (state: Record<string, unknown>, onStateChange = vi.fn()) =>
  render(Ripple, {
    props: {
      spec: { state, ui: { type: 'swatches', bind: '{state.accent}', props: { label: 'Accent', options } } },
      onStateChange,
    },
  }).container;

const radios = (c: HTMLElement) => [...c.querySelectorAll<HTMLElement>('[role="radio"]')];

test('one named, painted radio per option in a labelled radiogroup', () => {
  const c = mount({ accent: 'plum' });
  const group = c.querySelector('[role="radiogroup"]')!;
  const labelId = group.getAttribute('aria-labelledby')!;
  expect(c.querySelector(`#${CSS.escape(labelId)}`)?.textContent).toBe('Accent');
  expect(radios(c).map((r) => r.getAttribute('aria-label'))).toEqual(['Teal', 'Plum', 'Sand']);
  expect(radios(c).map((r) => r.getAttribute('aria-checked'))).toEqual(['false', 'true', 'false']);
  expect(radios(c)[0].style.background || radios(c)[0].style.backgroundColor).toMatch(/#14b8a6|rgb\(20,\s*184,\s*166\)/);
  // Roving tabindex: only the checked swatch is a tab stop.
  expect(radios(c).map((r) => r.tabIndex)).toEqual([-1, 0, -1]);
});

test('a click writes the value to state', async () => {
  const onStateChange = vi.fn();
  const c = mount({ accent: 'teal' }, onStateChange);
  await fireEvent.click(radios(c)[2]);
  await tick();
  expect(onStateChange).toHaveBeenLastCalledWith('accent', 'sand', expect.anything());
  expect(radios(c)[2].getAttribute('aria-checked')).toBe('true');
});

test('arrow keys move and select, wrapping at the ends', async () => {
  const c = mount({ accent: 'teal' });
  await fireEvent.keyDown(radios(c)[0], { key: 'ArrowLeft' });
  await tick();
  expect(radios(c)[2].getAttribute('aria-checked')).toBe('true');
  await fireEvent.keyDown(radios(c)[2], { key: 'ArrowRight' });
  await tick();
  expect(radios(c)[0].getAttribute('aria-checked')).toBe('true');
});

test('no value: nothing checked, the first swatch is the tab stop', () => {
  const c = mount({ accent: '' });
  expect(radios(c).every((r) => r.getAttribute('aria-checked') === 'false')).toBe(true);
  expect(radios(c).map((r) => r.tabIndex)).toEqual([0, -1, -1]);
});
