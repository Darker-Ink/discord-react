# discord-react

A Discord client made with React and [discord-mana](https://github.com/Darker-Ink/discord-components). Runs in the browser or in Electron.

**0% implemented.** There's no login yet, only a settings page. [PROGRESS.md](PROGRESS.md) lists what's done and what isn't.

## Running it

You need Node 22.12+ and pnpm.

```bash
pnpm install
pnpm dev      # browser
pnpm desktop  # Electron
```

It connects to Discord. To use a test server instead, copy `apps/web/.env.example` to `apps/web/.env.local` and put its URLs in there.

`pnpm package:desktop` makes an installer.

The first run needs to reach cordapi.dolfi.es, which has the client properties of the official apps. After that they're cached.

## Contributing

Pick something from [PROGRESS.md](PROGRESS.md). If a discord-mana component is missing something, change it in `packages/mana`, that's our own copy.

Before you push:

```bash
pnpm lint --fix
pnpm format
pnpm typecheck
```

Commit messages look like `feat: add the channel list`.
