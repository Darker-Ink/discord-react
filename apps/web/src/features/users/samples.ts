import { sampleGuild, sampleMessage, sampleUsers, type ModalSamples } from '@/features/modal-gallery';
import { sampleReportMenu, startSampleAt } from './lib/report/sampleReportMenu';
import { userModals } from './modals';

const { me, nelly, phibi, cap, graggle } = sampleUsers;

const log = (value?: unknown) => console.info('Saved', value);

const code = ['48213', '90471', '55620', '13894', '72205', '66017', '30958', '81146', '27739'];

const openSampleReport = (nodeId: number) => {
  return userModals.report.open({
    menu: startSampleAt(nodeId),
    subject: { name: 'message', message: sampleMessage, canDelete: true },
  });
};

export const samples: ModalSamples = {
  title: 'People',
  modals: {
    'Full profile': () => {
      return userModals.profile.open({
        user: nelly,
        currentUser: me,
        relationshipType: 1,
        profile: {
          user: nelly,
          user_profile: { bio: 'Soup enjoyer.\nAsk me about the **recipe**.', pronouns: 'they/them' },
        },
        mutualFriends: [phibi, cap],
        mutualGuilds: [sampleGuild],
      });
    },

    'Set status': () => userModals.customStatus.open({ user: me, onSave: log }),

    'Edit status': () => {
      return userModals.customStatus.open({
        user: me,
        onlineStatus: 'dnd',
        current: { text: 'Making soup', emoji: { id: null, name: '🍲', animated: false }, expiresAt: null },
        onSave: log,
      });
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

    'Remove friend': () => userModals.removeFriend.open({ user: nelly }),
    'Message a stranger': () => userModals.messageStranger.open({ onConfirm: log }),
    'Accept a stranger': () => userModals.acceptStranger.open({ user: graggle }),

    Block: () => userModals.block.open({ user: nelly }),
    Ignore: () => userModals.ignore.open({ user: nelly }),
    'Block and report': () => userModals.blockAndReport.open({ user: nelly, onReport: log }),

    'Report a message': () => openSampleReport(1),
    'Report, checkboxes': () => openSampleReport(2),
    'Report, radio buttons': () => openSampleReport(3),
    'Report, text': () => openSampleReport(4),
    'Report, summary': () => openSampleReport(5),
    'Report, sent': () => openSampleReport(6),

    'Report a user': () => {
      return userModals.report.open({ menu: sampleReportMenu, subject: { name: 'user', user: nelly } });
    },

    'Turn off DMs': () => userModals.turnOffDms.open({ guild: sampleGuild, onTurnOff: log }),

    'Friends in server': () => {
      return userModals.friendsInServer.open({
        guild: sampleGuild,
        friends: [{ user: nelly, member: { nick: 'Soup person' } }, { user: phibi }, { user: cap }],
      });
    },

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
