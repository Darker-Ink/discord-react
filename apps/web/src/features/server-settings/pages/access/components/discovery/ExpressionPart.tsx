import { intl, t } from '@discord/i18n';
import { Button } from 'discord-mana';
import { useDiscoveryValues } from '@/features/server-settings/pages/access/hooks/useDiscoveryValues';
import styles from './DiscoveryPart.module.css';
import { PartTitle } from './PartTitle';

/** Whether the server's emojis and stickers lead to it. */
export const ExpressionPart = () => {
  const {
    discovery: { showsExpressionSource: isOn },
    change,
  } = useDiscoveryValues();

  return (
    <div className={styles.narrow}>
      <PartTitle
        title={intl.string(t.GUILD_SETTINGS_DISCOVERY_EMOJI_DISCOVERABILITY_TITLE)}
        description={intl.string(t.GUILD_SETTINGS_DISCOVERY_EMOJI_DISCOVERABILITY_DESCRIPTION)}
      />

      <div className={styles.control}>
        <Button
          size="sm"
          variant={isOn ? 'secondary' : 'active'}
          text={intl.string(
            isOn
              ? t.GUILD_SETTINGS_DISCOVERY_EMOJI_DISCOVERABILITY_DISABLE
              : t.GUILD_SETTINGS_DISCOVERY_EMOJI_DISCOVERABILITY_ENABLE,
          )}
          onClick={() => change({ showsExpressionSource: !isOn })}
        />
      </div>
    </div>
  );
};
