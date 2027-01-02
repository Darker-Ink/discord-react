import { ErrorCode, HOUR, MEGABYTE, type Channel, type InteractionForm, type Message } from '@discord/core';
import { confirmations } from '@discord/settings';
import { ReactionType, type APIMessage, type APIModalInteractionResponseCallbackData } from 'discord-mana';
import { sampleChannels, sampleGuild, sampleMessage, sampleUsers, type ModalSamples } from '@/features/modal-gallery';
import { searchModals } from '@/features/search/modals';
import { client } from '@/shared/lib/client';
import { NO_FILTERS } from './lib/searchFilters';
import { removeFormDraft } from './lib/formDrafts';
import { messageModals } from './modals';
import {
  imageMessage,
  longMessage,
  ownMessage,
  pollMessage,
  publishedMessage,
  reactedMessage,
  sampleAppModal,
  sampleAppModalWithPickers,
  sampleOldAppModal,
  sampleDestinations,
  sampleImages,
  samplePeople,
} from './sampleMessages';
import {
  ageRestrictedChannel,
  ageRestrictedMessage,
  forwardPreviews,
  limitedDestinations,
  squareImageMessage,
} from './forwardSamples';

const log =
  (name: string) =>
  (...args: unknown[]) =>
    console.info(name, ...args);

/** Puts it in the client's stores, like when its channel is open. */
const loadMessage = (message: APIMessage) => {
  client.dispatch('MESSAGES_LOADED', {
    channelId: message.channel_id,
    messages: [message as Message],
    position: 'latest',
    hasMoreBefore: false,
    hasMoreAfter: false,
  });
};

const openForward = (message: APIMessage, destinations = sampleDestinations) => {
  client.drafts.save(message.channel_id, '', 'forward');

  return messageModals.forward.open({ message, destinations });
};

/** Stands in for the report modal. */
const onReport = (onDone: () => void) => onDone();

const inHours = (hours: number) => new Date(Math.ceil(Date.now() / HOUR + hours) * HOUR);

const [picture] = sampleImages;
const { general } = sampleChannels;

/** As if the app had just answered with it. */
const openAppForm = (modal: APIModalInteractionResponseCallbackData) => {
  const form = {
    ...modal,
    id: '900',
    channel_id: general.id,
    application: { id: '800', name: 'Soup Bot', icon: null },
  } as InteractionForm;

  removeFormDraft(modal.custom_id);
  client.dispatch('INTERACTION_MODAL_CREATE', form);
};

export const samples: ModalSamples = {
  title: 'Messages',

  answers: [
    ['GET', /\/reactions\/%F0%9F%8E%89/, () => samplePeople.slice(0, 4)],
    ['GET', /\/reactions\//, () => samplePeople.slice(1, 3)],
    ['GET', /\/polls\/\d+\/answers\/1$/, () => ({ users: samplePeople.slice(0, 3) })],
    ['GET', /\/polls\/\d+\/answers\//, () => ({ users: samplePeople.slice(2, 4) })],
  ],

  modals: {
    'Delete message': () => messageModals.deleteMessage.open({ message: ownMessage, showShiftTip: true }),

    'Delete someone’s message': () => {
      return messageModals.deleteMessage.open({ message: imageMessage, showShiftTip: true, onReport });
    },

    'Delete published message': () => messageModals.deleteMessage.open({ message: publishedMessage, onReport }),
    'Delete long message': () => messageModals.deleteMessage.open({ message: longMessage, onReport }),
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
    'Pin failed': () => messageModals.pinFailed.open({ channel: general, code: 30003, message: '' }),
    'Unpin failed': () => messageModals.unpinFailed.open({ onRetry: log('retry') }),

    Reactions: () => {
      loadMessage(reactedMessage);

      return messageModals.reactions.open({ message: reactedMessage, canManageMessages: true });
    },

    'Super reactions': () => {
      loadMessage(reactedMessage);

      return messageModals.reactions.open({
        message: reactedMessage,
        initialReaction: { emoji: { id: null, name: '🔥' }, type: ReactionType.BURST },
        canManageMessages: true,
      });
    },

    'Remove all reactions': () => messageModals.removeAllReactions.open({ message: sampleMessage }),
    'Too many reactions': () => messageModals.tooManyReactions.open(),
    'Already reacted': () => messageModals.alreadyReacted.open(),

    Forward: () => openForward(sampleMessage),
    'Forward pictures': () => openForward(squareImageMessage),
    'Forward to limited places': () => openForward(sampleMessage, limitedDestinations),
    'Forward pictures to limited places': () => openForward(squareImageMessage, limitedDestinations),
    'Forward embed to limited places': () => openForward(forwardPreviews.embed, limitedDestinations),
    'Forward voice message to limited places': () => openForward(forwardPreviews['voice message'], limitedDestinations),

    'Forward from an age-restricted channel': () => {
      client.dispatch('CHANNEL_CREATE', ageRestrictedChannel as Channel);

      return openForward(ageRestrictedMessage, limitedDestinations);
    },

    ...Object.fromEntries(
      Object.entries(forwardPreviews).map(([name, message]) => [`Forward: ${name}`, () => openForward(message)]),
    ),

    'Forward failed': () => {
      return messageModals.forwardFailed.open({ message: sampleMessage, failed: sampleDestinations.slice(0, 3) });
    },

    'Upload too large': () =>
      messageModals.uploadFailed.open({ code: ErrorCode.FileTooLarge, maxFileSize: 10 * MEGABYTE }),

    'Upload rejected': () => {
      return messageModals.uploadRejected.open({
        code: ErrorCode.TooManyAttachments,
        maxFileSize: 10 * MEGABYTE,
      });
    },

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

    'Edit sent attachment': () => {
      return messageModals.editAttachment.open({
        attachment: { filename: picture.filename, type: 'image', url: picture.url },
        canRename: false,
        onSave: log('saved'),
      });
    },

    'Edit sent video': () => {
      return messageModals.editAttachment.open({
        attachment: { filename: 'boat.mp4', type: 'video', description: 'A boat leaves the harbour', isSpoiler: true },
        canRename: false,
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

    'Message too long with Nitro': () => messageModals.messageTooLongForNitro.open({ length: 4012, maxLength: 4000 }),

    'Sending too fast': () => messageModals.sendingTooFast.open(),
    'Command failed': () => messageModals.commandFailed.open({ onRetry: log('retry') }),
    'Scheduled message limit': () => messageModals.scheduledMessageLimit.open({ max: 25, onManage: log('manage') }),
    'Reminder limit': () => messageModals.reminderLimit.open({ max: 50, onManage: log('manage') }),
    'Bookmark limit': () => messageModals.bookmarkLimit.open({ max: 500, onManage: log('manage') }),

    'Not spam': () => {
      confirmations.set('markAsNotSpam', true);

      return messageModals.notSpam.open({ onConfirm: log('not spam') });
    },

    'AutoMod mistake': () => messageModals.automodMistake.open({ guildId: sampleGuild.id, alert: sampleMessage }),

    'Create poll': () => messageModals.createPoll.open({ channel: general }),

    'Poll votes': () => {
      loadMessage(pollMessage);

      return messageModals.pollVotes.open({ message: pollMessage });
    },

    'Poll answer without votes': () => {
      loadMessage(pollMessage);

      return messageModals.pollVotes.open({ message: pollMessage, initialAnswerId: 3 });
    },

    'Schedule message': () => messageModals.scheduleMessage.open({ onSchedule: log('schedule') }),

    'Schedule message again': () => {
      return messageModals.scheduleMessage.open({ onSchedule: log('schedule'), onClear: log('clear') });
    },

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

    'Leaving Discord with a long link': () => {
      return messageModals.leaveDiscord.open({ url: `https://example.com/${'soup/'.repeat(150)}` });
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

    'Why media is hidden, nothing to mark': () => {
      return messageModals.whyMediaIsHidden.open({ onOpenSettings: log('settings') });
    },

    'Why media is hidden from teens': () => {
      return messageModals.whyMediaIsHidden.open({ access: 'teen', onOpenSettings: log('settings') });
    },

    'Why media is hidden, before an age check': () => {
      return messageModals.whyMediaIsHidden.open({
        access: 'ageCheck',
        onOpenSettings: log('settings'),
        onAgeCheck: log('age check'),
      });
    },

    'Why media is hidden, teen after an age check': () => {
      return messageModals.whyMediaIsHidden.open({ access: 'teenByAgeCheck', onOpenSettings: log('settings') });
    },

    'Mark as not sensitive': () => {
      return messageModals.markAsNotSensitive.open({ message: imageMessage, attachments: [picture] });
    },

    'Too late to mark as not sensitive': () => messageModals.tooLateToMarkAsNotSensitive.open(),

    'Add to favorites': () => {
      return messageModals.addToFavorites.open({ destinations: sampleDestinations, onAdd: log('favorites') });
    },

    'Search filters': () => {
      return searchModals.filters.open({
        place: { type: 'guild', id: sampleGuild.id },
        filters: NO_FILTERS,
        text: '',
        onApply: log('filters'),
      });
    },

    'App modal with rows': () => openAppForm(sampleOldAppModal),
    'App modal with everything': () => openAppForm(sampleAppModal),
    'App modal with pickers': () => openAppForm(sampleAppModalWithPickers),

    'Media viewer': () => {
      return messageModals.mediaViewer.open({
        items: sampleImages.map(({ url, width, height }) => ({ type: 'IMAGE', url, width, height })),
      });
    },

    'Urgent message': () => messageModals.urgentMessage.open({ onOpenMessage: log('open DM') }),
  },
};
