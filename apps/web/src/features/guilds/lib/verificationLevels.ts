import { intl, t } from '@discord/i18n';
import { GuildVerificationLevel } from 'discord-api-types/v10';

const ACCOUNT_MINUTES = 5;
const MEMBER_MINUTES = 10;

/** What someone needs before they can write in a server. */
export const getVerificationLevels = () => [
  {
    name: intl.string(t.VERIFICATION_LEVEL_NONE),
    value: GuildVerificationLevel.None,
    desc: intl.string(t.VERIFICATION_LEVEL_NONE_CRITERIA),
  },
  {
    name: intl.string(t.VERIFICATION_LEVEL_LOW),
    value: GuildVerificationLevel.Low,
    desc: intl.string(t.VERIFICATION_LEVEL_LOW_CRITERIA),
  },
  {
    name: intl.string(t.VERIFICATION_LEVEL_MEDIUM),
    value: GuildVerificationLevel.Medium,
    desc: intl.formatToPlainString(t.VERIFICATION_LEVEL_MEDIUM_CRITERIA, { min: ACCOUNT_MINUTES }),
  },
  {
    name: intl.string(t.VERIFICATION_LEVEL_HIGH),
    value: GuildVerificationLevel.High,
    desc: intl.formatToPlainString(t.VERIFICATION_LEVEL_HIGH_CRITERIA, { min: MEMBER_MINUTES }),
  },
  {
    name: intl.string(t.VERIFICATION_LEVEL_VERY_HIGH),
    value: GuildVerificationLevel.VeryHigh,
    desc: intl.string(t.VERIFICATION_LEVEL_VERY_HIGH_CRITERIA),
  },
];
