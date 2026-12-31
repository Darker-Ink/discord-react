# discord-react

A Discord client built with React. It runs in the browser and as a desktop app, talks to the real Discord, and has no tracking, no nags and no experiments.

## Start

Needs Node 22.12 or newer and pnpm 10.

```bash
pnpm install
pnpm dev
```

| Command                | What it does                                   |
| ---------------------- | ---------------------------------------------- |
| `pnpm dev`             | Start the web app                              |
| `pnpm desktop`         | Start the desktop app, with live reload        |
| `pnpm build`           | Build the web app                              |
| `pnpm build:desktop`   | Build the web app and the desktop app          |
| `pnpm package:desktop` | Build an installer into `apps/desktop/release` |
| `pnpm lint`            | Lint; `pnpm lint --fix` also adds blank lines  |
| `pnpm typecheck`       | Type check                                     |
| `pnpm format`          | Format                                         |

## Layout

```
apps/
  web/              The client
    src/app/        Providers and routes
    src/features/   One folder per feature, split into components, hooks and lib
    src/shared/     What more than one feature uses
  desktop/          The Electron shell
packages/
  core/             Events, stores and Discord's addresses. No React
  settings/         Every setting, declared once
  plugin-api/       What a plugin imports
  mana/             Our own copy of discord-mana
```

## How it works

**Imports:** `@/` is `apps/web/src`, and `@core/`, `@settings/` and `@desktop/` are the `src` folders of those packages. They're declared in `tsconfig.base.json`. Between packages, use the package name.

**Events and stores:** everything that happens is an event on the client. Stores are made with `createEventStore` and only change in response to events, so a plugin can listen to an event, change it or drop it.

**Settings:** a setting is declared once with `defineSettings` in `packages/settings/src/groups`. That gives it its type, its default, its place in storage and its control on the settings screen.

**CSS:** CSS Modules, with values from discord-mana's tokens. Class names are the file and the class, like `StartScreen_content` or `mana-Button_button`, and stay the same between builds so themes can rely on them.

## Test server

The client uses Discord's own addresses. To run it against a test server during development, copy `apps/web/.env.example` to `apps/web/.env.local` and fill in its addresses. Builds always use Discord.
