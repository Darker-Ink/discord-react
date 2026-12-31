# discord-mana

This client's own copy of [discord-components](https://github.com/Darker-Ink/discord-components), taken from commit `1f08248f4f87`. Change it here when the client needs something new.

```tsx
import { AppRoot, Button } from 'discord-mana';
```

| Folder         | Contents                                                 |
| -------------- | -------------------------------------------------------- |
| `tokens`       | Colors, spacing, fonts and themes                        |
| `icons`        | Discord's icons and artwork                              |
| `components`   | Buttons, inputs, selects, modals, menus, toasts and more |
| `messages`     | Messages, embeds, attachments, profiles and member list  |
| `markdown`     | Discord's markdown                                       |
| `slate`        | The chat input                                           |
| `emoji`        | Emoji artwork                                            |
| `discord-mana` | Exports all of the above                                 |

The message builder and the sites aren't here, since the client doesn't use them. Packages are imported from their source, so there is no build step.

The emoji artwork has its own licenses: Twemoji is CC-BY 4.0, Noto Emoji is under the SIL Open Font License 1.1 and Fluent UI Emoji is MIT.
