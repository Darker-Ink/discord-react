import { intl, t } from '@discord/i18n';
import { BookCheckIcon, Card, Clickable, Text } from 'discord-mana';
import { navigate } from 'wouter/use-browser-location';
import { getChannelPath } from '@/shared/lib/routes';
import styles from './TaskRow.module.css';

interface RulesRowProps {
  guildId: string;
  channelId: string;
}

/** It can't be checked whether someone read them, so there's no mark. */
export const RulesRow = ({ guildId, channelId }: RulesRowProps) => (
  <Clickable
    aria-label={intl.string(t.GUILD_SETTINGS_ONBOARDING_RULES_ACTION)}
    onClick={() => navigate(getChannelPath(guildId, channelId))}
  >
    <Card className={styles.task}>
      <span className={styles.icon}>
        <BookCheckIcon size="xs" color="currentColor" />
      </span>

      <div className={styles.texts}>
        <Text variant="body-md/semibold" color="text-strong">
          {intl.string(t.GUILD_SETTINGS_ONBOARDING_RULES_ACTION)}
        </Text>
      </div>
    </Card>
  </Clickable>
);
