import { getSnowflakeTime, type Guild, type VoiceParticipant } from '@discord/core';
import { intl, t } from '@discord/i18n';

const DAY = 24 * 60 * 60 * 1000;
const NEW_ACCOUNT_DAYS = 7;

/** Something that helps to decide whether someone may speak. */
export const describeMember = ({ state, member }: VoiceParticipant, guild: Guild | undefined) => {
  const now = Date.now();

  if (now - getSnowflakeTime(state.user_id) < NEW_ACCOUNT_DAYS * DAY) {
    return intl.string(t.REQUEST_TO_SPEAK_MEMBER_INFO_NEW_TO_DISCORD);
  }

  if (!member?.joined_at) {
    return intl.string(t.REQUEST_TO_SPEAK_MEMBER_INFO_NON_MEMBER);
  }

  if (member.roles.length > 0) {
    const highest = member.roles
      .flatMap((id) => guild?.roles[id] ?? [])
      .filter((role) => role.hoist)
      .sort((a, b) => b.position - a.position)[0];

    return highest?.name ?? intl.string(t.REQUEST_TO_SPEAK_MEMBER_INFO_MEMBER_ROLES);
  }

  return intl.string(
    now - Date.parse(member.joined_at) < DAY
      ? t.REQUEST_TO_SPEAK_MEMBER_INFO_NEW_MEMBER
      : t.REQUEST_TO_SPEAK_MEMBER_INFO_MEMBER,
  );
};
