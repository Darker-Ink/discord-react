import { StandingState } from '@discord/core';
import { t } from '@discord/i18n';
import {
  CircleCheckIcon,
  CircleErrorIcon,
  CircleQuestionIcon,
  CircleXIcon,
  tokens,
  WarningIcon,
  type ColorToken,
} from 'discord-mana';
import type { IconDecoration, SettingIcon } from '@/features/settings/lib/nodes/types';

const { colors, unsafe_rawColors: rawColors } = tokens;

export const TERMS_URL = 'https://discord.com/terms';
export const GUIDELINES_URL = 'https://discord.com/guidelines';

/** On the page itself. */
interface StandingLook {
  name: (typeof t)['SAFETY_HUB_ACCOUNT_STANDING_ALL_GOOD_SHORT'];
  title: (typeof t)['SAFETY_HUB_ACCOUNT_STANDING_ALL_GOOD_TITLE_V2'];

  /** When everything is fine it's another one, with links in it. */
  description?: (typeof t)['SAFETY_HUB_ACCOUNT_STANDING_LIMITED_DESCRIPTION_V2'];

  icon: SettingIcon;
  color: ColorToken;

  /** In the row that opens the page. */
  row: IconDecoration;
}

/** From the best to the worst, as they're next to each other on the page. */
export const STANDING_LOOKS: [state: number, look: StandingLook][] = [
  [
    StandingState.AllGood,
    {
      name: t.SAFETY_HUB_ACCOUNT_STANDING_ALL_GOOD_SHORT,
      title: t.SAFETY_HUB_ACCOUNT_STANDING_ALL_GOOD_TITLE_V2,
      icon: CircleCheckIcon,
      color: colors.STATUS_POSITIVE,
      row: {
        icon: CircleCheckIcon,
        color: colors.ICON_FEEDBACK_POSITIVE,
        backgroundColor: colors.BACKGROUND_FEEDBACK_MOD_POSITIVE,
      },
    },
  ],
  [
    StandingState.Limited,
    {
      name: t.SAFETY_HUB_ACCOUNT_STANDING_LIMITED_SHORT,
      title: t.SAFETY_HUB_ACCOUNT_STANDING_LIMITED_TITLE_V2,
      description: t.SAFETY_HUB_ACCOUNT_STANDING_LIMITED_DESCRIPTION_V2,
      icon: CircleErrorIcon,
      color: colors.STATUS_WARNING,
      row: {
        icon: WarningIcon,
        color: colors.ICON_FEEDBACK_WARNING,
        backgroundColor: colors.BACKGROUND_FEEDBACK_MOD_WARNING,
      },
    },
  ],
  [
    StandingState.VeryLimited,
    {
      name: t.SAFETY_HUB_ACCOUNT_STANDING_VERY_LIMITED_SHORT,
      title: t.SAFETY_HUB_ACCOUNT_STANDING_VERY_LIMITED_TITLE_V2,
      description: t.SAFETY_HUB_ACCOUNT_STANDING_VERY_LIMITED_DESCRIPTION_V2,
      icon: CircleErrorIcon,
      color: rawColors.ORANGE_345,
      row: { icon: WarningIcon, color: rawColors.ORANGE_345, backgroundColor: rawColors.OPACITY_ORANGE_12 },
    },
  ],
  [
    StandingState.AtRisk,
    {
      name: t.SAFETY_HUB_ACCOUNT_STANDING_AT_RISK_SHORT,
      title: t.SAFETY_HUB_ACCOUNT_STANDING_AT_RISK_TITLE_V2,
      description: t.SAFETY_HUB_ACCOUNT_STANDING_AT_RISK_DESCRIPTION,
      icon: CircleErrorIcon,
      color: colors.ICON_FEEDBACK_CRITICAL,
      row: {
        icon: CircleErrorIcon,
        color: colors.ICON_FEEDBACK_CRITICAL,
        backgroundColor: colors.BACKGROUND_FEEDBACK_MOD_CRITICAL,
      },
    },
  ],
  [
    StandingState.Suspended,
    {
      name: t.SAFETY_HUB_ACCOUNT_STANDING_SUSPENDED_SHORT,
      title: t.SAFETY_HUB_ACCOUNT_STANDING_SUSPENDED_TITLE_V2,
      description: t.SAFETY_HUB_ACCOUNT_STANDING_SUSPENDED_DESCRIPTION_V2,
      icon: CircleXIcon,
      color: colors.ICON_MUTED,
      row: { icon: CircleXIcon, color: colors.ICON_MUTED, backgroundColor: colors.BACKGROUND_MOD_MUTED },
    },
  ],
];

const LOOKS = new Map(STANDING_LOOKS);

export const getStandingLook = (state: number) => LOOKS.get(state);

/** Until Discord answered. */
export const UNKNOWN_STANDING: IconDecoration = {
  icon: CircleQuestionIcon,
  color: colors.ICON_MUTED,
  backgroundColor: colors.BACKGROUND_MOD_MUTED,
};
