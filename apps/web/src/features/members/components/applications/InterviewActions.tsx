import { Permissions, type GuildJoinRequest } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button } from 'discord-mana';
import { openFullProfile } from '@/features/user-profile';
import { useApplicationActions } from '@/features/members/hooks/useApplicationActions';
import { useUser } from '@/shared/hooks/useEntities';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import styles from './InterviewActions.module.css';

interface InterviewActionsProps {
  request: GuildJoinRequest;
  hasProfile?: boolean;
}

/** For the moderators in the group DM about an application. */
export const InterviewActions = ({ request, hasProfile = false }: InterviewActionsProps) => {
  const { can } = useGuildPermissions(request.guild_id);
  const user = useUser(request.user_id);
  const { approve, reject, isBusy } = useApplicationActions(request);

  if (request.application_status !== 'SUBMITTED' || !can(Permissions.KickMembers)) {
    return null;
  }

  return (
    <div className={styles.actions}>
      <Button
        size="sm"
        variant="active"
        text={intl.string(t.GUILD_SETTINGS_MEMBER_VERIFICATION_APPROVE_APPLICATION)}
        loading={isBusy}
        onClick={approve}
      />

      <Button
        size="sm"
        variant="critical-primary"
        text={intl.string(t.GUILD_SETTINGS_MEMBER_VERIFICATION_DENY_APPLICATION)}
        disabled={isBusy}
        onClick={reject}
      />

      {hasProfile && user && (
        <Button
          size="sm"
          variant="secondary"
          text={intl.string(t.VIEW_PROFILE)}
          onClick={() => openFullProfile(user, request.guild_id)}
        />
      )}
    </div>
  );
};
