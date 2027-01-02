# Plugins

A plugin is one JavaScript file. It can change any function, component, hook or constant of the app, and it gets the whole client, so it can do everything the user can. Nobody has to build the app again for it.

## Making one

Put a folder next to this repo, which has its packages installed:

```
inkcord/
my-plugins/
  tsconfig.json
  src/
    RelativeTimes.tsx
```

The `tsconfig.json` only needs one line. It has the types and the paths of the app:

```json
{ "extends": "../inkcord/packages/plugin-api/tsconfig.plugin.json" }
```

This one shows how long ago a message was sent, and has a setting, a button and a command:

```tsx
import { app, definePlugin } from '@discord/plugin-api';
import type { MessageTimestampProps } from '@discord-mana/messages';
import type { ComponentType } from 'react';

const HOUR = 3_600_000;

const getAge = (time: string | Date) => `${Math.round((Date.now() - new Date(time).getTime()) / HOUR)} hours ago`;

export default definePlugin({
  manifest: {
    id: 'relative-times',
    name: 'RelativeTimes',
    version: '1.0.0',
    description: 'Shows how long ago a message was sent.',
    authors: ['You'],
  },

  patches: ({ patch, addButton, addCommand, defineSettings, toggle }) => {
    const settings = defineSettings({
      id: 'general',
      title: 'General',
      settings: { hasButton: toggle({ label: 'Show a button on messages', default: true }) },
    });

    patch<ComponentType<MessageTimestampProps>>('@mana/messages/Message', 'MessageTimestamp', (Original) => (props) => (
      <>
        <Original {...props} /> ({getAge(props.timestamp)})
      </>
    ));

    addButton('message', ({ message }) =>
      settings.get('hasButton')
        ? {
            icon: app.mana.ClockIcon,
            label: 'Copy Age',
            onClick: () => void navigator.clipboard.writeText(getAge(message.timestamp)),
          }
        : null,
    );

    addCommand({
      name: 'servers',
      description: 'Says how many servers you have.',
      run: () => `You're in ${Object.keys(app.client.stores.guilds.getState().guilds).length} servers.`,
    });
  },
});
```

Build every plugin in `src` into a file of its own in `dist`:

```bash
node ../inkcord/packages/plugin-api/build.mjs src dist
```

Any other bundler works too. Point `@discord/plugin-api` and `react/jsx-runtime` to the files that [build.mjs](./build.mjs) uses.

## Changing the app

`patch(path, name, create)` replaces something that's at the top level of one of the app's files, exported or not. `create` gets what's there and returns what should be there. Everything that uses it gets the new one.

```ts
// A constant: messages in a row stay in one group for an hour.
patch<number>('@/features/messages', 'LONGEST_GAP', () => 3_600_000);

// A function
patch<(user: User) => string>(
  '@core/lib/names',
  'getDisplayName',
  (original) => (user) => original(user).toUpperCase(),
);
```

`patchMethod(target, key, create)` does the same for a property of an object, like `navigator.clipboard` or an action of a store.

| Path                | Where it is                   |
| ------------------- | ----------------------------- |
| `@/…`               | `apps/web/src`                |
| `@core/…`           | `packages/core/src`           |
| `@settings/…`       | `packages/settings/src`       |
| `@intl/…`           | `packages/intl/src`           |
| `@mana/<package>/…` | `packages/mana/<package>/src` |

The path is the file where the thing is made, without its ending, or a folder around it. A folder lasts longer, because files move more often. When a name isn't in its folder anymore but is somewhere else once, the plugin still works and the console says so. Otherwise the plugin gets an error that names what's similar, and the app goes on without it.

### Finding a name

- `findNames('message timestamp')` lists everything with these words in its path or name.
- `findNameOf(value)` says what a component or function is called. The React developer tools show which component something on the screen is.
- `get(path, name)` gives what the app has there, to call or show it yourself.

To try them in the console, put them on `window` in a plugin of your own.

## Helpers

These don't need the name of anything, so they're the safest to use.

- `addButton(place, create)`: a button on messages, at the top of a channel or next to the box for writing.
- `addMenuItems(menu, create)`: items in the menu of a message, person, channel, server and others.
- `addCommand(command)`: a command that opens with a slash. What it returns is only shown to the user.
- `addMessageExtra(Component)`: something under the content of messages.
- `beforeSend(change)`: changes a message before it's sent or edited. Null stops it.
- `beforeShow(change)`: changes how a message looks for the user. Null hides it.
- `translate(name, values)`: the app's own text in the user's language, like `translate('MESSAGE_EDITED')`. The names are in `packages/intl/src/messages`.
- `defineSettings(group)`: settings on the plugin's own page, made with `toggle`, `select`, `slider`, `text` and `number`. `data` is for values without a control.
- `addStyles(css)` and `onStop(cleanup)`.

## Good to know

- `patches` runs before the app's own code, and the app waits for it, so keep it short. `client`, `core` and `mana` aren't there yet: use them in what you return, not next to it.
- `start` is optional. It runs when the app is ready, before it shows anything. The user may be logged in already, so look in `client.stores` too and don't only wait for events.
- Use `app.React`, `app.mana` and `app.core`. Don't import them, or the plugin has a second copy that doesn't work with the app. Types are fine.
- Everything you add goes away by itself when the plugin stops, and other plugins that changed the same thing keep working. Give what you did without the context to `onStop`.
- When what you changed throws, the app stops your plugin, shows the error on its card and goes on with its own code.
- Settings are saved under the `id` of the plugin, so keep that the same between versions.

## Installing one

Settings > Plugins > Install Plugins, or drop files, folders or a zip anywhere on that page. From folders and zips it takes the `.js` files in `dist`, or the ones at the top without one. A new plugin runs once you turn it on. One with the same id is replaced, keeps its settings and runs again right away.

In the desktop app you can also put files in the plugins folder, which that page opens. Changes in there show up while the app is open, so you can build right into it.

Only add plugins from people you trust. A plugin can read your messages and act as you.
