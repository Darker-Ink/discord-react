import { intl, t } from '@discord/i18n';
import type { AutomodAlertInfo } from './readAutomodAlert';

const UPDATES: Record<string, () => string> = {
  nickname_update: () => intl.string(t.GUILD_AUTOMOD_POST_TO_CHANNEL_HEADER_BLOCK_NICKNAME_UPDATE),
  nickname_reset: () => intl.string(t.GUILD_AUTOMOD_POST_TO_CHANNEL_HEADER_BLOCK_NICKNAME_RESET),
};

const QUARANTINES: Record<string, () => string> = {
  message_send: () => intl.string(t.GUILD_AUTOMOD_POST_TO_CHANNEL_HEADER_QUARANTINE_USER_MESSAGE_SEND),
  guild_join: () => intl.string(t.GUILD_AUTOMOD_POST_TO_CHANNEL_HEADER_QUARANTINE_USER_ON_GUILD_JOIN),
  username_update: () => intl.string(t.GUILD_AUTOMOD_POST_TO_CHANNEL_HEADER_QUARANTINE_USERNAME_UPDATE),
  clan_tag_update: () => intl.string(t.GUILD_AUTOMOD_POST_TO_CHANNEL_HEADER_QUARANTINE_CLAN_TAG_UPDATE),
};

/** What AutoMod did about someone's name, for alerts that aren't about a message. */
export const describeNameAlert = ({ nameKind, nameAction, nameUpdate, nameEvent }: AutomodAlertInfo) => {
  if (!nameKind) {
    return undefined;
  }

  switch (nameAction) {
    case 'block_profile_update':
      return UPDATES[nameUpdate ?? '']?.();

    case 'quarantine_user':
      return QUARANTINES[nameEvent ?? '']?.();

    case 'block_guest_join':
      return intl.string(t.GUILD_AUTOMOD_POST_TO_CHANNEL_HEADER_BLOCK_GUEST_ON_GUILD_JOIN);

    default:
      return undefined;
  }
};

/** Which of someone's names AutoMod didn't allow. */
export const describeNameKind = (kind: string) => {
  switch (kind) {
    case 'nickname':
      return intl.string(t.GUILD_AUTOMOD_POST_TO_CHANNEL_REASON_NICKNAME);

    case 'display_name':
      return intl.string(t.GUILD_AUTOMOD_POST_TO_CHANNEL_REASON_GLOBAL_NAME);

    case 'clan_tag':
      return intl.string(t.GUILD_AUTOMOD_POST_TO_CHANNEL_REASON_CLAN_TAG);

    default:
      return intl.string(t.GUILD_AUTOMOD_POST_TO_CHANNEL_REASON_USERNAME);
  }
};
