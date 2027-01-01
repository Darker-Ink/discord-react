import { intl, t } from '@discord/i18n';
import { Heading, HeadingLevel, Stack } from 'discord-mana';
import { BaseThemeSwatches } from './BaseThemeSwatches';

/** "Default Themes" in the settings. */
export const BaseThemePicker = () => (
  <HeadingLevel>
    <Stack gap={24}>
      <Heading variant="heading-sm/semibold" color="text-default">
        {intl.string(t.USER_SETTINGS_APPEARANCE_DEFAULT_THEMES_TITLE)}
      </Heading>

      <BaseThemeSwatches />
    </Stack>
  </HeadingLevel>
);
