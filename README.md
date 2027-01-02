<div align="center">

<img src="apps/web/src/shared/assets/brand/octopus.svg" width="96" alt="">

# Inkcord

An open-source client for Discord, rebuilt from scratch in React.

[![License: MIT](https://img.shields.io/badge/license-MIT-5865F2)](LICENSE)
[![Progress: 50%](https://img.shields.io/badge/progress-50%25-5865F2)](#progress)
[![Node 22.12+](https://img.shields.io/badge/node-22.12%2B-5865F2)](#running-it)

[**Open in browser**](https://inkcord.discord-mana.dev) · [Download](#download) · [Progress](#progress) · [Plugins](packages/plugin-api/README.md)

<img src="apps/web/src/home/pictures/chat@2x.webp" alt="Inkcord showing a server with made-up people">

</div>

> [!WARNING]
> Inkcord copies Discord's API and gateway behavior as closely as it can, but it's not _perfect_, and there's always a risk of your account getting terminated when you use a custom client.
>
> This is more of a fun thing I wanted, since everyone was rushing to make a Rust version. I make no promises that the code is going to be perfect.

## Why

Everyone was slopping up rust clients. Rust client HERE, rust client THERE, rust client EVERYWHERE. Even Discord themselves decided to slop up their own rust client. So I decided to say fuck that, bring back react, and slopped up my own using my discord-mana library as a base.

I'll personally probably get bored of this once I add the features I want, and only add stuff as I see fit / want it.

- _Everything below is written by ai_

## What's different

- **No tracking, no ads.** No Nitro offers, shop, quests or AI search.
- **Turn things off.** Name styles, profile effects, server tags, typing dots and a lot more each have a switch under **Extras**.
- **Plugins.** A plugin is one JavaScript file that you import. It can change any part of the app and do everything you can, so only add ones you trust.
- **Other servers.** The login can switch to any server that speaks Discord's API.
- **Lighter.** In our own test with 150 servers it used about 40% less memory than Discord's client.

## Download

| Windows                                                          | macOS                                                                                                                                   | Linux                                                       |
| ---------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| [Installer](https://inkcord.discord-mana.dev/download/win32-x64) | [Apple silicon](https://inkcord.discord-mana.dev/download/darwin-arm64) · [Intel](https://inkcord.discord-mana.dev/download/darwin-x64) | [.deb](https://inkcord.discord-mana.dev/download/linux-x64) |

The apps aren't signed, so Windows shows a warning and macOS blocks the first start until you allow it in **System Settings > Privacy & Security**. They update themselves.

## Progress

**50%, which is 10 of 20 areas.** An area only counts once it looks and works like Discord's, within 5% of the pixels. Most of the others work already and are somewhere between "usable" and "last differences". The checklist is in [PROGRESS.md](PROGRESS.md).

|     | Area                               | What works                                                                | What's left                                                                              |
| --- | ---------------------------------- | ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| ✅  | **Login**                          | Email, phone, QR code, passkeys, two-factor, register, password reset     |                                                                                          |
| 🟡  | **Servers and channels**           | Folders, menus, Browse Channels, Server Guide, onboarding                 | Last comparisons with Discord                                                            |
| 🟡  | **Messages**                       | Reading, sending, editing, replies, files, polls, voice messages, GIFs    | Message Details, the place of the "new messages" line                                    |
| ✅  | **Reactions, emoji, stickers**     | Everything                                                                |                                                                                          |
| 🟡  | **DMs and friends**                | DMs, groups, requests, friends list                                       | Last comparisons with Discord                                                            |
| 🟡  | **Threads and forums**             | Threads, forum and media channels, new posts                              | Opened forum posts aren't compared yet                                                   |
| ✅  | **Member list**                    | Everything                                                                |                                                                                          |
| 🟡  | **Profiles**                       | Popouts, full profile, editor, roles, Mod View                            | Reacting and replying to a status                                                        |
| ✅  | **Unreads, notifications, search** | Everything                                                                |                                                                                          |
| 🟡  | **Bots and commands**              | Slash commands with every option type, app launcher, right-click commands | Activities can't be started                                                              |
| ✅  | **User settings**                  | All pages, in all of Discord's languages                                  | Compact messages and media filters save, but do nothing yet                              |
| 🟡  | **Server settings**                | Nearly every page, members, bans, boosts                                  | Raid alerts                                                                              |
| 🟡  | **Themes**                         | Discord's color themes and the editor                                     | Last comparisons with Discord                                                            |
| ✅  | **Plugins**                        | Import, settings, full access to the client, changing any part of the app |                                                                                          |
| 🟡  | **Voice and video**                | Calls, stages, camera, screen share, encryption                           | Krisp, whose module only runs in an app signed by Discord. Last comparisons with Discord |

The desktop app also has push to talk in the background, games in your status, the tray and its own updates. Overlay and clips are missing.

**Left out on purpose:** tracking, Nitro ads, the shop, quests, AI search and summaries, Family Center, achievements.

## Running it

You need [Node](https://nodejs.org) 22.12 or newer and [pnpm](https://pnpm.io/installation) 10.

```bash
git clone https://github.com/Darker-Ink/inkcord.git
cd inkcord
pnpm install
pnpm dev
```

The first start downloads the properties that Discord's own apps send, from cordapi.dolfi.es. After that they're cached.

| Command                | What it does                                                          |
| ---------------------- | --------------------------------------------------------------------- |
| `pnpm dev`             | The web app with hot reload                                           |
| `pnpm desktop`         | The desktop app with hot reload                                       |
| `pnpm start:desktop`   | The desktop app as people get it: faster, much less memory, no reload |
| `pnpm build`           | Builds the web app into `apps/web/dist`                               |
| `pnpm package:desktop` | Makes an installer for your system in `apps/desktop/release`          |

On Linux, calls in the desktop app need `libpulse0` and `libasound2`.

## Testing it

There are no automated tests. Changes are tried by hand and compared with [Discord Canary](https://canary.discord.com), side by side.

1. Use a throwaway account, never your main one.
2. To stay off Discord, pick another server with the button at the top right of the login. You can type its address or [enter every address yourself](#using-another-server).
3. To always start on a test server in dev, copy `apps/web/.env.example` to `apps/web/.env.local` and fill in its addresses.
4. Judge speed and memory with `pnpm start:desktop` or `pnpm build`, not in dev mode.

## Using another server

The button at the top right of the login asks for an address, like `api.example.com`, and reads `https://api.example.com/.well-known/discord-instance`:

```json
{
  "name": "Example",
  "endpoints": {
    "api": "https://api.example.com",
    "gateway": "wss://gateway.example.com",
    "cdn": "https://cdn.example.com",
    "media_proxy": "https://media.example.com"
  }
}
```

| Field                   | Needed | What it's for                                                 |
| ----------------------- | ------ | ------------------------------------------------------------- |
| `name`                  | No     | Shown in the login. Without it, the API's host is shown       |
| `endpoints.api`         | Yes    | The API, without the version. Requests go to `/v9/…` after it |
| `endpoints.gateway`     | Yes    | The gateway                                                   |
| `endpoints.cdn`         | Yes    | Avatars, icons, emoji and files                               |
| `endpoints.media_proxy` | No     | Pictures from other sites. Without it, the CDN is used        |

Everything else in the file is ignored. The addresses need `https` and `wss`, except on `localhost`, and can't be Discord's own. The server has to allow requests from other websites (CORS), for this file too.

Switching logs you out first, so a token never goes to another server.

## Contributing

Pick something from [PROGRESS.md](PROGRESS.md) or [open an issue](https://github.com/Darker-Ink/inkcord/issues). If a [discord-mana](https://github.com/Darker-Ink/discord-components) component is missing something, change our copy in `packages/mana`.

Run these before you push:

```bash
pnpm lint --fix
pnpm format
pnpm typecheck
```

Commit messages look like `feat: add the channel list`. Every push to master publishes the website.

**Built with** React 19, TypeScript, Vite, Zustand and Electron.

## License

Our code is under the [MIT license](LICENSE). Inkcord isn't made by or affiliated with Discord Inc. What belongs to Discord is listed in [NOTICE.md](NOTICE.md).
