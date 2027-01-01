import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { Heading, ScrollerThin } from 'discord-mana';
import type { ReactNode } from 'react';
import type { OwnedCollectible } from '@/features/profile-editor/hooks/useOwnedCollectibles';
import type { Picker } from '@/features/profile-editor/hooks/usePicker';
import { NitroLock } from './NitroLock';
import { NoneTile, PickerTile } from './PickerTile';
import styles from './PickerGrid.module.css';

interface PickerGridProps {
  title: string;
  picker: Picker;

  /** As high as the preview next to it. */
  isTall?: boolean;

  tileClassName?: string;
  renderItem: (item: OwnedCollectible) => ReactNode;
}

/** What the user has in rows of three, and what Nitro came with under it. */
export const PickerGrid = ({ title, picker, isTall = false, tileClassName, renderItem }: PickerGridProps) => {
  const { form, items, selectedId, select, hasNitro } = picker;

  const sections = [
    { title, items: items.filter(({ isNitro }) => !isNitro), hasNone: true },

    {
      title: intl.string(t.USER_SETTINGS_COLLECTIBLES_NITRO_EXCLUSIVE_SUBHEADER),
      items: items.filter(({ isNitro }) => isNitro),
      hasNone: false,
    },
  ];

  return (
    <ScrollerThin fade scrollbarGutter={false} className={clsx(styles.list, isTall && styles.tall)}>
      {sections
        .filter((section) => section.hasNone || section.items.length > 0)
        .map((section) => (
          <section key={section.title} className={styles.section}>
            <Heading variant={isTall ? 'heading-sm/medium' : 'heading-sm/semibold'} className={styles.title}>
              {section.title}
            </Heading>

            <div className={styles.tiles}>
              {section.hasNone && (
                <NoneTile
                  isServer={form.guildId !== null}
                  isSelected={selectedId === null}
                  onSelect={() => select(null)}
                />
              )}

              {section.items.map((item) => (
                <PickerTile
                  key={item.sku_id}
                  isSelected={selectedId === item.sku_id}
                  onSelect={() => select(item)}
                  className={tileClassName}
                >
                  {renderItem(item)}
                  {item.isNitro && !hasNitro && <NitroLock />}
                </PickerTile>
              ))}
            </div>
          </section>
        ))}
    </ScrollerThin>
  );
};
