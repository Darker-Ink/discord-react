# Plugins

A plugin is one JavaScript file. Its default export is a plugin made with `definePlugin`. It gets the whole client, so it can do everything the user can.

## Making one

Put your plugin in a folder next to this repo, and take the types from here:

```json
{
  "type": "module",
  "dependencies": { "@discord/plugin-api": "link:../discord-react/packages/plugin-api" }
}
```

The `tsconfig.json` extends the one of this repo, which has the paths that its types need:

```json
{
  "extends": "../discord-react/tsconfig.base.json",
  "include": [
    "src",
    "../discord-react/packages/intl/types",
    "../discord-react/packages/mana/types",
    "../discord-react/packages/mana/*/src/**/*.d.ts"
  ]
}
```

```tsx
/** @jsxRuntime classic */
import { definePlugin, type PluginContext } from '@discord/plugin-api';

let React: PluginContext['React'];

const Hello = ({ name }: { name: string }) => <p>{name} wrote something.</p>;

export default definePlugin({
  manifest: {
    id: 'hello',
    name: 'Hello',
    version: '1.0.0',
    description: 'Says who wrote something.',
    authors: ['You'],
  },

  start: (context) => {
    const { client, mana, defineSettings, toggle, onStop } = context;

    ({ React } = context);

    const settings = defineSettings({
      id: 'general',
      title: 'General',
      settings: {
        isLoud: toggle({ label: 'Show a message', default: true }),
      },
    });

    onStop(
      client.subscribe('MESSAGE_CREATE', ({ author }) => {
        if (settings.get('isLoud')) {
          mana.openModal((props) => (
            <mana.Modal {...props} title="Hello">
              <Hello name={author.username} />
            </mana.Modal>
          ));
        }
      }),
    );
  },
});
```

Build it into one file with any bundler, for example:

```bash
esbuild src/index.tsx --bundle --format=esm --outfile=dist/hello.js
```

## Good to know

- The comment in the first line makes JSX use the `React` from the context. Every file with JSX needs it.
- Use `React`, `mana` and `core` from the context. Don't import them, or the plugin has a second copy that doesn't work with the app. Types are fine.
- The user may be logged in already when `start` runs, so look in `client.stores` too and don't only wait for events.
- Styles and settings go away by themselves when the plugin stops. Give everything else to `onStop`, or clean it up in `stop`.
- Settings are saved under the `id` of the plugin, so keep that the same between versions.

## Installing one

Settings > Plugins > Install Plugin, or drop the file on that page. In the desktop app you can also put it in the plugins folder, which that page opens. It runs once you turn it on. After a change, pick Reload in its menu, or install the file again in the browser.
