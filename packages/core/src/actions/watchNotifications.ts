import { Permissions } from '@core/constants';
import { createNotificationRules } from '@core/notifications';
import type { AppNotification, StageInstance } from '@core/types';
import type { ActionContext } from './context';

const EVENT_START = 1;

/** Tells the app what to show a notification or play a sound for, and when that isn't news anymore. */
export const watchNotifications = (context: ActionContext) => {
  const { dispatcher, stores, permissions } = context;
  const rules = createNotificationRules(stores, context);

  /** Stages can change while they're live. */
  const startedStages = new Set<string>();

  const notify = (notification: AppNotification) => dispatcher.dispatch('NOTIFICATION', notification);
  const dismiss = (channelId: string) => dispatcher.dispatch('NOTIFICATIONS_DISMISS', { channelId });

  const canConnect = (channelId: string | null | undefined) => {
    return permissions.canInChannel(channelId ?? '', Permissions.Connect | Permissions.ViewChannel);
  };

  /** Someone who's there doesn't have to be told. */
  const isConnected = (channelId: string) => stores.ownVoice.getState().channelId === channelId;

  dispatcher.subscribe('MESSAGE_CREATE', (message) => {
    const type = rules.getMessageNotification(message);

    if (type) {
      notify({ type, channelId: message.channel_id, message });
    }
  });

  dispatcher.subscribe('THREAD_CREATE', ({ id, newly_created: isNew }) => {
    const post = stores.channels.getState().channels[id];

    if (isNew && post && rules.notifiesOfPost(post)) {
      notify({ type: 'post', channelId: id });
    }
  });

  const onStage = (stage: StageInstance) => {
    const { id, channel_id: channelId, send_start_notification: isAnnounced, host_id: hostId } = stage;

    if (!isAnnounced || startedStages.has(id) || isConnected(channelId) || !canConnect(channelId)) {
      return;
    }

    if (rules.notifiesOfChannel(channelId, hostId)) {
      startedStages.add(id);
      notify({ type: 'stage-start', channelId, stage });
    }
  };

  dispatcher.subscribe('STAGE_INSTANCE_CREATE', onStage);
  dispatcher.subscribe('STAGE_INSTANCE_UPDATE', onStage);
  dispatcher.subscribe('STAGE_INSTANCE_DELETE', ({ id }) => startedStages.delete(id));

  dispatcher.subscribe('VOICE_STATE_UPDATE_BATCH', ({ voice_states: changes }) => {
    const userId = stores.currentUser.getState().user?.id;
    const own = changes.find((change) => change.user_id === userId);

    // Not suppressed but still with a request is how an invite looks.
    if (!own?.channel_id || own.suppress || !own.request_to_speak_timestamp || rules.isUndisturbed()) {
      return;
    }

    const stage = stores.stageInstances.getState().stageInstances[own.channel_id];

    if (stage) {
      notify({ type: 'speak-invite', channelId: own.channel_id, stage });
    }
  });

  // Discord only sends this to people who are interested.
  dispatcher.subscribe('GUILD_SCHEDULED_EVENT_UPDATE', (event) => {
    const { notification_type: reason, channel_id: channelId, guild_id: guildId } = event;
    const canJoin = !channelId || (canConnect(channelId) && !isConnected(channelId));

    if (reason === EVENT_START && canJoin && rules.notifiesOfGuild(guildId)) {
      notify({ type: 'event-start', event });
    }
  });

  dispatcher.subscribe('REMINDER_DUE', (savedMessage) => {
    if (!rules.isUndisturbed()) {
      notify({ type: 'reminder', channelId: savedMessage.save_data.channel_id, savedMessage });
    }
  });

  dispatcher.subscribe('CHANNEL_OPEN', ({ channelId }) => dismiss(channelId));
  dispatcher.subscribe('CHANNELS_READ', ({ reads }) => reads.forEach(({ channelId }) => dismiss(channelId)));

  dispatcher.subscribe('MESSAGE_ACK', ({ channel_id: channelId, manual }) => {
    if (!manual) {
      dismiss(channelId);
    }
  });

  dispatcher.subscribe('WINDOW_FOCUS_CHANGE', ({ isFocused }) => {
    if (isFocused) {
      stores.views.getState().openIds.forEach(dismiss);
    }
  });

  dispatcher.subscribe('LOGOUT', () => startedStages.clear());
};
