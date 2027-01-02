import type { MessageActions } from 'discord-mana';
import { openLink } from '@/features/message-modals/lib/links';
import { client } from '@/shared/lib/client';
import { openAnyLink } from './followLink';
import { goToChannel } from './goToChannel';
import { openNamedPage } from './guildPages';

/** The file of a link that someone pasted. Its address has ended after a day. */
const openAttachment = async (url: string) =>
  openLink(await client.messages.refreshAttachmentUrl(url).catch(() => url));

/** What links and channel names in text do, wherever it's shown. */
export const LINK_ACTIONS = {
  openLink: openAnyLink,

  onMarkdownInteraction: (interaction) => {
    if (interaction.type === 'channel') {
      void goToChannel(interaction);
    } else if (interaction.type === 'staticRoute') {
      openNamedPage(interaction.guildId, interaction.route, interaction.itemId);
    } else if (interaction.type === 'link' && interaction.event.currentTarget.localName !== 'a') {
      // The other links go through `followLink`.
      void openAttachment(interaction.href);
    }
  },
} satisfies MessageActions;
