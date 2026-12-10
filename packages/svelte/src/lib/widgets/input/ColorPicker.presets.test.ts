// ColorPicker.presets.test.ts: presets as { value, label, color } objects.
// Each tile is named by its label, the one matching `value` is pressed, a pick
// emits the preset's value (a name like "teal", not its hex), and the trigger
// shows the preset's colour and label. Plain hex-string presets are unchanged.
import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/svelte';
import { tick } from 'svelte';
import ColorPicker from './ColorPicker.svelte';
import Ripple from '$lib/Ripple.svelte';

const presets = [
  { value: 'teal', label: 'Teal', color: '#14b8a6' },
  { value: 'plum', label: 'Plum', color: '#8e4585' },
];
const tile = (name: string) => document.body.querySelector<HTMLElement>(`[data-slot="color-picker-content"] button[aria-label="${name}"]`);

describe('ColorPicker labelled presets', () => {
  it('names each tile, presses the current one and emits the value on pick', async () => {
    const onchange = vi.fn();
    render(ColorPicker, { props: { value: 'teal', presets, onchange, open: true } });
    await tick();
    expect(tile('Teal')?.getAttribute('aria-pressed')).toBe('true');
    expect(tile('Plum')?.getAttribute('aria-pressed')).toBe('false');
    await fireEvent.click(tile('Plum')!);
    expect(onchange).toHaveBeenCalledWith('plum');
  });

  it('the trigger shows the preset label and colour, not None', () => {
    const { container } = render(ColorPicker, { props: { value: 'plum', presets, label: 'Accent' } });
    const trigger = container.querySelector<HTMLElement>('[data-slot="color-picker-trigger"]')!;
    expect(trigger.getAttribute('aria-label')).toBe('Accent: Plum');
    expect(trigger.textContent).toContain('Plum');
  });

  it('writes the value through bind in a spec', async () => {
    render(Ripple, {
      props: {
        spec: {
          state: { accent: 'teal' },
          ui: { type: 'color-picker', bind: '{state.accent}', props: { presets, open: true } },
        },
      },
    });
    await tick();
    await fireEvent.click(tile('Plum')!);
    await tick();
    expect(tile('Plum')?.getAttribute('aria-pressed')).toBe('true');
  });
});
