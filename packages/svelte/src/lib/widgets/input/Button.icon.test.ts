// Button.icon.test.ts: `icon` draws a lucide icon before the label, so a spec
// can put an icon in a button without child nodes. An unknown name draws no
// icon and leaves the label alone.
import { render } from '@testing-library/svelte';
import { expect, test } from 'vitest';
import Ripple from '$lib/Ripple.svelte';

const mount = (ui: Record<string, unknown>) =>
  render(Ripple, { props: { spec: { state: {}, ui } } }).container;

test('icon renders before the label', () => {
  const c = mount({ type: 'button', props: { label: 'Add', icon: 'plus' } });
  const icon = c.querySelector('button [data-slot="button-icon"] svg');
  expect(icon).not.toBeNull();
  expect(c.querySelector('button [data-slot="button-label"]')?.textContent).toBe('Add');
});

test('an icon-only button renders and takes its name from aria.label', () => {
  const c = mount({ type: 'button', props: { icon: 'trash-2', size: 'icon' }, aria: { label: 'Remove row' } });
  const btn = c.querySelector('button');
  expect(btn?.getAttribute('aria-label')).toBe('Remove row');
  expect(btn?.querySelector('svg')).not.toBeNull();
});

test('an unknown icon name draws nothing extra', () => {
  const c = mount({ type: 'button', props: { label: 'Go', icon: 'no-such-icon' } });
  expect(c.querySelector('[data-slot="button-icon"]')).toBeNull();
  expect(c.querySelector('button')?.textContent?.trim()).toBe('Go');
});
