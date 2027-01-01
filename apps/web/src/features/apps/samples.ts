import type { AuthorizeInfo } from '@discord/core';
import { sampleGuild, sampleUsers, type ModalSamples } from '@/features/modal-gallery';
import { client } from '@/shared/lib/client';
import { openAuthorize } from './lib/openAuthorize';
import type { AppRequest } from './lib/types';
import { appModals } from './modals';

const clientId = '1029384756102938475';

export const sampleApp = {
  id: clientId,
  name: 'Soup Bot',
  icon: null,
  description: 'Finds **soup recipes** for your server.',
  summary: '',
  flags: 0,
  bot_public: true,
  bot_require_code_grant: false,
  verify_key: '',
  approximate_guild_count: 1234,
  privacy_policy_url: 'https://example.com/privacy',
  terms_of_service_url: 'https://example.com/terms',
} as unknown as AuthorizeInfo['application'];

const open = (request: Partial<AppRequest>) => () => openAuthorize({ clientId, ...request });

const info = {
  application: sampleApp,
  user: sampleUsers.me,
  bot: { ...sampleUsers.cap, bot: true },
  authorized: false,
  guilds: [{ id: sampleGuild.id, name: sampleGuild.name, icon: null, mfa_level: 0, permissions: '8' }],
};

const authorizedGuild = { ...sampleGuild, mfa_level: 0, permissions: '8' };

export const samples: ModalSamples = {
  title: 'Apps',

  answers: [
    ['GET', /\/disclosures$/, () => ({ disclosures: [1, 2], acked_disclosures: [], all_acked: false })],
    ['GET', /\/oauth2\/authorize\/webhook-channels/, () => [{ id: '401', name: 'general' }]],
    ['GET', /\/oauth2\/authorize/, () => info],
  ],

  modals: {
    'Authorize bot': open({ scopes: ['bot'], permissions: '268446742' }),
    'Authorize bot for server': open({ scopes: ['bot'], guildId: sampleGuild.id, isGuildFixed: true }),

    'Authorize account access': open({
      scopes: ['identify', 'email', 'guilds'],
      responseType: 'code',
      redirectUri: 'https://example.com/callback',
    }),

    'Authorize commands': open({ scopes: ['applications.commands'], integrationType: 1 }),

    'Authorize commands when too young': () => {
      const { user } = client.stores.currentUser.getState();

      client.dispatch('USER_UPDATE', { ...user!, nsfw_allowed: false });

      return open({ scopes: ['applications.commands'], integrationType: 1 })();
    },

    'Authorize webhook': open({ scopes: ['webhook.incoming'] }),
    'Authorize game': open({ scopes: ['openid', 'sdk.social_layer'], integrationType: 1 }),
    'Authorize app without scopes': open({}),
    'Authorize bad link': open({ scopes: ['soup'] }),
    'Authorize at once': open({ scopes: ['identify'], prompt: 'none' }),

    'Report app': () =>
      appModals.report.open({ user: sampleUsers.cap, application: sampleApp, guildId: sampleGuild.id }),

    'App added to server': () => appModals.authorized.open({ application: sampleApp, guild: authorizedGuild }),
    'App added to account': () => appModals.authorized.open({ application: sampleApp }),

    'App added to server with long name': () =>
      appModals.authorized.open({
        application: sampleApp,
        guild: { ...authorizedGuild, name: 'The Most Wonderful Wumpus Hideout' },
      }),

    'App not added': () => appModals.authorizeFailed.open({ message: 'The resource owner denied the request' }),
  },
};
