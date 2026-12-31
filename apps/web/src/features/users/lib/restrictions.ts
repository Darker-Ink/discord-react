import {
  CircleCheckIcon,
  CircleInformationIcon,
  DenyIcon,
  EyeSlashIcon,
  WarningIcon,
  ButtonColors,
} from 'discord-mana';
import { blockUser, ignoreUser } from './actions';

export type Restriction = 'block' | 'ignore';

/** The two ways to get away from someone, and what each one changes. */
export const RESTRICTIONS = {
  block: {
    icon: DenyIcon,
    name: 'Block',
    summary: 'Stop direct contact and limit what they view',
    buttonColor: ButtonColors.RED,
    apply: blockUser,

    effects: [
      {
        icon: CircleCheckIcon,
        title: 'Stop direct messages',
        description: 'You can unhide past messages if you want',
      },
      {
        icon: CircleCheckIcon,
        title: 'Limit access to your profile and activity',
        description: "They won't see your mutual friends, bio, or status",
      },
      {
        icon: WarningIcon,
        title: 'They can interact with you in GDMs and servers',
        description: "If you join a voice channel they're active in, we'll let you know",
      },
    ],

    alternative: {
      restriction: 'ignore',
      heading: 'Too much?',
      title: 'Ignore instead',
      description: 'Get space from them without letting them know',
    },
  },

  ignore: {
    icon: EyeSlashIcon,
    name: 'Ignore',
    summary: 'Get space without letting them know',
    buttonColor: ButtonColors.BRAND,
    apply: ignoreUser,

    effects: [
      {
        icon: CircleCheckIcon,
        title: 'Hide their profile and messages',
        description: 'You can unhide them at any time',
      },
      {
        icon: CircleCheckIcon,
        title: 'Mute their notifications and activity',
        description: "You'll see less of them on Discord",
      },
      {
        icon: CircleInformationIcon,
        title: 'They can still message you and see your activity',
        description: "They won't know you ignored them",
      },
    ],

    alternative: {
      restriction: 'block',
      heading: 'Not enough?',
      title: 'Block instead',
      description: 'Stop direct contact and limit what they view',
    },
  },
} as const;
