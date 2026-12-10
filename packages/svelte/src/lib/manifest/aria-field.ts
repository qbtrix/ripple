// aria-field.ts: the manifest doc for the node-level `aria` field, shared by
// the entries whose widget renders it (input, button, container, flex). Other
// widgets drop it, so only these list it.
import type { WidgetPropSpec } from './index.js';

export const ARIA_NODE_FIELD: Record<string, WidgetPropSpec> = {
  aria: {
    type: '{ label?: string; hidden?: boolean; invalid?: boolean }',
    required: false,
    description:
      'Node-level, sibling to props. label names a control with no visible label, hidden hides a decorative block from screen readers, invalid marks a bad value without an error line. Values may be expressions.',
  },
};
