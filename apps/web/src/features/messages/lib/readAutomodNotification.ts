import { MessageType, type Message } from '@discord/core';

/** About the whole server, like a raid. */
export const isAutomodNotification = ({ type, embeds }: Message) => {
  return (
    type === MessageType.AutoModerationAction &&
    embeds.some((embed) => String(embed.type) === 'auto_moderation_notification')
  );
};

const toNumber = (value: string | undefined) => (value === undefined ? null : Number.parseInt(value, 10));

/** What AutoMod found. Discord puts that in the embed's fields. */
export const readAutomodNotification = ({ embeds: [embed] }: Message) => {
  const fields: Record<string, string | undefined> = Object.fromEntries(
    embed?.fields?.map(({ name, value }) => [name, value]) ?? [],
  );

  return {
    /** Messages from before there were other kinds have none. */
    kind: fields.notification_type ?? 'raid',

    /** When it began. */
    startedAt: fields.raid_datetime ? new Date(fields.raid_datetime) : null,

    isDmRaid: fields.raid_type === 'DM_RAID',
    joinCount: toNumber(fields.join_attempts),
    dmCount: toNumber(fields.dms_sent),

    /** What a moderator said that it was. */
    outcome: fields.resolved_reason,

    /** Who turned the alerts on. */
    actorId: fields.action_by_user_id,
  };
};

export type AutomodNotificationInfo = ReturnType<typeof readAutomodNotification>;
