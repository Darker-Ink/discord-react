import { hasAgeGroup, type SpaceGate } from '@discord/core';
import { intl, t } from '@discord/i18n';
import type { ReactNode } from 'react';
import { client } from '@/shared/lib/client';
import { getRestrictedSpacesArticle } from './articles';

interface GateTexts {
  title: string;
  description: ReactNode;

  /** Null when there's nothing the user can do. */
  actionText: string | null;
}

/** What to say about an age-restricted channel, or about a whole server. */
export const getGateTexts = (gate: NonNullable<SpaceGate>, isServer: boolean): GateTexts => {
  const title = intl.string(isServer ? t.NSFW_SERVER_TITLE : t.NSFW_TITLE);

  if (gate === 'underage') {
    const helpURL = getRestrictedSpacesArticle();

    return {
      title: intl.string(isServer ? t.AGE_GATE_NSFW_SERVER_UNDERAGE_HEADER : t.AGE_GATE_NSFW_UNDERAGE_HEADER),

      description: intl.format(isServer ? t.AGE_GATE_NSFW_SERVER_UNDERAGE_BODY : t.AGE_GATE_NSFW_UNDERAGE_BODY, {
        helpURL,
      }),

      actionText: null,
    };
  }

  if (gate === 'question') {
    return {
      title,
      description: intl.string(isServer ? t.AGE_GATE_NSFW_SERVER_DESCRIPTION : t.AGE_GATE_NSFW_DESCRIPTION),
      actionText: intl.string(t.NSFW_ACCEPT),
    };
  }

  if (hasAgeGroup(client.stores.currentUser.getState().user)) {
    return {
      title,

      description: intl.format(
        isServer
          ? t.TIGGER_PAWTECT_GUILD_CONFIRMATION_DESCRIPTION_VERIFIED_SERVER_V2
          : t.TIGGER_PAWTECT_GUILD_CONFIRMATION_DESCRIPTION_VERIFIED_V2,
        {},
      ),

      actionText: intl.string(t.TIGGER_PAWTECT_GUILD_CONFIRMATION_REVERIFY_V2),
    };
  }

  return {
    title,

    description: intl.string(
      isServer
        ? t.TIGGER_PAWTECT_GUILD_CONFIRMATION_DESCRIPTION_SERVER_V2
        : t.TIGGER_PAWTECT_GUILD_CONFIRMATION_DESCRIPTION_V2,
    ),

    actionText: intl.string(t.TIGGER_PAWTECT_GUILD_CONFIRMATION_V2),
  };
};
