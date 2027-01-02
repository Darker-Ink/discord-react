import { intl, t } from '@discord/i18n';
import { Clickable, Heading, InlineNotice, SettingsIcon, SwitchControl, Text, Tooltip } from 'discord-mana';
import { useId } from 'react';
import { describePluginError, turnOffPlugin, turnOnPlugins, type InstalledPlugin } from '@/features/plugins';
import { openPluginSettings } from '@/features/settings/pages/client/lib/openPlugin';
import { confirmFirstRun } from '@/features/settings/pages/client/lib/pluginModals';
import styles from './PluginCard.module.css';
import { PluginMenu } from './PluginMenu';

interface PluginCardProps {
  plugin: InstalledPlugin;
}

export const PluginCard = ({ plugin }: PluginCardProps) => {
  const { file, info, isOn, error, settings } = plugin;
  const titleId = useId();
  const settingsLabel = intl.string(t.SETTINGS);

  const toggle = (isTurnedOn: boolean) => {
    if (!isTurnedOn) {
      void turnOffPlugin(file);
    } else if (info) {
      void turnOnPlugins([file]);
    } else {
      void confirmFirstRun.open({ file });
    }
  };

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div className={styles.names}>
          <div className={styles.title}>
            <Heading id={titleId} variant="heading-sm/semibold" color="text-strong" lineClamp={1}>
              {info?.name ?? file}
            </Heading>

            {info && (
              <Text variant="body-xs/normal" color="text-muted">
                {info.version}
              </Text>
            )}
          </div>

          {info && info.authors.length > 0 && (
            <Text variant="body-xs/normal" color="text-muted" lineClamp={1}>
              {intl.formatToPlainString(t.CLIENT_PLUGIN_AUTHORS, { authors: info.authors.join(', ') })}
            </Text>
          )}
        </div>

        {settings.length > 0 && (
          <Tooltip text={settingsLabel} ariaHidden>
            <Clickable className={styles.button} aria-label={settingsLabel} onClick={() => openPluginSettings(file)}>
              <SettingsIcon size="xs" color="currentColor" />
            </Clickable>
          </Tooltip>
        )}

        <PluginMenu plugin={plugin} className={styles.button} />
        <SwitchControl checked={isOn} labelledBy={titleId} onChange={toggle} />
      </div>

      {info?.description && (
        <Text variant="body-sm/normal" color="text-default">
          {info.description}
        </Text>
      )}

      {error !== null && (
        <InlineNotice
          type="critical"
          role="status"
          title={intl.string(t.CLIENT_PLUGIN_FAILED)}
          message={describePluginError(error)}
        />
      )}
    </div>
  );
};
