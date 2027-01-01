import { sampleChannels, sampleGuild, sampleRoles, sampleUsers, type ModalSamples } from '@/features/modal-gallery';
import { moderationModals } from './modals';

const guildId = sampleGuild.id;
const { nelly, phibi, cap, graggle, locke } = sampleUsers;
const manyUsers = [nelly, phibi, cap, graggle, locke];

const logEdit = (value?: unknown) => console.info('Saved', value);

const inTwoHours = () => new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();

const openSampleRoles = (memberCount: number) => {
  return moderationModals.editRoles.open({
    guildId,
    roles: sampleRoles,

    members: manyUsers
      .map((user, index) => ({ user, roles: sampleRoles.slice(index + 1).map(({ id }) => id) }))
      .slice(0, memberCount),
  });
};

export const samples: ModalSamples = {
  title: 'Moderation',
  modals: {
    Kick: () => moderationModals.kick.open({ guildId, users: [nelly] }),
    'Kick many': () => moderationModals.kick.open({ guildId, users: manyUsers }),

    Ban: () => moderationModals.ban.open({ guildId, users: [nelly] }),
    'Ban many': () => moderationModals.ban.open({ guildId, users: manyUsers }),

    Timeout: () => moderationModals.timeout.open({ guildId, users: [nelly] }),
    'Timeout many': () => moderationModals.timeout.open({ guildId, users: manyUsers }),
    'Remove timeout': () => moderationModals.removeTimeout.open({ guildId, user: nelly, until: inTwoHours() }),

    'Remove timeout from many': () => {
      return moderationModals.removeTimeouts.open({ guildId, userIds: manyUsers.map((user) => user.id) });
    },

    'Ban details': () => {
      return moderationModals.banDetails.open({
        guildId,
        user: locke,
        reason: 'Breaking server rules',
        canRevoke: true,
      });
    },

    'Ban without a reason': () => {
      return moderationModals.banDetails.open({ guildId, user: locke, reason: null, canRevoke: true });
    },

    'Prune members': () => moderationModals.prune.open({ guild: sampleGuild, roles: sampleRoles }),

    'Edit roles': () => openSampleRoles(manyUsers.length),
    'Edit roles of three members': () => openSampleRoles(3),
    'Edit roles of one member': () => openSampleRoles(1),

    'Add members to role': () => {
      return moderationModals.addRoleMembers.open({
        guildId,
        role: sampleRoles[2],
        members: [sampleUsers.me, ...manyUsers],
      });
    },

    'Delete role': () => moderationModals.deleteRole.open({ guildId, role: sampleRoles[2] }),

    'Delete verification role': () => {
      return moderationModals.deleteRole.open({ guildId, role: sampleRoles[3], isVerificationRole: true });
    },

    'Resolve flag': () => moderationModals.resolveReport.open({ channelId: sampleChannels.general.id }),

    'AutoMod custom message': () => moderationModals.editAutomodMessage.open({ onSave: logEdit }),

    'AutoMod alert channel': () => {
      return moderationModals.editAutomodAlert.open({
        channels: [
          sampleChannels.category,
          sampleChannels.general,
          sampleChannels.artwork,
          sampleChannels.announcements,
        ],

        onSave: logEdit,
      });
    },

    'AutoMod timeout': () => moderationModals.editAutomodTimeout.open({ onSave: logEdit }),

    'AutoMod unsaved changes': () => {
      return moderationModals.discardAutomodChanges.open({ ruleName: 'Block Custom Words', onConfirm: logEdit });
    },

    'AutoMod remove rule': () => {
      return moderationModals.removeAutomodRule.open({ ruleName: 'Block Custom Words', onConfirm: logEdit });
    },

    'Remove mention raid restrictions': () => {
      return moderationModals.removeMentionRaidRestrictions.open({ onConfirm: logEdit });
    },
  },
};
