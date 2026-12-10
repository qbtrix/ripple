import type { WidgetManifestEntry } from '../index.js';

export const eachEntry: WidgetManifestEntry = {
  type: 'each',
  category: 'control',
  description: 'Loop over an array. Renders children per item with `{item}` and `{index}` in expressions. `items`/`item_as`/`index_as` are node-level fields, not props.',
  props: {},
  nodeFields: {
    items: { type: 'string', required: true, description: 'State path to an array, e.g. "{state.users}". Inside another each, it may start with the outer item name to loop that item\'s array, e.g. "{section.items}".' },
    item_as: { type: 'string', required: false, description: 'Variable name for the current item. Default "item".' },
    index_as: { type: 'string', required: false, description: 'Variable name for the current index. Default "index".' },
  },
  example: {
    type: 'each',
    items: '{state.users}',
    children: [
      { type: 'text', props: { text: '{item.name}' } },
    ],
  },
  pocket: {
    state: { users: [{ name: 'Ada Lovelace' }, { name: 'Grace Hopper' }, { name: 'Alan Turing' }] },
    ui: {
      type: 'flex',
      props: { direction: 'column', gap: '8px' },
      children: [
        {
          type: 'each',
          items: '{state.users}',
          children: [
            { type: 'text', props: { text: '{item.name}' } },
          ],
        },
      ],
    },
  },
};
