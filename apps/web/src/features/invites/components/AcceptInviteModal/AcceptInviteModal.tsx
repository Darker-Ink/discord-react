import type { Invite } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { InviteFlags } from 'discord-api-types/v10';
import { BaseModal, Button, ButtonGroup, Stack, TextButton, type ModalRenderProps } from 'discord-mana';
import { useState, type ReactNode } from 'react';
import { describeInviteError } from '@/features/guilds/lib/describeInviteError';
import { hasReachedServerLimit } from '@/features/invites/lib/hasReachedServerLimit';
import { getDefaultJoinSettings, joinWithInvite } from '@/features/invites/lib/joinWithInvite';
import { useSubmit } from '@/features/modals';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { getGuildSplashURL, getImageURL } from '@/shared/lib/cdn';
import { getDisplayName } from '@/shared/lib/names';
import { GrantedRoles } from './GrantedRoles';
import { InviteSummary } from './InviteSummary';
import { JoiningAs } from './JoiningAs';
import { JoinSettingsCard } from './JoinSettingsCard';
import styles from './AcceptInviteModal.module.css';

interface AcceptInviteModalProps extends ModalRenderProps {
  /** What comes after the last slash of the link. */
  inviteKey: string;

  invite: Invite;
}

const BACKDROP_SIZE = 1024;

const isForGuest = ({ flags = 0 }: Invite) => (flags & InviteFlags.IsGuestInvite) !== 0;

/** The picture next to it, which only some apps and servers have. */
const getBackdropURL = ({ guild, target_application: app }: Invite) => {
  if (app) {
    return app.cover_image
      ? getImageURL(`app-icons/${app.id}`, app.cover_image, { size: BACKDROP_SIZE, keepsAspectRatio: true })
      : null;
  }

  return guild ? getGuildSplashURL(guild, BACKDROP_SIZE) : null;
};

/** Shows what an invite is for before the user joins. */
export const AcceptInviteModal = ({ inviteKey, invite, transitionState, onClose }: AcceptInviteModalProps) => {
  const { guild, channel, roles, target_application: app } = invite;
  const user = useClientStore('currentUser', (state) => state.user);
  const isAtLimit = useClientStore('guilds', () => guild !== undefined && hasReachedServerLimit());
  const [settings, setSettings] = useState(() => getDefaultJoinSettings(invite.approximate_member_count ?? 0));
  const [error, setError] = useState<ReactNode>();
  const backdrop = getBackdropURL(invite);

  const { submit, isPending } = useSubmit(
    () => joinWithInvite(inviteKey, invite, settings),
    onClose,
    (caught) => setError(describeInviteError(caught)),
  );

  const join = { loading: isPending, onClick: () => void submit() };

  const renderName = () => (
    <span key="name" className={styles.name}>
      {settings.nickname.trim() ? settings.nickname : getDisplayName(user ?? undefined)}
    </span>
  );

  return (
    <BaseModal
      transitionState={transitionState}
      size={backdrop ? 'xl' : 'sm'}
      aria-label={guild?.name ?? channel?.name ?? ''}
      onClose={onClose}
    >
      <div className={styles.layout}>
        <div className={styles.content}>
          <InviteSummary invite={invite} error={error}>
            {guild && roles?.length ? <GrantedRoles guildId={guild.id} roles={roles} /> : null}
            {guild && user && isForGuest(invite) && <JoiningAs user={user} />}

            {guild && !isForGuest(invite) && (
              <JoinSettingsCard
                settings={settings}
                hasNickname={invite.is_nickname_changeable ?? false}
                onChange={setSettings}
              />
            )}
          </InviteSummary>

          <Stack gap={8} align="center">
            {app ? (
              <ButtonGroup fullWidth>
                <Button variant="secondary" text={intl.string(t.SPECTATE)} {...join} />
                <Button variant="primary" text={intl.string(t.PLAY)} {...join} />
              </ButtonGroup>
            ) : (
              <Button
                variant="primary"
                fullWidth
                disabled={isAtLimit}
                icon={
                  isAtLimit || !user
                    ? undefined
                    : () => <UserAvatar className={styles.avatar} user={user} size="SIZE_16" />
                }
                text={
                  isAtLimit
                    ? intl.string(t.GUILD_CAP_INVITE_MODAL_BUTTON)
                    : intl.format(t.ACCEPT_INVITE_MODAL_BUTTON_WITH_USERNAME, { usernameHook: renderName })
                }
                {...join}
              />
            )}

            <TextButton
              variant="secondary"
              textVariant="body-sm/medium"
              text={intl.string(t.INIVTE_MODAL_NO_THANKS)}
              onClick={onClose}
            />
          </Stack>
        </div>

        {backdrop && <div className={styles.backdrop} style={{ backgroundImage: `url(${backdrop})` }} />}
      </div>
    </BaseModal>
  );
};
