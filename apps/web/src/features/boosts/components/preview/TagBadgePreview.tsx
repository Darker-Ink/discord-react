import { intl, t } from '@discord/i18n';
import {
  getGuildTagBadgePresetURL,
  GUILD_TAG_BADGE_ORDER,
  GuildTagBadgePresets,
  GuildTagChip,
  type GuildTagBadgePreset,
} from 'discord-mana';
import { useState } from 'react';
import rokaAvatar from '@/features/guilds/assets/people/lily.png';
import { PickerItem } from '@/features/server-settings/pages/tag/components/PickerItem';
import { BADGE_NAMES } from '@/features/server-settings/pages/tag/lib/badgeNames';
import { SwatchGroup } from '@/shared/components/Swatches';
import { SampleBox } from './SampleBox';
import styles from './TagBadgePreview.module.css';

const SHOWN_BADGES = GUILD_TAG_BADGE_ORDER.slice(0, 10);
const BADGE_SIZE = 32;

/** A name with a tag, to try the badges. */
export const TagBadgePreview = ({ guildId }: { guildId: string }) => {
  const [badge, setBadge] = useState<GuildTagBadgePreset>(GuildTagBadgePresets.HEART);

  return (
    <SampleBox
      avatar={rokaAvatar}
      name="Roka"
      nameStyle={{ color: 'var(--brand-400)' }}
      decoration={
        <GuildTagChip
          guildId={guildId}
          guildTag="GGEZ"
          guildBadge={{ preset: badge }}
          badgeSize={12}
          badgeClassName={styles.badge}
        />
      }
    >
      <div className={styles.badges}>
        <SwatchGroup label={intl.string(t.GUILD_SETTINGS_TAGS_CHOOSE_BADGE_TITLE)}>
          {SHOWN_BADGES.map((preset) => (
            <PickerItem
              key={preset}
              id={String(preset)}
              label={intl.string(BADGE_NAMES[preset])}
              isSelected={preset === badge}
              onSelect={() => setBadge(preset)}
            >
              <img
                src={getGuildTagBadgePresetURL({ badge: preset, size: BADGE_SIZE }) ?? undefined}
                alt=""
                draggable={false}
              />
            </PickerItem>
          ))}
        </SwatchGroup>
      </div>
    </SampleBox>
  );
};
