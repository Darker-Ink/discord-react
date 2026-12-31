import { ComponentType, ReactionType } from 'discord-mana';
import { sampleChannels, sampleGuild, sampleMessage, sampleUsers, type ModalSamples } from '@/features/modal-gallery';
import { getReactionCount } from './lib/reactions';
import { messageModals } from './modals';
import {
  imageMessage,
  loadSamplePeople,
  pollMessage,
  publishedMessage,
  reactedMessage,
  sampleDestinations,
  sampleImages,
} from './sampleMessages';

const HOUR = 3_600_000;

const log =
  (name: string) =>
  (...args: unknown[]) =>
    console.info(name, ...args);

const inHours = (hours: number) => new Date(Math.ceil(Date.now() / HOUR + hours) * HOUR);

const [picture] = sampleImages;
const { general } = sampleChannels;

export const samples: ModalSamples = {
  title: 'Messages',
  modals: {
    'Delete message': () => messageModals.deleteMessage.open({ message: sampleMessage, showShiftTip: true }),

    'Delete someone’s message': () => {
      return messageModals.deleteMessage.open({ message: imageMessage, onReport: (onDone) => onDone() });
    },

    'Delete published message': () => messageModals.deleteMessage.open({ message: publishedMessage }),
    'Pin message': () => messageModals.pinMessage.open({ message: sampleMessage, channel: general }),
    'Unpin message': () => messageModals.unpinMessage.open({ message: sampleMessage }),

    'Edit published message': () => {
      return messageModals.editPublishedMessage.open({ message: publishedMessage, content: 'It starts on Saturday!' });
    },

    'Publish message': () => {
      return messageModals.publishMessage.open({ message: publishedMessage, onOpenInsights: log('insights') });
    },

    'Remove embeds': () => messageModals.removeEmbeds.open({ message: sampleMessage }),
    'Remove attachment': () => messageModals.removeAttachment.open({ message: imageMessage, attachment: picture }),
    'Pin failed': () => messageModals.pinFailed.open({ channel: general, code: 30003 }),
    'Unpin failed': () => messageModals.unpinFailed.open({ message: sampleMessage }),

    Reactions: () => {
      return messageModals.reactions.open({
        message: reactedMessage,
        currentUserId: sampleUsers.me.id,
        loadPeople: (_, reaction) => loadSamplePeople(getReactionCount(reaction)),
      });
    },

    'Super reactions': () => {
      return messageModals.reactions.open({
        message: reactedMessage,
        initialReaction: { emoji: { id: null, name: '🔥' }, type: ReactionType.BURST },
        canManageMessages: true,
        loadPeople: (_, reaction) => loadSamplePeople(getReactionCount(reaction)),
      });
    },

    'Remove all reactions': () => messageModals.removeAllReactions.open({ message: sampleMessage }),
    'Too many reactions': () => messageModals.tooManyReactions.open(),
    'Already reacted': () => messageModals.alreadyReacted.open(),

    Forward: () => messageModals.forward.open({ message: sampleMessage, destinations: sampleDestinations }),

    'Forward pictures': () => {
      return messageModals.forward.open({
        message: imageMessage,
        destinations: sampleDestinations,
        initialSelected: sampleDestinations.slice(0, 5),
      });
    },

    'Forward failed': () => {
      return messageModals.forwardFailed.open({ message: sampleMessage, destinations: sampleDestinations.slice(0, 3) });
    },

    'Upload too large': () => messageModals.uploadFailed.open({ code: 40005, maxFileSize: 10 * 1024 * 1024 }),

    'Files failed': () => {
      return messageModals.filesFailed.open({
        files: [
          { name: 'Soup.png', reason: 'tooBig' },
          { name: 'dance.gif', reason: 'animated' },
          { name: 'spoon.webp', reason: 'rateLimited' },
        ],
      });
    },

    'Upload blocked': () => {
      return messageModals.uploadBlocked.open({
        onReportMistake: () => {
          void messageModals.markAsNotSensitive.open({
            message: imageMessage,
            attachments: [picture],
            isOwnUpload: true,
          });
        },
      });
    },

    'Preparing files': () => {
      return messageModals.preparingFiles.open({
        prepare: () => new Promise<void>((resolve) => setTimeout(resolve, 5000)),
      });
    },

    'Cancel upload': () => messageModals.cancelUpload.open({ onConfirm: log('cancelled') }),

    'Edit attachment': () => {
      return messageModals.editAttachment.open({
        attachment: { filename: picture.filename, type: 'image', url: picture.url },
        onSave: log('saved'),
      });
    },

    'Edit file': () => {
      return messageModals.editAttachment.open({
        attachment: { filename: 'SPOILER_ending.txt', type: 'file' },
        onSave: log('saved'),
      });
    },

    'Message too long': () => {
      return messageModals.messageTooLong.open({ maxLength: 2000, onUploadAsFile: log('upload as file') });
    },

    'Sending too fast': () => messageModals.sendingTooFast.open(),
    'Command failed': () => messageModals.commandFailed.open({ onRetry: log('retry') }),
    'Scheduled message limit': () => messageModals.scheduledMessageLimit.open({ max: 25, onManage: log('manage') }),
    'Reminder limit': () => messageModals.reminderLimit.open({ max: 50, onManage: log('manage') }),
    'Bookmark limit': () => messageModals.bookmarkLimit.open({ max: 500, onManage: log('manage') }),
    'Not spam': () => messageModals.notSpam.open({ onConfirm: log('not spam') }),

    'Create poll': () => messageModals.createPoll.open({ channelId: general.id }),

    'Poll votes': () => {
      return messageModals.pollVotes.open({
        message: pollMessage,
        loadPeople: (_, answerId) => loadSamplePeople(answerId === 1 ? 3 : 2),
      });
    },

    'Poll answer without votes': () => messageModals.pollVotes.open({ message: pollMessage, initialAnswerId: 3 }),

    'Schedule message': () => messageModals.scheduleMessage.open({ onSchedule: log('schedule') }),

    'Edit scheduled message': () => {
      return messageModals.editScheduledMessage.open({
        scheduledMessageId: String((BigInt(Date.now()) - 1_420_070_400_000n) << 22n),
        value: inHours(24),
      });
    },

    'Custom reminder': () => messageModals.customReminder.open({ message: sampleMessage }),
    'Insert timestamp': () => messageModals.timestamp.open({ onSave: log('timestamp') }),

    'Leaving Discord': () => {
      return messageModals.leaveDiscord.open({ url: 'https://example.com/recipes/soup?size=large' });
    },

    'Opening an app': () => messageModals.leaveDiscord.open({ url: 'steam://run/440' }),
    'Dangerous website': () => messageModals.dangerousLink.open({ url: 'https://example.com/free-nitro' }),
    'Dangerous download': () => messageModals.dangerousDownload.open({ url: 'https://example.com/setup.exe' }),
    'Open in browser': () => messageModals.openInBrowser.open({ url: 'https://example.com' }),
    'No access to link': () => messageModals.noAccessToLink.open(),

    'Jump to blocked': () => messageModals.jumpToBlocked.open({ author: sampleUsers.locke }),
    'Jump to ignored': () => messageModals.jumpToIgnored.open({ author: sampleUsers.locke }),
    'Jump to spammer': () => messageModals.jumpToSpammer.open({ author: sampleUsers.locke, onJump: log('jump') }),
    'Hidden spammer': () => messageModals.hiddenSpammer.open({ author: sampleUsers.locke }),

    'Why media is hidden': () => {
      return messageModals.whyMediaIsHidden.open({
        onOpenSettings: log('settings'),
        onMarkAsNotSensitive: log('not sensitive'),
      });
    },

    'Why media is hidden from teens': () => {
      return messageModals.whyMediaIsHidden.open({ isTeen: true, onOpenSettings: log('settings') });
    },

    'Mark as not sensitive': () => {
      return messageModals.markAsNotSensitive.open({ message: imageMessage, attachments: [picture] });
    },

    'Too late to mark as not sensitive': () => messageModals.tooLateToMarkAsNotSensitive.open(),

    'Add to favorites': () => {
      return messageModals.addToFavorites.open({ destinations: sampleDestinations, onAdd: log('favorites') });
    },

    'Search filters': () => {
      return messageModals.searchFilters.open({
        people: Object.values(sampleUsers),
        channels: Object.values(sampleChannels),
        onApply: log('filters'),
      });
    },

    'App modal': () => {
      return messageModals.interaction.open({
        application: { id: '800', name: 'Soup Bot', icon_url: sampleUsers.cap.avatar_url },
        modal: {
          custom_id: 'recipe',
          title: 'Share a recipe',
          components: [
            {
              type: ComponentType.ActionRow,
              components: [
                { type: ComponentType.TextInput, custom_id: 'name', label: 'Name', style: 1, required: true },
              ],
            },
            {
              type: ComponentType.ActionRow,
              components: [{ type: ComponentType.TextInput, custom_id: 'steps', label: 'Steps', style: 2 }],
            },
          ],
        },
        onSubmit: log(sampleGuild.name),
      });
    },

    'Media viewer': () => {
      return messageModals.mediaViewer.open({
        items: sampleImages.map(({ url, width, height }) => ({ type: 'IMAGE', url, width, height })),
      });
    },

    'Urgent message': () => messageModals.urgentMessage.open({ onOpenMessage: log('open DM') }),
  },
};
