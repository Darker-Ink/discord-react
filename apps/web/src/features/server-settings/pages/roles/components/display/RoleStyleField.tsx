import { PowerupSku, type Guild, type Role } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { Field, FocusRing, Text } from 'discord-mana';
import { useState } from 'react';
import { UnlockButton } from '@/features/boosts';
import {
  getRoleStyle,
  hasRoleStyles,
  ROLE_STYLES,
  setRoleColors,
  type RoleStyleKey,
} from '@/features/server-settings/pages/roles/lib/roleStyles';
import { RoleSample } from './RoleSample';
import styles from './RoleStyleField.module.css';

interface RoleStyleFieldProps {
  guild: Guild;
  role: Role;
  disabled: boolean;
}

export const RoleStyleField = ({ guild, role, disabled }: RoleStyleFieldProps) => {
  const selected = getRoleStyle(guild, role);

  // Going back to a style brings its colors back.
  const [lastColors, setLastColors] = useState<Partial<Record<RoleStyleKey, Role['colors']>>>({});

  return (
    <Field label={intl.string(t.ROLE_STYLE)}>
      <div className={styles.styles}>
        {ROLE_STYLES.map(({ key, label, colors }) => {
          const isDisabled = disabled || (key !== 'solid' && !hasRoleStyles(guild));

          const select = () => {
            setLastColors({ ...lastColors, [selected]: role.colors });
            setRoleColors(role, lastColors[key] ?? colors);
          };

          return (
            <FocusRing key={key} offset={-2}>
              <button
                type="button"
                className={clsx(styles.style, key === selected && styles.selected, isDisabled && styles.disabled)}
                aria-disabled={isDisabled}
                onClick={isDisabled || key === selected ? undefined : select}
              >
                <div inert className={styles.sample}>
                  <div className={styles.message}>
                    <RoleSample guild={guild} role={{ ...role, color: colors.primary_color, colors }} hasGradient />
                  </div>
                </div>

                <div className={styles.label}>{intl.string(label)}</div>
              </button>
            </FocusRing>
          );
        })}
      </div>

      {!hasRoleStyles(guild) && (
        <div className={styles.unlock}>
          <div>
            <Text variant="body-sm/semibold">
              {intl.formatToPlainString(t.ENHANCED_ROLE_COLORS_UPSELL_TITLE, {
                magical: intl.string(t.ENHANCED_ROLE_COLORS_UPSELL_TITLE_MAGICAL),
              })}
            </Text>

            <Text variant="body-xs/medium">{intl.string(t.ENHANCED_ROLE_COLORS_UPSELL_DESCRIPTION)}</Text>
          </div>

          <UnlockButton guildId={guild.id} skuId={PowerupSku.RoleStyles} />
        </div>
      )}
    </Field>
  );
};
