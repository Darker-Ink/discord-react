import type { Channel, Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { Checkbox, Clickable, Text } from 'discord-mana';
import { CategoryMenu } from '@/features/channel-list';
import { clickDefaultChannel } from '@/features/server-settings/pages/onboarding/lib/clickDefaultChannel';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import styles from './DefaultCategoryRow.module.css';

interface CategoryRowProps {
  guild: Guild;

  /** Null for the channels above the first one. */
  category: Channel | null;

  isPicked: boolean;
}

const Name = ({ children }: { children: string }) => (
  <Text className={styles.name} variant="body-xs/semibold" color="text-muted" lineClamp={1}>
    {children}
  </Text>
);

const PickableCategory = ({ guild, category, isPicked }: CategoryRowProps & { category: Channel }) => {
  const { openContextMenu, contextMenu } = useContextMenu(({ onClose }) => (
    <CategoryMenu category={category} guildId={guild.id} onClose={onClose} />
  ));

  return (
    <>
      <Clickable
        className={styles.category}
        onClick={() => clickDefaultChannel(guild, category)}
        onContextMenu={openContextMenu}
      >
        <Name>{category.name ?? ''}</Name>
        <Checkbox displayOnly usageVariant="indicator" checked={isPicked} />
      </Clickable>

      {contextMenu}
    </>
  );
};

/** Ticks all channels of a category, also the ones that come later. */
export const CategoryRow = ({ category, ...props }: CategoryRowProps) => {
  return category ? (
    <PickableCategory {...props} category={category} />
  ) : (
    <div className={clsx(styles.category, styles.none)}>
      <Name>{intl.string(t.UNCATEGORIZED)}</Name>
    </div>
  );
};
