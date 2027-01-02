import { configureAnchor, configureMaskedLink } from 'discord-mana';
import { startBlockedSites } from './blockedSites';
import { followLink } from './followLink';
import { findAppAction } from './openInApp';

/** Makes links to something in Discord open in this client, also those in embeds, profiles and settings. */
export const startLinks = () => {
  startBlockedSites();
  configureMaskedLink({ onLinkClick: followLink });

  configureAnchor({
    getDefaultLinkInterceptor: (href) => {
      const open = findAppAction(href);

      return open
        ? (event) => {
            event.preventDefault();
            open();
          }
        : undefined;
    },
  });
};
