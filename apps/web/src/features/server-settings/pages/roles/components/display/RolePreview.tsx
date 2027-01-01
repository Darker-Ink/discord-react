import type { Guild, Role } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { Text, ThemeProvider } from 'discord-mana';
import { getRoleStyle } from '@/features/server-settings/pages/roles/lib/roleStyles';
import { RoleSample } from './RoleSample';
import styles from './RolePreview.module.css';

/** In the order that Discord shows them. */
const THEMES = ['dark', 'darker', 'midnight', 'light'] as const;

/** How the name looks in every theme. */
export const RolePreview = ({ guild, role }: { guild: Guild; role: Role }) => (
  <div inert aria-hidden className={styles.preview}>
    {THEMES.map((theme) => (
      <ThemeProvider key={theme} theme={theme}>
        {(className) => (
          <div className={clsx(className, styles.theme)}>
            <div className={styles.message}>
              <RoleSample guild={guild} role={role} isLight={theme === 'light'} />
            </div>

            {theme === 'light' && getRoleStyle(guild, role) !== 'solid' && (
              <Text variant="body-xs/medium" color="text-subtle" className={styles.notice}>
                {intl.string(t.GRADIENT_ROLE_COLORS_LIGHT_THEME_NOTICE)}
              </Text>
            )}
          </div>
        )}
      </ThemeProvider>
    ))}
  </div>
);
