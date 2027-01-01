import type { Guild, SoundboardSound } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Heading, Tooltip } from 'discord-mana';
import boosted from '@/features/server-settings/assets/boosted.svg';
import { usePlaySound } from '@/features/server-settings/pages/soundboard/hooks/usePlaySound';
import { SoundRow } from './SoundRow';
import styles from './SoundTable.module.css';

const COLUMNS = [t.EMOJI, t.GUILD_SETTINGS_SOUND_NAME_COLUMN, t.GUILD_SETTINGS_SOUND_UPLOADER_COLUMN];

interface SlotsProps {
  level: number;
  slots: number;
  freeSlots: number;
}

const Slots = ({ level, slots, freeSlots }: SlotsProps) => {
  const counts = { slots: freeSlots, totalSlots: slots };

  if (level === 0) {
    return intl.format(t.GUILD_SETTINGS_SOUND_LIST_SOUNDS_AVAILABLE, counts);
  }

  return (
    <>
      <Tooltip text={intl.formatToPlainString(t.GUILD_SETTINGS_SOUNDBOARD_BOOST_LEVEL, { currentBoostLevel: level })}>
        <img className={styles.boosted} src={boosted} alt="" />
      </Tooltip>

      {intl.format(t.GUILD_SETTINGS_SOUND_LIST_SOUNDS_AVAILABLE_BOOST_LEVEL, { ...counts, boostLevel: level })}
    </>
  );
};

interface SoundTableProps extends Omit<SlotsProps, 'level'> {
  guild: Guild;
  sounds: SoundboardSound[];
}

export const SoundTable = ({ guild, sounds, slots, freeSlots }: SoundTableProps) => {
  const play = usePlaySound();

  return (
    <>
      <Heading variant="heading-sm/semibold" color="text-strong" className={styles.slots}>
        <Slots level={guild.premium_tier} slots={slots} freeSlots={freeSlots} />
      </Heading>

      <div className={styles.table}>
        <div className={styles.header}>
          {COLUMNS.map((label) => (
            <Heading
              key={intl.string(label)}
              variant="heading-xs/semibold"
              color="text-default"
              className={styles.label}
            >
              {intl.string(label)}
            </Heading>
          ))}
        </div>

        {sounds.map((sound) => (
          <SoundRow key={sound.sound_id} guildId={guild.id} sound={sound} onPlay={() => play(sound)} />
        ))}
      </div>
    </>
  );
};
