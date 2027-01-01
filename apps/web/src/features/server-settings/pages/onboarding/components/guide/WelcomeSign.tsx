import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, Clickable, HiddenVisually, PencilIcon, Tooltip } from 'discord-mana';
import { canManageGuide, WelcomeCard } from '@/features/server-guide';
import { serverSettingsModals } from '@/features/server-settings/modals';
import { useGuideDraft } from '@/features/server-settings/pages/onboarding/hooks/useGuideDraft';
import { guideDraft, hasWelcomeMessage } from '@/features/server-settings/pages/onboarding/lib/guideDraft';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { useGuildPeople } from '@/shared/hooks/useGuildPeople';
import styles from './WelcomeSign.module.css';

/** What the server says to new members, and who says it. */
export const WelcomeSign = ({ guild }: { guild: Guild }) => {
  const guide = useGuideDraft(guild.id);
  const people = useGuildPeople(guild.id);
  const userId = useCurrentUser()?.id ?? '';
  const message = guide.welcome_message ?? { author_ids: [], message: '' };

  const edit = () => {
    void serverSettingsModals.welcomeMessage.open({
      authors: people.filter(({ id }) => canManageGuide(guild, id)),
      welcomeMessage: message,
      onSave: (saved) => guideDraft.change({ welcome_message: saved }),
    });
  };

  if (!hasWelcomeMessage(guide)) {
    return (
      <Button size="sm" text={intl.string(t.GUILD_SETTINGS_ONBOARDING_HOME_SETTINGS_SETUP_WELCOME)} onClick={edit} />
    );
  }

  return (
    <Clickable className={styles.sign} onClick={edit}>
      <WelcomeCard guildId={guild.id} authorId={message.author_ids[0] ?? userId} message={message.message} />

      <Tooltip text={intl.string(t.EDIT)} ariaHidden>
        <div className={styles.edit}>
          <PencilIcon size="md" color="currentColor" />
          <HiddenVisually>{intl.string(t.EDIT)}</HiddenVisually>
        </div>
      </Tooltip>
    </Clickable>
  );
};
