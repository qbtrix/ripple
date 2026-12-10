import type { WidgetManifestEntry } from '../index.js';
import { ARIA_NODE_FIELD } from '../aria-field.js';

export const inputEntry: WidgetManifestEntry = {
  type: 'input',
  category: 'input',
  description: 'Single-line text input with label, error states, and optional helper text.',
  props: {
    label: { type: 'string', required: false, description: 'Label text.' },
    bind: { type: 'string', required: false, description: 'Two-way state path, e.g. "{state.email}".' },
    value: { type: 'string', required: false, description: 'Input value.' },
    placeholder: { type: 'string', required: false, description: 'Placeholder text.' },
    type: { type: '"text" | "email" | "password" | "number" | "tel" | "url" | "search" | "date" | "time" | "color"', required: false, description: 'HTML input type.' },
    size: { type: '"sm" | "md" | "lg"', required: false, description: 'Input size.' },
    disabled: { type: 'boolean', required: false, description: 'Disable input.' },
    readOnly: { type: 'boolean', required: false, description: 'Read-only.' },
    required: { type: 'boolean', required: false, description: 'Mark as required.' },
    inputmode: { type: '"text" | "decimal" | "numeric" | "tel" | "search" | "email" | "url"', required: false, description: 'Phone keyboard to show, e.g. "decimal" for a price. No type validation.' },
    autocapitalize: { type: '"off" | "sentences" | "words" | "characters"', required: false, description: 'Auto-capitals on phones. "off" for addresses and codes.' },
    spellcheck: { type: 'boolean', required: false, description: 'Browser spellcheck. false for addresses and codes.' },
    error: { type: 'string', required: false, description: 'Error message below input.' },
    helper: { type: 'string', required: false, description: 'Helper text below input.' },
  },
  events: {
    on_input: { type: 'EventAction', required: false, description: 'Fired on every keystroke.' },
    on_change: { type: 'EventAction', required: false, description: 'Fired on blur.' },
  },
  nodeFields: ARIA_NODE_FIELD,
  example: { type: 'input', props: { label: 'Email', type: 'email', placeholder: 'you@example.com', bind: '{state.email}', required: true } },
  pocket: {
    state: { email: '', sent: false },
    ui: {
      type: 'flex',
      props: { direction: 'column', gap: '12px' },
      children: [
        { type: 'input', props: { label: 'Email', type: 'email', placeholder: 'you@example.com' }, bind: 'state.email' },
        { type: 'text', props: { text: 'Will send to: {state.email || "(nothing yet)"}' } },
        {
          type: 'button',
          props: { label: 'Send', disabled: '{state.email == ""}' },
          on_click: [
            { action: 'set', target: 'sent', value: true },
            { action: 'toast', message: 'Sent to {state.email}', variant: 'success' },
          ],
        },
      ],
    },
  },
};
