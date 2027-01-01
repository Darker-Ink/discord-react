import { intl, t } from '@discord-react/intl';
import { Divider, Stack } from 'discord-mana';
import { Fragment, useState } from 'react';
import { Expandable } from '@/features/settings/components/common/Expandable';
import type { ListNode, RenderNode, SettingsNode } from '@/features/settings/lib/nodes/types';
import styles from './ListView.module.css';

interface DividedItemsProps {
  items: SettingsNode[];
  renderNode: RenderNode;
}

const DividedItems = ({ items, renderNode }: DividedItemsProps) =>
  items.map((item, index) => (
    <Fragment key={item.key}>
      {index > 0 && <Divider />}
      {renderNode(item)}
    </Fragment>
  ));

interface ListViewProps {
  node: ListNode;
  renderNode: RenderNode;
}

export const ListView = ({ node, renderNode }: ListViewProps) => {
  const [isExpanded, setExpanded] = useState(false);
  const { items, visibleCount = items.length } = node;
  const more = items.slice(visibleCount);

  const title = node.useMoreTitle?.(isExpanded, more.length);
  const defaultTitle = intl.formatToPlainString(isExpanded ? t.HIDE_ITEMS : t.SHOW_MORE_ITEMS, { count: more.length });

  return (
    <Stack gap={8}>
      <DividedItems items={items.slice(0, visibleCount)} renderNode={renderNode} />

      {more.length > 0 && (
        <div className={styles.more}>
          <Divider className={styles.divider} />

          <Expandable
            title={title ?? defaultTitle}
            description={node.useMoreDescription?.()}
            isExpanded={isExpanded}
            onExpandedChange={setExpanded}
          >
            <Stack gap={8}>
              <DividedItems items={more} renderNode={renderNode} />
            </Stack>
          </Expandable>
        </div>
      )}
    </Stack>
  );
};
