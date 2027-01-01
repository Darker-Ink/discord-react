import { t } from '@discord/i18n';
import {
  CircleCheckIcon,
  CircleInformationIcon,
  DenyIcon,
  EyeSlashIcon,
  WarningIcon,
  ButtonColors,
} from 'discord-mana';

export type Restriction = 'block' | 'ignore';

/** The two ways to get away from someone, and what each one changes. */
export const RESTRICTIONS = {
  block: {
    icon: DenyIcon,
    title: t.BLOCK_USER_CONFIRM_TITLE,
    name: t.BLOCK,
    summary: t.BLOCK_USER_CONFIRM_SUBTITLE,
    buttonColor: ButtonColors.RED,

    effects: [
      {
        icon: CircleCheckIcon,
        title: t.BLOCKING_CONTEXT_STOP_DMS,
        description: t.BLOCKING_CONTEXT_STOP_DMS_DESCRIPTION,
      },
      {
        icon: CircleCheckIcon,
        title: t.BLOCKING_CONTEXT_LIMIT_PROFILE_ACCESS,
        description: t.BLOCKING_CONTEXT_LIMIT_PROFILE_ACCESS_DESCRIPTION,
      },
      {
        icon: WarningIcon,
        title: t.BLOCKING_CONTEXT_SHARED_SPACES,
        description: t.BLOCKING_CONTEXT_SHARED_SPACES_DESCRIPTION,
      },
    ],

    alternative: {
      restriction: 'ignore',
      heading: t.BLOCK_USER_CONFIRM_OTHER_OPTION_SECTION_TITLE,
      title: t.BLOCK_USER_CONFIRM_OTHER_OPTION_TITLE,
      description: t.BLOCK_USER_CONFIRM_OTHER_OPTION_SUBTITLE,
      buttonText: t.BLOCK_USER_CONFIRM_OTHER_OPTION_CTA_TEXT,
      guide: t.BLOCK_USER_CONFIRM_CTA_DESKTOP_FOOTER,
    },
  },

  ignore: {
    icon: EyeSlashIcon,
    title: t.IGNORE_USER_CONFIRM_TITLE,
    name: t.IGNORE,
    summary: t.IGNORE_USER_CONFIRM_SUBTITLE,
    buttonColor: ButtonColors.BRAND,

    effects: [
      {
        icon: CircleCheckIcon,
        title: t.IGNORE_USER_CONFIRM_EXPLAIN_LINE_1_TITLE,
        description: t.IGNORE_USER_CONFIRM_EXPLAIN_LINE_1_SUBTITLE,
      },
      {
        icon: CircleCheckIcon,
        title: t.IGNORE_USER_CONFIRM_EXPLAIN_LINE_2_TITLE,
        description: t.IGNORE_USER_CONFIRM_EXPLAIN_LINE_2_SUBTITLE,
      },
      {
        icon: CircleInformationIcon,
        title: t.IGNORE_USER_CONFIRM_EXPLAIN_LINE_3_TITLE,
        description: t.IGNORE_USER_CONFIRM_EXPLAIN_LINE_3_SUBTITLE,
      },
    ],

    alternative: {
      restriction: 'block',
      heading: t.IGNORE_USER_CONFIRM_OTHER_OPTION_SECTION_TITLE,
      title: t.IGNORE_USER_CONFIRM_OTHER_OPTION_TITLE,
      description: t.IGNORE_USER_CONFIRM_OTHER_OPTION_SUBTITLE,
      buttonText: t.IGNORE_USER_CONFIRM_OTHER_OPTION_CTA_TEXT,
      guide: t.IGNORE_USER_CONFIRM_CTA_DESKTOP_FOOTER,
    },
  },
} as const;
