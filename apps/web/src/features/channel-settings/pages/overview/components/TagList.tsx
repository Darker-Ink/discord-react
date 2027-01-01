import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Button, Clickable, ForumTag, PlusSmallIcon } from 'discord-mana';
import { channelModals } from '@/features/channels';
import { useOverview } from '@/features/channel-settings/pages/overview/hooks/useOverview';
import { useTagOrder } from '@/features/channel-settings/pages/overview/hooks/useTagOrder';
import { SortableItem } from '@/shared/components/Sortable';
import styles from './TagList.module.css';

const MAX_TAGS = 20;

/** Each of them opens, and can be dragged to another place. */
export const TagList = () => {
  const { channel, canManage } = useOverview();
  const { tags, sortable } = useTagOrder();
  const canCreate = canManage && tags.length < MAX_TAGS;

  const create = () => {
    if (canCreate) {
      void channelModals.forumTag.open({ channel });
    }
  };

  if (tags.length === 0) {
    return (
      <div className={styles.tags}>
        <Button variant="primary" text={intl.string(t.FORUM_TAG_CREATE)} disabled={!canManage} onClick={create} />
      </div>
    );
  }

  return (
    <div className={styles.tags} {...sortable.listProps}>
      {tags.map((tag, index) => {
        const label = intl.formatToPlainString(t.FORUM_TAG_EDIT_LABEL, { name: tag.name });

        return canManage ? (
          <SortableItem key={tag.id} sortable={sortable} index={index} className={styles.tag} aria-label={label}>
            <ForumTag tag={tag} aria-label={label} onClick={() => void channelModals.forumTag.open({ channel, tag })} />
          </SortableItem>
        ) : (
          <ForumTag key={tag.id} tag={tag} aria-label={label} disabled />
        );
      })}

      <Clickable className={clsx(styles.add, !canCreate && styles.disabled)} onClick={create}>
        <PlusSmallIcon
          size="custom"
          width={20}
          height={20}
          color="white"
          aria-label={intl.string(t.FORUM_TAG_CREATE)}
        />
      </Clickable>
    </div>
  );
};
