# Inkcord

Everyone was slopping up rust client HERE rust client THERE rust client EVERYWHERE, even the Discord themselves decided to slop up a rust client, so fuck that, I am slopping up a react client using my discord-mana library. I'll probably get bored of this within a few days.

> [!WARNING]
> Do NOT actually use this, you'll likely get your account disabled. I just want to get it into a funny usable state, whenever I run out of duet credits I'm probably going to stop <3

*Below is written by ai*

A Discord client made with React and [discord-mana](https://github.com/Darker-Ink/discord-components). Runs in the browser or in Electron.

It's online at [inkcord.discord-mana.dev](https://inkcord.discord-mana.dev).

**30% implemented.** [PROGRESS.md](PROGRESS.md) lists what's done and what isn't.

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
