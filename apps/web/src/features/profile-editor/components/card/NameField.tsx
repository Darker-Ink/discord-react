import { MaxLength, Permissions } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import {
  DisplayNameEffectDisplayTypes,
  EditableText,
  getUserDisplayName,
  LockIcon,
  PaintbrushThinIcon,
  Text,
  tokens,
  useDisplayNameStyles,
  UserNameWithEffects,
} from 'discord-mana';
import type { ProfileForm } from '@/features/profile-form/hooks/useProfileForm';
import { useQuarantineErrors } from '@/features/profile-form/hooks/useQuarantineErrors';
import { openNameStyles } from '@/features/profile-form/lib/pickers';
import { getShownProfile } from '@/features/profile-form/lib/shownProfile';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { useNitroFeature } from '@/shared/hooks/useNitroFeature';
import styles from './EditableNames.module.css';

const useIsNameLocked = (guildId: string | null) => {
  const permissions = useGuildPermissions(guildId ?? '');
  const canChange = permissions.can(Permissions.ChangeNickname) || permissions.can(Permissions.ManageNicknames);

  return guildId !== null && !canChange;
};

/** The display name, or the nickname in a server. */
export const NameField = ({ form }: { form: ProfileForm }) => {
  const { user, guildId, draft, saved, errors, change } = form;
  const { user: shownUser, member } = getShownProfile(form);
  const canStyle = useNitroFeature('profileCustomization');
  const isLocked = useIsNameLocked(guildId);
  const quarantined = useQuarantineErrors(user.id, guildId, guildId !== null);
  const nameStyles = useDisplayNameStyles(shownUser, member);
  const fallback = guildId ? getUserDisplayName(user) : user.username;
  const style = { fontWeight: 600, fontSize: 'inherit' };

  const renderName = (text: string, { focused: isFocused }: { focused: boolean }) => {
    const name = text.trim() || fallback;

    return (
      <Text
        variant="heading-xl/semibold"
        className={clsx(styles.name, isFocused && text === '' && styles.faint)}
        tag="span"
      >
        {nameStyles ? (
          <UserNameWithEffects
            userName={name}
            displayNameStyles={nameStyles}
            effectDisplayType={DisplayNameEffectDisplayTypes.ANIMATED}
            inProfile
            loop
          />
        ) : (
          name
        )}

        {isLocked && (
          <span className={styles.lock}>
            <LockIcon size="refresh_sm" color={tokens.colors.ICON_SUBTLE.css} />
          </span>
        )}
      </Text>
    );
  };

  return (
    <div className={styles.field}>
      <Text variant="heading-xl/semibold" color="none" tag="div" style={nameStyles ? undefined : style}>
        <EditableText
          label={intl.string(guildId ? t.USER_PROFILE_EDITING_SERVER_NICKNAME : t.USER_PROFILE_EDITING_DISPLAY_NAME)}
          hideLabel
          value={draft.name ?? saved.name}
          placeholder={guildId ? intl.string(t.USER_PROFILE_EDITING_SERVER_NICKNAME_PLACEHOLDER) : user.username}
          maxLength={MaxLength.Nickname}
          textVariant="inherit"
          size="md"
          paddingBlock="none"
          fullWidth={false}
          defaultDirty
          scrollIntoViewOnFocus
          autoComplete="off"
          spellCheck={false}
          disabled={isLocked}
          error={guildId ? errors.nick : errors.global_name}
          helperText={isLocked ? intl.string(t.CHANGE_IDENTITY_NICKNAME_PERMISSIONS_DISABLED) : quarantined.name}
          preview={renderName}
          trailing={
            canStyle && !isLocked
              ? {
                  icon: PaintbrushThinIcon,
                  tooltip: intl.string(t.USER_PROFILE_EDITING_EDIT_DISPLAY_NAME_STYLE),
                  'aria-label': intl.string(t.USER_PROFILE_EDITING_DISPLAY_NAME_STYLE_EDIT_BUTTON_LABEL),
                  'aria-haspopup': 'dialog',
                  onClick: () => openNameStyles(guildId),
                }
              : undefined
          }
          onCommit={(name) => change({ name: name.trim() })}
        />
      </Text>
    </div>
  );
};
