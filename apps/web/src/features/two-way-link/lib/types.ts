import type { IconProps } from 'discord-mana';
import type { ComponentType, ReactNode } from 'react';
import type { AppRequest } from '@/features/apps';

export type TwoWayPlatform = 'crunchyroll' | 'playstation' | 'xbox';

export interface Picture {
  src: string;
  width: number;
  height: number;
}

/** What the user gets from it. */
export interface Benefit {
  icon: ComponentType<IconProps>;
  label: string;
  hint?: string;
}

/** What the window says while it asks the user to sign in. */
interface SignInTexts {
  picture: Picture;
  title: string;
  body: string;
}

/** All that differs between the platforms. The functions are for texts, which depend on the language. */
export interface PlatformLink {
  /** What the platform's app asks for. */
  request: AppRequest;

  getIntro: () => {
    picture: Picture;
    title: string;

    /** For accounts that were connected before this existed. */
    reconnectTitle?: string;

    body: ReactNode;
    benefits: Benefit[];

    /** Below the benefits, for platforms that don't have it in the body. */
    helpURL?: string;
  };

  getSignIn: () => SignInTexts & {
    /** Where the user is sent. */
    address?: string;
  };

  getWaiting: () => SignInTexts;

  getFailed: (code: number | undefined) => { title: string; body: string };
  getLinked: () => { picture: Picture; title: string; body: string; content?: ReactNode };
}

/** What the platform's page sent back. */
export interface LinkAnswer {
  code: string;
  state: string;
}
