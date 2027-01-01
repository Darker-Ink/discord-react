import { intl, t } from '@discord-react/intl';
import type { MemberListI18n } from 'discord-mana';

export const createMemberListText = (): MemberListI18n => ({
  GUILD_OWNER: intl.string(t.GUILD_OWNER),

  PREMIUM_GUILD_SUBSCRIPTION_TOOLTIP: (date) =>
    intl.formatToPlainString(t.PREMIUM_GUILD_SUBSCRIPTION_TOOLTIP, { date }),

  MEMBERS_GROUP_LABEL: (title, count) => intl.formatToPlainString(t.CHANNEL_MEMBERS_A11Y_LABEL, { title, count }),
  STATUS_ONLINE: intl.string(t.STATUS_ONLINE),
  STATUS_OFFLINE: intl.string(t.STATUS_OFFLINE),
  CANNOT_VIEW_THREAD: intl.string(t.THREAD_MEMBER_WITHOUT_ACCESS),
});
