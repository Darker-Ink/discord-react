import { intl, t } from '@discord/i18n';
import type { APIWebhook } from 'discord-api-types/v10';
import { Button, Divider, Heading, isThemeDark, Text, useThemeContext } from 'discord-mana';
import darkPicture from '@/features/server-settings/pages/integrations/assets/not-following-dark.svg';
import lightPicture from '@/features/server-settings/pages/integrations/assets/not-following-light.svg';
import { ARTICLES } from '@/features/server-settings/pages/integrations/lib/articles';
import { helpArticle } from '@/shared/lib/helpArticle';
import { WebhookList } from './WebhookList';
import styles from './WebhookSections.module.css';

interface FollowingSectionProps {
  guildId: string;
  followed: APIWebhook[];
}

/** The channels of other servers whose announcements are posted in this one. */
export const FollowingSection = ({ guildId, followed }: FollowingSectionProps) => {
  const { theme } = useThemeContext();
  const article = helpArticle(ARTICLES.following);

  return (
    <div>
      <Text variant="body-sm/normal">
        {intl.format(t.INTEGRATIONS_CHANNEL_FOLLOWING_DESCRIPTION, { helpdeskArticle: article })}
      </Text>

      <Divider className={styles.divider} />

      {followed.length > 0 ? (
        <WebhookList guildId={guildId} webhooks={followed} />
      ) : (
        <div className={styles.empty}>
          <img src={isThemeDark(theme) ? darkPicture : lightPicture} alt="" className={styles.picture} />
          <Heading variant="heading-sm/semibold">{intl.string(t.INTEGRATIONS_CHANNEL_FOLLOWING_EMPTY)}</Heading>

          <Button
            variant="primary"
            text={intl.string(t.INTEGRATIONS_CHANNEL_FOLLOWING_EMPTY_BUTTON)}
            onClick={() => window.open(article)}
          />
        </div>
      )}
    </div>
  );
};
