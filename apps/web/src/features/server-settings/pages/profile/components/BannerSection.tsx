import { GuildFeature } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Field, useGuildProfileBannerColor, useGuildProfileBannerDefaultColor } from 'discord-mana';
import type { KeyboardEvent } from 'react';
import { BANNER_COLORS } from '@/features/server-settings/pages/profile/lib/bannerColors';
import {
  profileDraft,
  toProfileRecord,
  type ProfileValues,
} from '@/features/server-settings/pages/profile/lib/profileValues';
import type { ProfileSectionProps } from '@/features/server-settings/pages/profile/lib/sectionProps';
import { BannerImageOption } from './BannerImageOption';
import { BannerOption } from './BannerOption';
import styles from './BannerSection.module.css';

const STEPS: Partial<Record<string, number>> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

/** The arrow keys go around in a circle, and pick what they get to. */
const moveFocus = (event: KeyboardEvent<HTMLElement>) => {
  const step = STEPS[event.key];

  if (!step) {
    return;
  }

  const options = [...event.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]')];
  const current = options.findIndex((option) => option === document.activeElement);
  const next = options.at((current + step) % options.length);

  event.preventDefault();
  next?.focus();
  next?.click();
};

/** An image for servers in Server Discovery, a color for all of them. Without either it's the color of the icon. */
export const BannerSection = ({ profile, values, disabled }: ProfileSectionProps) => {
  const isDiscoverable = profile.features?.includes(GuildFeature.Discoverable) ?? false;
  const hasImage = isDiscoverable && values.custom_banner !== null;
  const selected = hasImage ? null : values.brand_color_primary;
  const isKnownColor = BANNER_COLORS.some(({ color }) => color === selected);
  const isIconColor = !hasImage && selected === null;

  const iconColor = useGuildProfileBannerColor({
    profile: toProfileRecord(profile, values),
    defaultColor: useGuildProfileBannerDefaultColor().hex(),
    forceDefaultColor: false,
  });

  const pick = (color: ProfileValues['brand_color_primary']) => {
    profileDraft.change({ brand_color_primary: color, custom_banner: null });
  };

  const label = intl.string(t.GUILD_PROFILE_SETTINGS_BANNER_TITLE);
  const iconColorLabel = intl.string(t.GUILD_PROFILE_SETTINGS_BANNER_DEFAULT);

  return (
    <Field label={label}>
      <div className={styles.grid} role="radiogroup" aria-label={label} onKeyDown={disabled ? undefined : moveFocus}>
        <BannerOption
          color={iconColor}
          tooltip={iconColorLabel}
          label={iconColorLabel}
          isSelected={isIconColor}
          isTabbable={isIconColor || (!hasImage && !isKnownColor)}
          disabled={disabled}
          onSelect={() => pick(null)}
        />

        {BANNER_COLORS.map(({ name, color, label: colorLabel }) => (
          <BannerOption
            key={name}
            color={color}
            tooltip={name}
            label={intl.formatToPlainString(t.GUILD_PROFILE_SETTINGS_BANNER_COLOR_A11Y_LABEL, {
              name,
              color: intl.string(colorLabel),
            })}
            isSelected={color === selected}
            isTabbable={color === selected}
            disabled={disabled}
            onSelect={() => pick(color)}
          />
        ))}

        {isDiscoverable && (
          <BannerImageOption
            guildId={profile.id}
            banner={values.custom_banner}
            isSelected={hasImage}
            disabled={disabled}
            onSelect={(banner) => profileDraft.change({ custom_banner: banner })}
          />
        )}
      </div>
    </Field>
  );
};
