import type { Invite } from '@discord/core';
import { InviteType, OverwriteType, PermissionFlagsBits, type APIExtendedInvite } from 'discord-api-types/v10';
import { sampleChannels, sampleGuild, sampleRoles, sampleUsers, type ModalSamples } from '@/features/modal-gallery';
import type { InviteSuggestion } from './lib/suggestions';
import * as invites from './lib/inviteSamples';
import { inviteModals } from './modals';

const accept = (invite: Invite) => inviteModals.acceptInvite.open({ inviteKey: invite.code, invite });

const { general, voice } = sampleChannels;
const { cap, graggle, locke, me, nelly, phibi } = sampleUsers;

const suggestions: InviteSuggestion[] = [
  { type: 'user', user: cap, status: 'dnd' },
  { type: 'group', group: { id: '710', name: 'Soup club', recipients: [cap, locke] } },
  { type: 'user', user: phibi, status: 'idle' },
  { type: 'user', user: nelly, status: 'online' },
  { type: 'user', user: graggle, isMember: true },
  { type: 'user', user: locke, isMember: true },
];

const options = {
  guild: { ...sampleGuild, features: [] },
  channel: general,
  member: { id: me.id, permissions: '0' },
  suggestions,
  assignableRoles: sampleRoles,
  invite: { code: 'soup-time', max_age: 604_800, max_uses: 0, temporary: false },
};

const createInvite = (code: string, inviter: APIExtendedInvite['inviter'], maxAge: number): APIExtendedInvite => ({
  type: InviteType.GroupDM,
  code,
  inviter,
  channel: null,
  max_age: maxAge,
  max_uses: 0,
  uses: 0,
  temporary: false,
  created_at: new Date().toISOString(),
  expires_at: maxAge > 0 ? new Date(Date.now() + maxAge * 1000).toISOString() : null,
});

export const samples: ModalSamples = {
  title: 'Invites',
  modals: {
    'Invite people': () => inviteModals.invitePeople.open(options),
    'Invite to voice channel': () => inviteModals.invitePeople.open({ ...options, channel: voice }),

    'Invite to private channel': () => {
      return inviteModals.invitePeople.open({
        ...options,
        channel: {
          ...general,
          permission_overwrites: [
            {
              id: sampleGuild.id,
              type: OverwriteType.Role,
              allow: '0',
              deny: String(PermissionFlagsBits.ViewChannel),
            },
          ],
        },
      });
    },

    'Invite people without friends': () => inviteModals.invitePeople.open({ ...options, suggestions: [] }),

    'Invite with custom link': () => {
      return inviteModals.invitePeople.open({
        ...options,
        guild: { ...options.guild, vanity_url_code: 'wumpus' },
        member: { id: nelly.id, permissions: '0' },
        invite: undefined,
      });
    },

    'Invite link settings': () => inviteModals.invitePeople.open({ ...options, startsWithSettings: true }),
    'Making the invite': () => inviteModals.invitePeople.open({ ...options, invite: undefined }),

    'Making the invite without friends': () => {
      return inviteModals.invitePeople.open({ ...options, suggestions: [], invite: undefined });
    },

    'Accept invite': () => accept(invites.server),
    'Accept invite, nickname': () => accept(invites.withNickname),
    'Accept invite, roles': () => accept(invites.withRoles),
    'Accept invite, long name': () => accept(invites.longName),
    'Accept invite, splash': () => accept(invites.withSplash),
    'Accept guest invite': () => accept(invites.guest),
    'Accept stream invite': () => accept(invites.stream),
    'Accept activity invite': () => accept(invites.activity),
    'Accept group invite': () => accept(invites.group),
    'Accept unnamed group invite': () => accept(invites.unnamedGroup),
    'Invalid invite': () => inviteModals.invalidInvite.open({ isTemporary: false }),
    'Invite failed to load': () => inviteModals.invalidInvite.open({ isTemporary: true }),
    'Invite permission required': () => inviteModals.permissionRequired.open(),

    'Group invites': () => {
      return inviteModals.inviteList.open({
        channelId: '700',
        invites: [createInvite('a8sKd2Qp', me, 86_400), createInvite('soupclub', nelly, 0)],
      });
    },

    'Group invites loading': () => inviteModals.inviteList.open({ channelId: '700' }),
    'No group invites': () => inviteModals.inviteList.open({ channelId: '700', invites: [] }),
    'Transfer group': () => inviteModals.transferGroup.open({ channelId: '700', owner: me, newOwner: nelly }),
  },
};
