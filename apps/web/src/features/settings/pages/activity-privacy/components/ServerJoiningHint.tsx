import { intl, t } from '@discord/i18n';
import { Text } from 'discord-mana';
import type { ReactNode } from 'react';

const renderSettingName = (name: ReactNode, key: string) => (
  <Text key={key} tag="span" variant="body-sm/semibold" color="text-muted">
    {name}
  </Text>
);

/** Where the same setting is for one server. */
export const ServerJoiningHint = () => (
  <Text variant="body-sm/normal" color="text-muted">
    {intl.format(t.ACTIVITY_PRIVACY_GAME_JOINING_BLURB, { privacySettingsHook: renderSettingName })}
  </Text>
);
