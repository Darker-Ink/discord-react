import type { AuthorizeInfo } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { UserFlags } from 'discord-api-types/v10';
import { Avatar, AvatarSizes, BotTag, Heading, Text } from 'discord-mana';
import { getListedScopes, isSocialLayer } from '@/features/apps/lib/scopes';
import { getAvatarURL } from '@/shared/lib/avatars';
import { getAppIconURL } from '@/shared/lib/cdn';
import styles from './AppHeading.module.css';

interface AppHeadingProps {
  info: AuthorizeInfo;
  scopes: string[];
}

const ICON_SIZE = 128;

const isVerified = (flags: number | undefined) => ((flags ?? 0) & UserFlags.VerifiedBot) !== 0;

/** The app and the user next to each other, and what this is about. */
export const AppHeading = ({ info: { application, user, bot }, scopes }: AppHeadingProps) => (
  <header className={styles.header}>
    <div className={styles.icons}>
      <Avatar
        className={styles.icon}
        size={AvatarSizes.SIZE_80}
        src={getAppIconURL(application, ICON_SIZE)}
        aria-label={application.name}
      />

      <div className={styles.dots}>
        <div className={styles.dot} />
        <div className={styles.dot} />
        <div className={styles.dot} />
      </div>

      <Avatar
        className={styles.icon}
        size={AvatarSizes.SIZE_80}
        src={getAvatarURL(user, null, { size: ICON_SIZE })}
        aria-label={user.username}
      />
    </div>

    {isSocialLayer(scopes) ? (
      <>
        <Text variant="body-lg/normal" color="text-default">
          {intl.string(t.OAUTH2_CONNECT_YOUR_DISCORD_ACCOUNT_TO)}
        </Text>

        <Heading variant="heading-xxl/semibold" color="text-strong">
          {application.name}
        </Heading>
      </>
    ) : (
      <>
        <Text variant="body-lg/semibold" color="text-strong">
          {application.name}
          {bot && <BotTag className={styles.tag} verified={isVerified(bot.public_flags)} />}
        </Text>

        <Text variant="body-md/normal" color="text-default">
          {intl.string(
            getListedScopes(scopes).length > 0 ? t.OAUTH2_REQUESTS_ACCOUNT_ACCESS : t.OAUTH2_CONNECT_TO_DISCORD,
          )}
        </Text>
      </>
    )}
  </header>
);
