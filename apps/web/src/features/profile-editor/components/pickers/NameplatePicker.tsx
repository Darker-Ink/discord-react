import { CollectibleType } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { Clickable, Heading, ScrollerNone, type APINameplateData } from 'discord-mana';
import { useState } from 'react';
import type { OwnedCollectible } from '@/features/profile-editor/hooks/useOwnedCollectibles';
import { usePicker, type Picker } from '@/features/profile-editor/hooks/usePicker';
import { NameplateRow } from '@/features/profile-form/components/NameplateRow';
import { getShownProfile } from '@/features/profile-form/lib/shownProfile';
import { NitroLock } from './NitroLock';
import { PickedDetails } from './PickedDetails';
import { PickerModal, type PickerProps } from './PickerModal';
import { NoneTile } from './PickerTile';
import styles from './NameplatePicker.module.css';

const NameplateItem = ({ item, picker }: { item: OwnedCollectible; picker: Picker }) => {
  const { form, selectedId, select, hasNitro } = picker;
  const [isHovered, setIsHovered] = useState(false);
  const isSelected = selectedId === item.sku_id;
  const nameplate = item as unknown as APINameplateData;

  return (
    <Clickable
      aria-pressed={isSelected}
      aria-label={item.name}
      className={clsx(styles.item, isSelected && styles.selected)}
      onClick={() => select(item)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <NameplateRow
        isPlaceholder
        isHighlighted={isHovered}
        shown={getShownProfile({ ...form, draft: { ...form.draft, nameplate } })}
      />

      {item.isNitro && !hasNitro && <NitroLock />}
    </Clickable>
  );
};

/** Someone without a nameplate. */
const EmptyRow = () => (
  <div className={styles.emptyRow}>
    <div className={styles.emptyAvatar} />
    <div className={styles.emptyName} />
  </div>
);

export const NameplatePicker = ({ guildId, ...modal }: PickerProps) => {
  const picker = usePicker({ guildId, field: 'nameplate', type: CollectibleType.Nameplate });
  const { form, items, selectedId, select } = picker;

  const sections = [
    {
      title: intl.string(t.USER_SETTINGS_COLLECTIBLES_NAMEPLATES_SUBHEADER),
      items: items.filter(({ isNitro }) => !isNitro),
      hasNone: true,
    },

    {
      title: intl.string(t.USER_SETTINGS_COLLECTIBLES_NITRO_EXCLUSIVE_SUBHEADER),
      items: items.filter(({ isNitro }) => isNitro),
      hasNone: false,
    },
  ];

  return (
    <PickerModal {...modal} title={intl.string(t.USER_SETTINGS_COLLECTIBLES_CHANGE_NAMEPLATE)} picker={picker}>
      <ScrollerNone className={styles.list}>
        {sections
          .filter((section) => section.hasNone || section.items.length > 0)
          .map((section) => (
            <section key={section.title} className={styles.section}>
              <Heading variant="body-md/medium">{section.title}</Heading>

              {section.hasNone && (
                <NoneTile
                  isServer={guildId !== null}
                  isSelected={selectedId === null}
                  onSelect={() => select(null)}
                  className={styles.none}
                />
              )}

              <div className={styles.items}>
                {section.items.map((item) => (
                  <NameplateItem key={item.sku_id} item={item} picker={picker} />
                ))}
              </div>
            </section>
          ))}
      </ScrollerNone>

      <div className={styles.preview}>
        <div className={styles.box}>
          <div className={styles.rows}>
            <EmptyRow />
            <EmptyRow />
            <NameplateRow shown={getShownProfile(form)} />
            <EmptyRow />
            <EmptyRow />
          </div>
        </div>

        <PickedDetails picker={picker} />
      </div>
    </PickerModal>
  );
};
