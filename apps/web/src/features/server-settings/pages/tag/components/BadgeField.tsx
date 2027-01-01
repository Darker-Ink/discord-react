import { intl, t } from '@discord/i18n';
import {
  ChevronSmallDownIcon,
  ChevronSmallUpIcon,
  Clickable,
  Field,
  getGuildTagBadgePresetURL,
  GUILD_TAG_BADGE_ORDER,
  GUILD_TAG_BADGE_PACKS,
  LockIcon,
  Text,
  type GuildTagBadgePreset,
} from 'discord-mana';
import { useState } from 'react';
import { BADGE_NAMES } from '@/features/server-settings/pages/tag/lib/badgeNames';
import { tagDraft } from '@/features/server-settings/pages/tag/lib/tagValues';
import { SwatchGroup } from '@/shared/components/Swatches';
import styles from './BadgeField.module.css';
import { PickerItem } from './PickerItem';

const SIZE = 32;

/** How many locked ones show at first. */
const PEEK_COUNT = 5;

const BadgePicture = ({ badge }: { badge: GuildTagBadgePreset }) => (
  <img src={getGuildTagBadgePresetURL({ badge, size: SIZE }) ?? undefined} alt="" draggable={false} />
);

/** Servers get them in packs. */
const LockedBadges = ({ badges }: { badges: GuildTagBadgePreset[] }) => {
  const [isOpen, setIsOpen] = useState(false);
  const Icon = isOpen ? ChevronSmallUpIcon : ChevronSmallDownIcon;

  return (
    <div className={isOpen ? undefined : styles.peek}>
      <div className={styles.locked} aria-hidden={!isOpen}>
        {(isOpen ? badges : badges.slice(0, PEEK_COUNT)).map((badge) => (
          <div key={badge} className={styles.badge} role="img" aria-label={intl.string(BADGE_NAMES[badge])}>
            <BadgePicture badge={badge} />
            <LockIcon size="md" className={styles.lock} />
          </div>
        ))}
      </div>

      <Clickable className={styles.toggle} aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>
        <Text variant="body-sm/semibold" color="text-subtle">
          {intl.string(isOpen ? t.GUILD_SETTINGS_TAGS_HIDE_LOCKED_BADGES : t.GUILD_SETTINGS_TAGS_SHOW_ALL_BADGES)}
        </Text>

        <Icon size="sm" />
      </Clickable>
    </div>
  );
};

interface BadgeFieldProps {
  selected: GuildTagBadgePreset;

  /** The server's. Some of them unlock more badges. */
  features: string[];
}

export const BadgeField = ({ selected, features }: BadgeFieldProps) => {
  const packs = Object.entries(GUILD_TAG_BADGE_PACKS);
  const unlocked = packs.flatMap(([feature, badges]) => (features.includes(feature) ? badges : []));
  const locked = packs.flatMap(([feature, badges]) => (features.includes(feature) ? [] : badges));
  const label = intl.string(t.GUILD_SETTINGS_TAGS_CHOOSE_BADGE_TITLE);

  return (
    <Field label={label} description={intl.string(t.GUILD_SETTINGS_TAGS_CHOOSE_BADGE_DESCRIPTION)}>
      <div className={styles.field}>
        <SwatchGroup label={label}>
          {[...GUILD_TAG_BADGE_ORDER, ...unlocked].map((badge) => (
            <PickerItem
              key={badge}
              id={String(badge)}
              label={intl.string(BADGE_NAMES[badge])}
              isSelected={badge === selected}
              onSelect={() => tagDraft.change({ badge })}
            >
              <BadgePicture badge={badge} />
            </PickerItem>
          ))}
        </SwatchGroup>

        {locked.length > 0 && <LockedBadges badges={locked} />}
      </div>
    </Field>
  );
};
