import type { WidgetManifestEntry } from '../index.js';
import { ARIA_NODE_FIELD } from '../aria-field.js';

export const containerEntry: WidgetManifestEntry = {
  type: 'container',
  category: 'layout',
  description: 'Simple div wrapper for grouping children. Use for basic structural grouping without semantic meaning.',
  props: {},
  nodeFields: ARIA_NODE_FIELD,
  example: {
    type: 'container',
    props: {},
    children: [
      { type: 'text', props: { text: 'Wrapped content' } },
    ],
  },
};
