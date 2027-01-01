import { RelationshipType, type User } from '@discord/core';
import { sampleChannels, sampleGuild, sampleMessage, sampleUsers, type ModalSamples } from '@/features/modal-gallery';
import { sampleDestinations } from '@/features/message-modals/sampleMessages';
import { sampleReportMenu, startSampleAt } from './lib/report/sampleReportMenu';
import { acceptStranger } from './lib/relationships';
import type { CustomStatus } from './lib/customStatus';
import { userModals } from './modals';
import { client } from '@/shared/lib/client';
import type { Person } from '@/shared/lib/names';

const { me, nelly, phibi, cap, graggle, locke } = sampleUsers;

const log = (value?: unknown) => console.info('Saved', value);

const code = ['48213', '90471', '55620', '13894', '72205', '66017', '30958', '81146', '27739'];

const openSampleReport = (nodeId: number) => {
  return userModals.report.open({
    menu: startSampleAt(nodeId),
    subject: { name: 'message', message: sampleMessage, canDelete: true },
  });
};

const openSampleProfile = (props: Partial<Parameters<typeof userModals.profile.open>[0]> = {}) => {
  return userModals.profile.open({
    user: nelly,
    currentUser: me,
    relationshipType: 1,
    profile: {
      user: nelly,
      user_profile: { bio: 'Soup enjoyer.\nAsk me about the **recipe**.', pronouns: 'they/them' },
    },
    presence: { status: 'online' },
    friendsSince: new Date('2024-01-05T12:00:00.000Z'),
    mutualFriends: [
      { ...phibi, presence: { status: 'idle' } },
      { ...cap, presence: { status: 'dnd' } },
    ],
    mutualGuilds: [sampleGuild],
    invitableGuilds: [{ ...sampleGuild, channelId: sampleChannels.general.id }],
    ...props,
  });
};

const soup = { id: null, name: '🍲', animated: false };

const openSampleStatus = (current: CustomStatus) => {
  return userModals.customStatus.open({ user: me, current, onSave: log });
};

const friends = [nelly, phibi, cap, graggle, locke];

/** Isn't in the server. */
const newFriend = { ...locke, id: '1399999999999999999', username: 'newfriend' };

const openSampleFriends = (people: Person[]) => {
  for (const user of people) {
    client.dispatch('RELATIONSHIP_ADD', { id: user.id, type: RelationshipType.Friend, user: user as User });
  }

  return userModals.friendsInServer.open({ guild: sampleGuild });
};

export const samples: ModalSamples = {
  title: 'People',
  modals: {
    'Full profile': () => openSampleProfile(),
    'Profile of a stranger': () => openSampleProfile({ relationshipType: 0, friendsSince: null }),
    'Profile with a request': () => openSampleProfile({ relationshipType: 3, friendsSince: null }),
    'Profile you sent a request': () => openSampleProfile({ relationshipType: 4, friendsSince: null }),
    'Profile you blocked': () => openSampleProfile({ relationshipType: 2, friendsSince: null }),
    'Profile you ignore': () => openSampleProfile({ isIgnored: true }),
    'Profile without a bio': () => openSampleProfile({ profile: { user: nelly }, mutualFriends: [], mutualGuilds: [] }),

    'Share profile': () => userModals.shareProfile.open({ user: nelly, destinations: sampleDestinations }),

    'Set status': () => userModals.customStatus.open({ user: me, onSave: log }),
    'Edit status': () => openSampleStatus({ text: 'Making soup', emoji: soup, expiresAt: null }),
    'Status with an emoji': () => openSampleStatus({ text: '', emoji: soup, expiresAt: null }),

    'Status that ends soon': () => {
      return openSampleStatus({ text: 'Making soup', emoji: null, expiresAt: Date.now() + 40 * 60 * 1000 });
    },

    'Change nickname': () => {
      return userModals.nickname.open({
        guildId: sampleGuild.id,
        user: { ...nelly, nick: 'Soup person' },
        isMe: false,
        canChange: true,
      });
    },

    'Change own nickname': () => {
      return userModals.nickname.open({ guildId: sampleGuild.id, user: me, isMe: true, canChange: true });
    },

    'Nickname without permission': () => {
      return userModals.nickname.open({ guildId: sampleGuild.id, user: nelly, isMe: false, canChange: false });
    },

    'Friend nickname': () => userModals.friendNickname.open({ user: nelly }),

    'Change friend nickname': () => {
      return userModals.friendNickname.open({ user: { ...nelly, nick: 'Soup person' } });
    },

    'Remove friend': () => userModals.removeFriend.open({ user: nelly }),
    'Message a stranger': () => userModals.messageStranger.open({ onConfirm: log }),

    'Accept a stranger': () => {
      return userModals.acceptStranger.open({ onConfirm: () => void acceptStranger(graggle) });
    },

    Block: () => userModals.block.open({ user: nelly }),
    'Block someone ignored': () => userModals.block.open({ user: nelly, isIgnored: true }),
    Ignore: () => userModals.ignore.open({ user: nelly }),
    'Block and report': () => userModals.blockAndReport.open({ user: nelly, onReport: log }),

    'Report a message': () => openSampleReport(1),
    'Report, checkboxes': () => openSampleReport(2),
    'Report, radio buttons': () => openSampleReport(3),
    'Report, country': () => openSampleReport(4),
    'Report, summary': () => openSampleReport(5),
    'Report, sent': () => openSampleReport(6),

    'Report a user': () => {
      return userModals.report.open({ menu: sampleReportMenu, subject: { name: 'user', user: nelly } });
    },

    'Turn off DMs': () => userModals.turnOffDms.open({ guild: sampleGuild, onTurnOff: log }),

    'Friends in server': () => openSampleFriends(friends),
    'Friends in server, loading': () => openSampleFriends([...friends, newFriend]),

    'Verify device': () => {
      return userModals.verifyDevice.open({
        user: nelly,
        code,
        isVerified: false,
        verifiedDeviceCount: 1,
        isMyKeyPersistent: true,
        isTheirKeyPersistent: false,
        onVerify: log,
        onClear: log,
      });
    },

    'Verify device while loading': () => {
      return userModals.verifyDevice.open({
        user: nelly,
        code: null,
        isVerified: false,
        isMyKeyPersistent: false,
        isTheirKeyPersistent: false,
        onVerify: log,
        onClear: log,
      });
    },
  },
};
