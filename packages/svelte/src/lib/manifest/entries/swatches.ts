import type { WidgetManifestEntry } from '../index.js';

export const swatchesEntry: WidgetManifestEntry = {
  type: 'swatches',
  category: 'input',
  description:
    'Inline row of labelled colour swatches; pick one named colour. bind holds the option value (e.g. "teal"), not its hex. Use color-picker for a free colour.',
  props: {
    label: { type: 'string', required: false, description: 'Label text; names the group.' },
    bind: { type: 'string', required: false, description: 'Two-way state path for the chosen value.' },
    value: { type: 'string | number', required: false, description: 'Chosen option value. Empty chooses none.' },
    options: {
      type: 'Array<{ value: string | number; label: string; color: string; disabled?: boolean }>',
      required: true,
      description: 'One swatch per option: named by label, painted with color.',
    },
    size: { type: '"sm" | "md"', required: false, description: 'Swatch size. Default "md".' },
    disabled: { type: 'boolean', required: false, description: 'Disable every swatch.' },
  },
  events: {
    on_change: { type: 'EventAction', required: false, description: 'Fired when a swatch is picked.' },
  },
  example: {
    type: 'swatches',
    bind: '{state.accent}',
    props: {
      label: 'Accent',
      options: [
        { value: 'teal', label: 'Teal', color: '#14b8a6' },
        { value: 'plum', label: 'Plum', color: '#8e4585' },
      ],
    },
  },
  pocket: {
    state: { accent: 'teal' },
    ui: {
      type: 'flex',
      props: { direction: 'column', gap: '12px' },
      children: [
        {
          type: 'swatches',
          bind: 'state.accent',
          props: {
            label: 'Menu accent',
            options: [
              { value: 'teal', label: 'Teal', color: '#14b8a6' },
              { value: 'plum', label: 'Plum', color: '#8e4585' },
              { value: 'sand', label: 'Sand', color: '#d6c29a' },
              { value: 'ink', label: 'Ink', color: '#1f2937' },
            ],
          },
        },
        { type: 'text', props: { text: 'Accent: {state.accent}' } },
      ],
    },
  },
};
