import { AuditLogEvent } from 'discord-api-types/v10';
import { intl, t } from '@discord/i18n';
import {
  AUTOMOD_AVATAR,
  Avatar,
  AvatarSizes,
  getAvatarSize,
  getDefaultConnectedAccountIconURL,
  isThemeDark,
  Popout,
  useProfileAssets,
  useThemeContext,
} from 'discord-mana';
import { useRef } from 'react';
import { findUser, type AuditData } from '@/features/server-settings/pages/audit-log/lib/auditData';
import type { AuditEntry } from '@/features/server-settings/pages/audit-log/lib/types';
import { ProfilePopout } from '@/features/user-profile';
import { getDisplayName } from '@/shared/lib/names';
import styles from './AuditAvatar.module.css';

const SIZE = AvatarSizes.SIZE_40;

/** AutoMod did these, for what the person wrote. */
const BY_AUTOMOD: ReadonlySet<number> = new Set([
  AuditLogEvent.AutoModerationBlockMessage,
  AuditLogEvent.AutoModerationFlagToChannel,
  AuditLogEvent.AutoModerationUserCommunicationDisabled,
  AuditLogEvent.AutoModerationQuarantineUser,
]);

/** Who did it, which opens their profile, or the service that did. */
export const AuditAvatar = ({ entry, data }: { entry: AuditEntry; data: AuditData }) => {
  const ref = useRef<SVGSVGElement>(null);
  const assets = useProfileAssets();
  const { theme } = useThemeContext();
  const user = entry.userId ? findUser(data, entry.userId) : undefined;

  if (!user) {
    const icon = getDefaultConnectedAccountIconURL(
      entry.options.integration_type ?? '',
      isThemeDark(theme) ? 'dark' : 'light',
    );

    return icon && <Avatar size={SIZE} className={styles.avatar} src={icon} aria-hidden />;
  }

  return (
    <Popout
      targetElementRef={ref}
      position="right"
      renderPopout={({ closePopout }) => (
        <ProfilePopout user={user} guildId={data.guild.id} channelId={null} closePopout={closePopout} />
      )}
    >
      {({ onClick, ...props }) => (
        <Avatar
          {...props}
          ref={ref}
          size={SIZE}
          className={styles.avatar}
          src={
            BY_AUTOMOD.has(entry.action)
              ? AUTOMOD_AVATAR
              : assets.profileAvatarURL({ user, canAnimate: false, size: getAvatarSize(SIZE) })
          }
          aria-label={intl.formatToPlainString(t.USER_PROFILE_A11Y_LABEL, { name: getDisplayName(user) })}
          onClick={(event) => {
            event.stopPropagation();
            onClick(event);
          }}
        />
      )}
    </Popout>
  );
};
